import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Camera, RotateCcw } from 'lucide-react';
import ScanFeedbackIcon from './ScanFeedbackIcon';
import { EXPRESSION_STEPS } from '../../lib/aiDiagnosis';
import { evaluateExpressionFrame, getFaceLandmarker } from '../../lib/faceExpressionDetector';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE9A8';

const TOTAL_TICKS = 60;
const TICKS_PER_STEP = TOTAL_TICKS / 4; // 15 ticks per gesture quadrant
const FALLBACK_PREPARE_MS = 850;
const FALLBACK_SCAN_MS = 2500;
const HOLD_VALID_MS = 1150; // Hold valid expression ~1.15s to confirm & snap
const CAPTURED_MS = 520;

function playCaptureChime(isFinal = false) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = isFinal ? [587.33, 880] : [659.25];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.0001, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.045, now + i * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.26);
    });
    setTimeout(() => ctx.close().catch(() => {}), 500);
  } catch {
    // ignore audio restrictions
  }
}

function fileToResizedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no válido.'));
      img.onload = () => {
        const maxDim = 1024;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('No se pudo procesar la imagen.'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function BiometricTickRing({ stepIndex, scanProgress, phase, isAnalyzing }) {
  const ticks = useMemo(() => {
    const items = [];
    const cx = 180;
    const cy = 180;
    const innerR = 152;
    const outerR = 168;
    for (let i = 0; i < TOTAL_TICKS; i++) {
      const angle = ((i / TOTAL_TICKS) * 360 - 90) * (Math.PI / 180);
      items.push({
        i,
        x1: cx + Math.cos(angle) * innerR,
        y1: cy + Math.sin(angle) * innerR,
        x2: cx + Math.cos(angle) * outerR,
        y2: cy + Math.sin(angle) * outerR,
        isQuadrantStart: i % TICKS_PER_STEP === 0,
      });
    }
    return items;
  }, []);

  const completedTicks = stepIndex * TICKS_PER_STEP;
  const activeStepTicks =
    phase === 'captured'
      ? TICKS_PER_STEP
      : phase === 'scanning'
        ? Math.floor(scanProgress * TICKS_PER_STEP)
        : 0;

  return (
    <svg viewBox="0 0 360 360" className="pointer-events-none absolute inset-0 w-full h-full">
      <circle cx="180" cy="180" r="142" fill="none" stroke="rgba(212,175,55,0.22)" strokeWidth="1" />
      {ticks.map((t) => {
        const isDone = isAnalyzing || t.i < completedTicks;
        const isInCurrentStep = t.i >= completedTicks && t.i < completedTicks + TICKS_PER_STEP;
        const isLitInStep = isInCurrentStep && t.i < completedTicks + activeStepTicks;

        let stroke = 'rgba(255,255,255,0.14)';
        let width = t.isQuadrantStart ? 2.4 : 1.7;

        if (isDone || isLitInStep) {
          stroke = GOLD_LIGHT;
          width = t.isQuadrantStart ? 3 : 2.3;
        } else if (isInCurrentStep) {
          stroke = 'rgba(212,175,55,0.3)';
        }

        return (
          <line
            key={t.i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={stroke}
            strokeWidth={width}
            strokeLinecap="round"
            style={{ transition: isAnalyzing ? 'none' : 'stroke 110ms ease, stroke-width 110ms ease' }}
          />
        );
      })}
    </svg>
  );
}

export default function FaceIdScannerModal({
  initialMode = 'camera',
  onClose,
  onComplete,
  isAnalyzing,
  externalError,
}) {
  const [mode, setMode] = useState(initialMode); // 'camera' | 'upload'
  const [stepIdx, setStepIdx] = useState(0);
  const [phase, setPhase] = useState('prepare'); // 'prepare' | 'scanning' | 'captured' | 'error' | 'wrongPose' | 'turn'
  const [scanProgress, setScanProgress] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraStatusMsg, setCameraStatusMsg] = useState('');
  const [captures, setCaptures] = useState({});

  const [detectorMode, setDetectorMode] = useState('loading'); // 'loading' | 'mediapipe' | 'timer'
  const [liveHint, setLiveHint] = useState('');
  const [liveDirection, setLiveDirection] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const capturesRef = useRef({});
  const completedRef = useRef(false);
  const landmarkerRef = useRef(null);
  const phaseRef = useRef('prepare');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const currentStep = EXPRESSION_STEPS[stepIdx];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isAnalyzing) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, isAnalyzing]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraStatusMsg('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setMode('upload');
      setCameraStatusMsg('Tu navegador no soporta cámara en vivo. Sube cada foto paso a paso.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1080 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraReady(true);
    } catch {
      setMode('upload');
      setCameraStatusMsg('No pudimos acceder a la cámara. Puedes subir cada expresión una por una.');
    }
  }, []);

  useEffect(() => {
    if (mode === 'camera' && !isAnalyzing) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [mode, isAnalyzing, startCamera, stopCamera]);

  // Initialize MediaPipe Face Landmarker locally when camera mode is active
  useEffect(() => {
    if (mode !== 'camera') return;
    let cancelled = false;
    setDetectorMode('loading');
    getFaceLandmarker()
      .then((lm) => {
        if (cancelled) return;
        landmarkerRef.current = lm;
        setDetectorMode('mediapipe');
      })
      .catch(() => {
        if (cancelled) return;
        setDetectorMode('timer');
      });
    return () => {
      cancelled = true;
    };
  }, [mode]);

  const finishStepWithImage = useCallback(
    (dataUrl) => {
      if (completedRef.current) return;
      const step = EXPRESSION_STEPS[stepIdx];
      const updated = { ...capturesRef.current, [step.id]: dataUrl };
      capturesRef.current = updated;
      setCaptures(updated);
      setFlashKey((k) => k + 1);
      setPhase('captured');
      setLiveHint('');
      setLiveDirection(null);

      const isLast = stepIdx >= EXPRESSION_STEPS.length - 1;
      playCaptureChime(isLast);

      window.setTimeout(() => {
        if (isLast) {
          completedRef.current = true;
          setPhase('prepare');
          stopCamera();
          onComplete(updated);
        } else {
          setStepIdx((i) => i + 1);
          setScanProgress(0);
          setPhase('prepare');
        }
      }, CAPTURED_MS);
    },
    [stepIdx, onComplete, stopCamera]
  );

  const snapFromCamera = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const w = Math.round(vw * scale);
    const h = Math.round(vh * scale);

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);
    finishStepWithImage(canvas.toDataURL('image/jpeg', 0.86));
  }, [finishStepWithImage]);

  // Real-time MediaPipe expression + pose loop
  useEffect(() => {
    if (
      mode !== 'camera' ||
      !cameraReady ||
      detectorMode !== 'mediapipe' ||
      isAnalyzing ||
      completedRef.current
    ) {
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    let lastVideoTime = -1;
    let holdProgress = 0;
    let wrongStreakMs = 0;
    let turnStreakMs = 0;
    let settleStart = performance.now();

    const loop = (now) => {
      if (phaseRef.current === 'captured' || phaseRef.current === 'error' || completedRef.current) {
        return;
      }

      const dt = Math.min(80, Math.max(0, now - lastTs));
      lastTs = now;

      // Short initial settle window (550ms) so the user reads the new gesture prompt
      if (now - settleStart < 550) {
        setPhase('prepare');
        setScanProgress(0);
        setLiveDirection(currentStep.id === 'sorpresa' ? 'up' : currentStep.id === 'enojo' ? 'down' : null);
        setLiveHint(currentStep.instruction);
        rafId = requestAnimationFrame(loop);
        return;
      }

      const video = videoRef.current;
      const lm = landmarkerRef.current;
      if (video && lm && video.readyState >= 2 && video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const ev = evaluateExpressionFrame(lm, video, now, currentStep.id);

        if (ev.status === 'valid') {
          wrongStreakMs = 0;
          turnStreakMs = 0;
          holdProgress = Math.min(1, holdProgress + dt / HOLD_VALID_MS);
          setPhase('scanning');
          setScanProgress(holdProgress);
          setLiveDirection(null);
          setLiveHint(ev.hintText);

          if (holdProgress >= 1) {
            snapFromCamera();
            return;
          }
        } else if (ev.status === 'wrong_pose') {
          turnStreakMs = 0;
          wrongStreakMs += dt;
          holdProgress = Math.max(0, holdProgress - dt / 600);
          setScanProgress(holdProgress);
          if (wrongStreakMs > 220) {
            setPhase('wrongPose');
            setLiveDirection(null);
            setLiveHint(ev.hintText);
          }
        } else if (ev.status === 'turn') {
          wrongStreakMs = 0;
          turnStreakMs += dt;
          holdProgress = Math.max(0, holdProgress - dt / 600);
          setScanProgress(holdProgress);
          if (turnStreakMs > 180) {
            setPhase('turn');
            setLiveDirection(ev.direction || 'right');
            setLiveHint(ev.hintText);
          }
        } else {
          // 'no_face' | 'prompt'
          wrongStreakMs = 0;
          turnStreakMs = 0;
          holdProgress = Math.max(0, holdProgress - dt / 700);
          setScanProgress(holdProgress);
          setPhase('prepare');
          setLiveDirection(ev.direction || null);
          setLiveHint(ev.hintText);
        }
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [mode, cameraReady, detectorMode, stepIdx, currentStep, isAnalyzing, snapFromCamera]);

  // Fallback timer cadence (only if MediaPipe failed to load)
  useEffect(() => {
    if (
      mode !== 'camera' ||
      !cameraReady ||
      detectorMode !== 'timer' ||
      isAnalyzing ||
      completedRef.current
    ) {
      return;
    }

    if (phase === 'prepare') {
      setScanProgress(0);
      const t = window.setTimeout(() => setPhase('scanning'), FALLBACK_PREPARE_MS);
      return () => clearTimeout(t);
    }

    if (phase === 'scanning') {
      const start = performance.now();
      let rafId = 0;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / FALLBACK_SCAN_MS);
        setScanProgress(p);
        if (p >= 1) {
          snapFromCamera();
          return;
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }
  }, [mode, cameraReady, detectorMode, phase, stepIdx, isAnalyzing, snapFromCamera]);

  const triggerFeedback = useCallback((type, msg) => {
    setCameraStatusMsg(msg);
    setPhase(type);
    window.setTimeout(() => {
      setPhase('prepare');
    }, 1450);
  }, []);

  const handleUploadPick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      triggerFeedback('error', 'Archivo no válido. Selecciona una imagen.');
      return;
    }
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      finishStepWithImage(dataUrl);
    } catch (err) {
      triggerFeedback('error', err.message || 'No se pudo procesar la fotografía.');
    }
  };

  const handleRestartScanner = () => {
    completedRef.current = false;
    capturesRef.current = {};
    setCaptures({});
    setStepIdx(0);
    setScanProgress(0);
    setLiveHint('');
    setLiveDirection(null);
    setPhase('prepare');
  };

  const defaultDirection = currentStep.id === 'sorpresa' ? 'up' : currentStep.id === 'enojo' ? 'down' : null;
  const activeDirection = liveDirection || defaultDirection;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[100] flex flex-col justify-between px-6 py-6 sm:py-8 overflow-y-auto"
      style={{
        background: 'radial-gradient(circle at 50% 42%, #0c1b3a 0%, #050d1f 58%, #020612 100%)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Escaneo facial guiado con IA"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadPick}
      />

      {/* Minimal top header */}
      <div className="max-w-3xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full" style={{ background: GOLD }} />
          <span className="text-[11px] uppercase tracking-[0.28em] font-semibold text-white/75">
            {isAnalyzing ? 'Procesando diagnóstico' : `Escaneo Facial · Paso ${currentStep.step} de 4`}
          </span>
        </div>

        {!isAnalyzing && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar escaneo"
            className="w-10 h-10 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            style={{ border: '1px solid rgba(255,255,255,0.14)' }}
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Centerpiece: Face ID Biometric Circle + Single Focused Instruction */}
      <div className="flex-1 flex flex-col items-center justify-center my-4 text-center max-w-lg w-full mx-auto">
        <div className="relative w-[270px] h-[270px] sm:w-[320px] sm:h-[320px] flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.05, 1], opacity: [0.35, 0.55, 0.35] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -inset-4 rounded-full blur-2xl"
            style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.22) 0%, transparent 70%)' }}
          />

          <motion.div
            animate={isAnalyzing ? { rotate: 360 } : { rotate: 0 }}
            transition={isAnalyzing ? { duration: 10, repeat: Infinity, ease: 'linear' } : { duration: 0.4 }}
            className="absolute inset-0"
          >
            <BiometricTickRing
              stepIndex={stepIdx}
              scanProgress={scanProgress}
              phase={phase}
              isAnalyzing={isAnalyzing}
            />
          </motion.div>

          <div
            className="relative w-[212px] h-[212px] sm:w-[252px] sm:h-[252px] rounded-full overflow-hidden flex items-center justify-center"
            style={{
              background: '#030816',
              border: `1.5px solid ${
                phase === 'wrongPose'
                  ? 'rgba(251,191,36,0.65)'
                  : phase === 'error'
                    ? 'rgba(248,113,113,0.65)'
                    : 'rgba(212,175,55,0.32)'
              }`,
              boxShadow: 'inset 0 0 40px rgba(0,0,0,0.75)',
            }}
          >
            {mode === 'camera' && !isAnalyzing ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                {!cameraReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#040a18] text-white/60 text-xs px-6">
                    <Camera size={22} style={{ color: GOLD }} />
                    <span>Activando cámara…</span>
                  </div>
                )}

                <svg viewBox="0 0 200 200" className="pointer-events-none absolute inset-0 w-full h-full">
                  <ellipse
                    cx="100"
                    cy="98"
                    rx="52"
                    ry="70"
                    fill="none"
                    stroke={GOLD_LIGHT}
                    strokeWidth="1"
                    strokeDasharray="4 6"
                    opacity={phase === 'scanning' ? 0.6 : 0.3}
                  />
                </svg>

                {phase === 'scanning' && (
                  <motion.div
                    initial={{ top: '12%', opacity: 0 }}
                    animate={{ top: ['12%', '86%', '12%'], opacity: [0.1, 0.55, 0.1] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute left-4 right-4 h-[2px]"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${GOLD_LIGHT}, transparent)`,
                      boxShadow: `0 0 12px ${GOLD}`,
                    }}
                  />
                )}
              </>
            ) : isAnalyzing ? (
              <div className="flex flex-col items-center justify-center gap-3 p-6">
                <ScanFeedbackIcon type="processing" size={72} />
                <span className="text-[11px] uppercase tracking-[0.24em] text-white/75">Procesando</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center hover:bg-white/[0.03] transition-colors"
              >
                {captures[currentStep.id] ? (
                  <img
                    src={captures[currentStep.id]}
                    alt={currentStep.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(212,175,55,0.14)', border: '1px solid rgba(212,175,55,0.4)' }}
                    >
                      <Upload size={20} style={{ color: GOLD_LIGHT }} />
                    </div>
                    <span className="text-xs font-medium text-white/85">Subir foto</span>
                    <span className="text-[11px] text-white/45">Se avanza automático al cargar</span>
                  </>
                )}
              </button>
            )}

            {/* Animated feedback overlay: approved / error / wrongPose / turn */}
            <AnimatePresence>
              {!isAnalyzing &&
                (phase === 'captured' || phase === 'error' || phase === 'wrongPose' || phase === 'turn') && (
                  <motion.div
                    key={`flash-${phase}-${flashKey}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    style={{
                      background:
                        phase === 'captured' || phase === 'error'
                          ? 'rgba(5, 13, 31, 0.72)'
                          : 'rgba(5, 13, 31, 0.38)',
                      backdropFilter: phase === 'captured' || phase === 'error' ? 'blur(4px)' : 'none',
                    }}
                  >
                    <ScanFeedbackIcon
                      type={phase === 'captured' ? 'approved' : phase === 'turn' ? 'direction' : phase}
                      direction={liveDirection || 'right'}
                      size={74}
                    />
                  </motion.div>
                )}
            </AnimatePresence>
          </div>
        </div>

        {/* Single calm instruction block below the biometric circle */}
        <div className="mt-8 min-h-[126px] flex flex-col items-center justify-start">
          <AnimatePresence mode="wait">
            {isAnalyzing ? (
              <motion.div
                key="analyzing-copy"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-2"
              >
                <h3 className="font-serif text-3xl sm:text-4xl text-white">Analizando tus 4 expresiones</h3>
                <p className="text-sm text-white/55 max-w-sm mx-auto">
                  Evaluando líneas dinámicas y armonía facial para preparar tu orientación preliminar…
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={currentStep.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-2.5"
              >
                <div className="flex items-center justify-center gap-2">
                  {activeDirection && phase !== 'captured' && phase !== 'error' && phase !== 'wrongPose' && (
                    <ScanFeedbackIcon type="direction" direction={activeDirection} size={28} />
                  )}
                  <span
                    className="inline-block text-[10px] uppercase tracking-[0.28em] font-bold px-3 py-1 rounded-full"
                    style={{
                      background: phase === 'scanning' ? 'rgba(212,175,55,0.16)' : 'rgba(255,255,255,0.06)',
                      color:
                        phase === 'error'
                          ? '#FCA5A5'
                          : phase === 'wrongPose'
                            ? '#FCD34D'
                            : phase === 'scanning' || phase === 'turn'
                              ? GOLD_LIGHT
                              : 'rgba(255,255,255,0.65)',
                    }}
                  >
                    {phase === 'captured'
                      ? 'Aprobado ✓'
                      : phase === 'error'
                        ? 'No se pudo procesar'
                        : phase === 'wrongPose'
                          ? 'Gesto no coincide'
                          : phase === 'turn'
                            ? 'Ajusta tu rostro'
                            : mode === 'upload'
                              ? `Gesto ${currentStep.step} de 4`
                              : phase === 'scanning'
                                ? 'Gesto detectado — mantén…'
                                : detectorMode === 'loading'
                                  ? 'Calibrando detección…'
                                  : 'Esperando expresión…'}
                  </span>
                </div>

                <h3 className="font-serif text-3xl sm:text-4xl text-white">{currentStep.title}</h3>
                <p
                  className="text-sm sm:text-base max-w-sm mx-auto leading-relaxed transition-colors"
                  style={{
                    color:
                      phase === 'wrongPose'
                        ? '#FDE68A'
                        : phase === 'turn'
                          ? GOLD_LIGHT
                          : 'rgba(255,255,255,0.65)',
                  }}
                >
                  {mode === 'camera' && liveHint ? liveHint : currentStep.instruction}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {(cameraStatusMsg || externalError) && (
            <p className="mt-4 text-xs text-amber-300/90 max-w-sm">{externalError || cameraStatusMsg}</p>
          )}
        </div>
      </div>

      {/* Minimal unobtrusive footer controls */}
      {!isAnalyzing ? (
        <div className="max-w-3xl w-full mx-auto flex flex-col items-center gap-4">
          <div className="flex items-center gap-2.5">
            {EXPRESSION_STEPS.map((s, idx) => {
              const done = Boolean(captures[s.id]);
              const active = idx === stepIdx;
              return (
                <span
                  key={s.id}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: active ? 28 : 10,
                    background: done || active ? GOLD_LIGHT : 'rgba(255,255,255,0.2)',
                  }}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            {mode === 'camera' && cameraReady && phase !== 'captured' && (
              <button
                type="button"
                onClick={snapFromCamera}
                className="px-5 py-2 rounded-full font-semibold uppercase tracking-[0.14em] transition-transform hover:scale-[1.03]"
                style={{ background: 'rgba(212,175,55,0.18)', color: GOLD_LIGHT, border: '1px solid rgba(212,175,55,0.45)' }}
              >
                Capturar manual
              </button>
            )}

            <button
              type="button"
              onClick={() => setMode(mode === 'camera' ? 'upload' : 'camera')}
              className="text-white/50 hover:text-white transition-colors underline underline-offset-4"
            >
              {mode === 'camera' ? 'Subir foto en su lugar' : 'Usar cámara en vivo'}
            </button>

            {stepIdx > 0 && (
              <button
                type="button"
                onClick={handleRestartScanner}
                className="inline-flex items-center gap-1 text-white/45 hover:text-white transition-colors"
              >
                <RotateCcw size={12} />
                <span>Reiniciar</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="h-8" />
      )}
    </motion.div>
  );
}
