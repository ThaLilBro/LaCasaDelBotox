import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Upload,
  RotateCcw,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  AlertCircle,
  Send,
  ScanFace,
  CheckCircle2,
} from 'lucide-react';
import PatientIntakeModal from './PatientIntakeModal';
import FaceIdScannerModal from './FaceIdScannerModal';
import {
  EXPRESSION_STEPS,
  analyzeFacialExpressions,
  getSavedApiKey,
  saveSessionApiKey,
} from '../../lib/aiDiagnosis';
import { savePatientAssessment } from '../../lib/clinicStore';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE9A8';
const WHATSAPP_BASE = 'https://wa.me/522291284486';

export default function PreDiagnosticoIA({ onSelectZoneOnMap }) {
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerMode, setScannerMode] = useState('camera'); // 'camera' | 'upload'
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [patientInfo, setPatientInfo] = useState(null);
  const [captures, setCaptures] = useState(null);
  const [analysisError, setAnalysisError] = useState('');
  const [result, setResult] = useState(null);
  const [savedRecord, setSavedRecord] = useState(null);

  const [apiKeyInput, setApiKeyInput] = useState(() => getSavedApiKey());
  const [showKeyBox, setShowKeyBox] = useState(false);
  const hasBuiltInAiKey = Boolean(
    import.meta.env.VITE_GEMINI_API_KEY?.trim() || import.meta.env.VITE_DIAGNOSIS_API_URL?.trim()
  );

  const handleStartFlow = (mode) => {
    setAnalysisError('');
    setScannerMode(mode);
    if (patientInfo?.consent) {
      setScannerOpen(true);
    } else {
      setIntakeOpen(true);
    }
  };

  const handleCompleteIntake = (info) => {
    setPatientInfo(info);
    setIntakeOpen(false);
    setScannerOpen(true);
  };

  const handleCompleteCaptures = async (capturedMap, keyOverride) => {
    setCaptures(capturedMap);
    setIsAnalyzing(true);
    setAnalysisError('');
    setSavedRecord(null);
    try {
      const res = await analyzeFacialExpressions(capturedMap, keyOverride ?? apiKeyInput, patientInfo);
      setResult(res);
      setScannerOpen(false);
      // Persist patient dossier + 4 photos for Dr. Morfín's private panel
      if (patientInfo?.consent) {
        savePatientAssessment({ patientInfo, captures: capturedMap, result: res })
          .then((saved) => setSavedRecord(saved))
          .catch(() => {});
      }
    } catch (err) {
      setAnalysisError(err.message || 'Ocurrió un error al analizar las expresiones.');
      setScannerOpen(false);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReanalyzeLive = async () => {
    if (!captures) return;
    setIsAnalyzing(true);
    setAnalysisError('');
    try {
      const res = await analyzeFacialExpressions(captures, apiKeyInput, patientInfo);
      setResult(res);
    } catch (err) {
      setAnalysisError(err.message || 'Ocurrió un error al analizar con Gemini.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setCaptures(null);
    setPatientInfo(null);
    setSavedRecord(null);
    setAnalysisError('');
  };

  const handleSaveKey = (val) => {
    setApiKeyInput(val);
    saveSessionApiKey(val);
  };

  const buildWhatsAppLink = () => {
    if (!result) return WHATSAPP_BASE;
    const zoneList = result.zonasPrioritarias.map((z) => `${z.label} (${z.tratamientoSugerido})`).join(', ');
    const who = patientInfo?.name ? `Soy ${patientInfo.name} (${patientInfo.age} años). ` : '';
    const interest = patientInfo?.interests?.length ? `Interés: ${patientInfo.interests.join(', ')}. ` : '';
    const msg = `Hola Dr. Morfín, ${who}acabo de realizar mi pre-diagnóstico facial en la web. ${interest}Zonas detectadas: ${zoneList}. Me gustaría agendar una valoración.`;
    return `${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`;
  };

  const firstName = patientInfo?.name ? patientInfo.name.trim().split(/\s+/)[0] : '';

  return (
    <section
      id="pre-diagnostico"
      className="relative py-24 lg:py-32 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #050d1f 0%, #09152c 50%, #050d1f 100%)',
        borderTop: '1px solid rgba(184,134,11,0.12)',
      }}
    >
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.1) 0%, transparent 65%)' }}
      />

      {/* Step 0: Concise Apple-style Patient Questionnaire */}
      <AnimatePresence>
        {intakeOpen && (
          <PatientIntakeModal
            initialData={patientInfo}
            onClose={() => setIntakeOpen(false)}
            onComplete={handleCompleteIntake}
          />
        )}
      </AnimatePresence>

      {/* Step 1: Full-screen distraction-free Face ID style scanner */}
      <AnimatePresence>
        {scannerOpen && (
          <FaceIdScannerModal
            initialMode={scannerMode}
            isAnalyzing={isAnalyzing}
            externalError={analysisError}
            onClose={() => {
              if (!isAnalyzing) setScannerOpen(false);
            }}
            onComplete={(map) => handleCompleteCaptures(map)}
          />
        )}
      </AnimatePresence>

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12"
        >
          <span className="text-[10px] uppercase tracking-[0.35em] font-bold" style={{ color: '#B8860B' }}>
            Evaluación Facial Guiada
          </span>
          <h2 className="font-serif text-4xl lg:text-5xl text-white mt-3">
            Pre-diagnóstico <span className="italic" style={{ color: '#B8860B' }}>con IA</span>
          </h2>
          <p className="mt-4 max-w-lg mx-auto text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.48)' }}>
            Responde 5 preguntas breves y realiza un escaneo inmersivo estilo Face ID para recibir tu orientación estética preliminar.
          </p>
        </motion.div>

        {/* Main Card: Intro or Result */}
        <div
          className="rounded-[2rem] p-6 sm:p-10 relative overflow-hidden"
          style={{
            background: 'linear-gradient(160deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.015) 100%)',
            border: '1px solid rgba(184,134,11,0.24)',
            boxShadow: '0 30px 90px rgba(0,0,0,0.45)',
            backdropFilter: 'blur(14px)',
          }}
        >
          {analysisError && (
            <div
              className="mb-6 flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs"
              style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.35)', color: '#FCA5A5' }}
            >
              <AlertCircle size={15} className="shrink-0" />
              <span>{analysisError}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
                className="space-y-8"
              >
                <div className="flex flex-col items-center text-center space-y-5">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center relative"
                    style={{
                      background: 'radial-gradient(circle, rgba(212,175,55,0.16) 0%, rgba(5,13,31,0.4) 70%)',
                      border: '1px solid rgba(212,175,55,0.45)',
                    }}
                  >
                    <ScanFace size={34} style={{ color: GOLD_LIGHT }} />
                  </div>
                  <div className="max-w-md">
                    <h3 className="font-serif text-2xl sm:text-3xl text-white">Solo tú y la pantalla</h3>
                    <p className="text-sm mt-2 leading-relaxed" style={{ color: 'rgba(255,255,255,0.52)' }}>
                      Un cuestionario breve y 4 expresiones detectadas en tiempo real para orientarte sobre los tratamientos ideales para ti.
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {EXPRESSION_STEPS.map((s) => (
                    <div
                      key={s.id}
                      className="p-4 rounded-2xl"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(184,134,11,0.16)',
                      }}
                    >
                      <span className="font-serif italic text-lg" style={{ color: GOLD }}>
                        0{s.step}
                      </span>
                      <h4 className="text-white text-sm font-semibold mt-1">{s.title}</h4>
                      <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
                        {s.evaluates}
                      </p>
                    </div>
                  ))}
                </div>

                <div
                  className="rounded-2xl p-5 flex items-start gap-3"
                  style={{ background: 'rgba(212,175,55,0.06)', border: '1px solid rgba(212,175,55,0.2)' }}
                >
                  <ShieldCheck size={20} className="shrink-0 mt-0.5" style={{ color: GOLD }} />
                  <div className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    <strong className="text-white block mb-0.5">Privacidad y uso médico</strong>
                    Busca buena luz frontal, sin lentes ni filtros. La valoración definitiva y plan médico siempre los realiza el Dr. Morfín en consulta.
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => handleStartFlow('camera')}
                    className="w-full sm:w-auto px-8 py-4 rounded-full text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2.5 transition-transform duration-200 hover:scale-[1.03]"
                    style={{
                      background: 'linear-gradient(135deg, #B8860B 0%, #D4AF37 50%, #FFE180 100%)',
                      color: '#050d1f',
                    }}
                  >
                    <Camera size={16} />
                    <span>Iniciar escaneo facial</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartFlow('upload')}
                    className="w-full sm:w-auto px-7 py-4 rounded-full text-xs font-bold uppercase tracking-[0.14em] flex items-center justify-center gap-2.5 transition-colors hover:bg-white/10 text-white"
                    style={{ border: '1px solid rgba(212,175,55,0.35)' }}
                  >
                    <Upload size={15} style={{ color: GOLD }} />
                    <span>Subir fotos paso a paso</span>
                  </button>
                </div>

                {!hasBuiltInAiKey && (
                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => setShowKeyBox((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] transition-colors hover:text-white"
                      style={{ color: 'rgba(255,255,255,0.4)' }}
                    >
                      <KeyRound size={12} style={{ color: GOLD }} />
                      <span>{apiKeyInput ? 'Gemini API Key configurada (en vivo)' : 'Conectar Gemini API Key (opcional)'}</span>
                    </button>

                    {showKeyBox && (
                      <div className="mt-3 max-w-md mx-auto flex gap-2">
                        <input
                          type="password"
                          value={apiKeyInput}
                          onChange={(e) => handleSaveKey(e.target.value)}
                          placeholder="Pega tu Gemini API Key (solo para esta sesión)"
                          className="flex-1 px-4 py-2 rounded-full text-xs text-white bg-black/40 border border-white/15 focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.45 }}
                className="space-y-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.22em]"
                      style={{
                        background: result.mode === 'live' ? 'rgba(16,185,129,0.16)' : 'rgba(212,175,55,0.15)',
                        border: `1px solid ${result.mode === 'live' ? 'rgba(16,185,129,0.45)' : 'rgba(212,175,55,0.4)'}`,
                        color: result.mode === 'live' ? '#6EE7B7' : GOLD_LIGHT,
                      }}
                    >
                      {result.mode === 'live' ? 'Análisis real con Gemini IA' : 'Vista previa Demo (simulación)'}
                    </span>

                    {savedRecord && (
                      <span
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] uppercase tracking-[0.16em]"
                        style={{
                          background: 'rgba(212,175,55,0.12)',
                          border: '1px solid rgba(212,175,55,0.3)',
                          color: GOLD_LIGHT,
                        }}
                      >
                        <CheckCircle2 size={12} />
                        <span>Expediente guardado para el Dr. Morfín</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleStartFlow('camera')}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-white/75 hover:text-white"
                    >
                      <Camera size={13} style={{ color: GOLD }} />
                      <span>Nuevo escaneo</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-white/45 hover:text-white"
                    >
                      <RotateCcw size={13} />
                      <span>Inicio</span>
                    </button>
                  </div>
                </div>

                {result.mode === 'demo' && (
                  <div
                    className="rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                    style={{ background: 'rgba(212,175,55,0.08)', border: '1px solid rgba(212,175,55,0.28)' }}
                  >
                    <input
                      type="password"
                      value={apiKeyInput}
                      onChange={(e) => handleSaveKey(e.target.value)}
                      placeholder="Pega tu Gemini API Key aquí para analizar tus 4 fotos reales…"
                      className="flex-1 px-4 py-2 rounded-full text-xs text-white bg-black/40 border border-white/15 focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      type="button"
                      disabled={!apiKeyInput.trim() || isAnalyzing}
                      onClick={handleReanalyzeLive}
                      className="px-5 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider disabled:opacity-40"
                      style={{ background: GOLD, color: '#050d1f' }}
                    >
                      {isAnalyzing ? 'Analizando…' : 'Analizar fotos reales'}
                    </button>
                  </div>
                )}

                <div>
                  <h3 className="font-serif text-3xl text-white mb-2">
                    {firstName ? `Orientación Preliminar para ${firstName}` : 'Tu Orientación Estética Preliminar'}
                  </h3>
                  {patientInfo && (
                    <p className="text-xs mb-3" style={{ color: GOLD }}>
                      {patientInfo.age} años · Interés: {patientInfo.interests.join(', ')}
                    </p>
                  )}
                  <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.72)' }}>
                    {result.resumenGeneral}
                  </p>
                  {result.notaCalidad && (
                    <p className="text-xs mt-2" style={{ color: GOLD_LIGHT }}>
                      Nota de iluminación/encuadre: {result.notaCalidad}
                    </p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {result.zonasPrioritarias.map((z) => (
                    <div
                      key={z.zoneId}
                      className="p-5 rounded-2xl flex flex-col justify-between gap-4"
                      style={{
                        background: 'rgba(255,255,255,0.035)',
                        border: '1px solid rgba(184,134,11,0.22)',
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: GOLD }}>
                            {z.code} · {z.label}
                          </span>
                          <span
                            className="text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider"
                            style={{ background: 'rgba(212,175,55,0.14)', color: GOLD_LIGHT }}
                          >
                            {z.nivel}
                          </span>
                        </div>
                        <p className="text-white text-sm font-semibold mb-1.5">{z.tratamientoSugerido}</p>
                        <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.52)' }}>
                          {z.observacion}
                        </p>
                      </div>

                      {onSelectZoneOnMap && (
                        <button
                          type="button"
                          onClick={() => onSelectZoneOnMap(z.zoneId)}
                          className="self-start inline-flex items-center gap-1.5 text-xs font-semibold transition-colors hover:text-white"
                          style={{ color: GOLD_LIGHT }}
                        >
                          <span>Ver en Mapa Facial 3D</span>
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div
                  className="pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
                  style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <p className="text-[11px] leading-relaxed max-w-xl" style={{ color: 'rgba(255,255,255,0.45)' }}>
                    <strong className="text-white/70">Aviso médico:</strong> Este análisis es exclusivamente informativo y preliminar. La valoración anatómica presencial, las dosis y el protocolo definitivo los determina el Dr. Morfín en consulta.
                  </p>

                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center gap-2 transition-transform hover:scale-[1.03]"
                    style={{
                      background: 'linear-gradient(135deg, #B8860B 0%, #D4AF37 60%, #FFE180 100%)',
                      color: '#050d1f',
                    }}
                  >
                    <Send size={14} />
                    <span>Agendar valoración con Dr. Morfín</span>
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
