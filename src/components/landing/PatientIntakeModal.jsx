import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ShieldCheck, X } from 'lucide-react';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE9A8';

const TOTAL_STEPS = 5;

const TREATMENT_OPTIONS = [
  'Toxina Botulínica (Bótox)',
  'Relleno de Labios',
  'Ojeras / NCTF',
  'Rinomodelación',
  'Mejillas y Pómulos',
  'Mandíbula / Mentón',
  'Bioestimuladores / Cuello',
  'Quiero recomendación de la IA',
];

const REFERRAL_OPTIONS = [
  'Instagram (@doctor.morfin)',
  'TikTok',
  'Recomendación de alguien',
  'Google / Maps',
  'Otro',
];

const slideVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 40 : -40, filter: 'blur(6px)' }),
  center: { opacity: 1, x: 0, filter: 'blur(0px)' },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -40 : 40, filter: 'blur(6px)' }),
};

export default function PatientIntakeModal({ initialData, onClose, onComplete }) {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);

  const [name, setName] = useState(initialData?.name || '');
  const [age, setAge] = useState(initialData?.age || '');
  const [whatsapp, setWhatsapp] = useState(initialData?.whatsapp || '');
  const [interests, setInterests] = useState(initialData?.interests || []);
  const [referral, setReferral] = useState(initialData?.referral || '');
  const [consent, setConsent] = useState(initialData?.consent ?? true);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const remaining = TOTAL_STEPS - (step + 1);
  const remainingLabel =
    remaining === 0
      ? 'Último paso'
      : remaining === 1
        ? 'Falta 1 pregunta'
        : `Faltan ${remaining} preguntas`;

  const goNext = () => {
    setDir(1);
    setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1));
  };

  const goBack = () => {
    setDir(-1);
    setStep((s) => Math.max(0, s - 1));
  };

  const ageNum = parseInt(age, 10);
  const phoneDigits = whatsapp.replace(/\D/g, '');
  const stepValid = [
    name.trim().length >= 2,
    ageNum >= 18 && ageNum <= 99 && phoneDigits.length >= 10,
    interests.length > 0,
    Boolean(referral),
    consent,
  ][step];

  const handleToggleInterest = (item) => {
    if (item === 'Quiero recomendación de la IA') {
      setInterests([item]);
      window.setTimeout(() => {
        setDir(1);
        setStep(3);
      }, 200);
      return;
    }
    setInterests((prev) => {
      const cleaned = prev.filter((x) => x !== 'Quiero recomendación de la IA');
      return cleaned.includes(item) ? cleaned.filter((x) => x !== item) : [...cleaned, item];
    });
  };

  const handlePickReferral = (item) => {
    setReferral(item);
    window.setTimeout(() => {
      setDir(1);
      setStep(4);
    }, 220);
  };

  const handleFinish = () => {
    if (!stepValid) return;
    onComplete({
      name: name.trim(),
      age: String(ageNum),
      whatsapp: whatsapp.trim(),
      interests,
      referral,
      consent,
    });
  };

  const handleKeySubmit = (e) => {
    if (e.key === 'Enter' && stepValid) {
      e.preventDefault();
      if (step < TOTAL_STEPS - 1) goNext();
      else handleFinish();
    }
  };

  const firstName = name.trim().split(/\s+/)[0] || 'listo';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[100] flex flex-col justify-between px-6 py-6 sm:py-8 overflow-y-auto"
      style={{
        background: 'radial-gradient(circle at 50% 35%, #0c1b3a 0%, #050d1f 58%, #020612 100%)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Cuestionario rápido previo al escaneo"
    >
      {/* Apple-style minimal header with segmented progress */}
      <div className="max-w-xl w-full mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div className="w-10">
            {step > 0 && (
              <button
                type="button"
                onClick={goBack}
                aria-label="Pregunta anterior"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                <ArrowLeft size={18} />
              </button>
            )}
          </div>

          <div className="text-center">
            <span className="text-[11px] uppercase tracking-[0.24em] font-semibold" style={{ color: GOLD_LIGHT }}>
              {step + 1} de {TOTAL_STEPS} · {remainingLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-10 h-10 rounded-full flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Sleek Apple segmented progress bar */}
        <div className="grid grid-cols-5 gap-1.5 px-2">
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
            <div key={idx} className="h-1 rounded-full overflow-hidden bg-white/10">
              <motion.div
                className="h-full rounded-full"
                initial={false}
                animate={{ width: idx <= step ? '100%' : '0%' }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ background: idx <= step ? GOLD_LIGHT : 'transparent' }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Focused Single-Question Stage */}
      <div className="flex-1 flex items-center justify-center max-w-xl w-full mx-auto my-8">
        <AnimatePresence mode="wait" custom={dir}>
          {step === 0 && (
            <motion.div
              key="q-name"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full text-center space-y-6"
            >
              <div>
                <p className="text-[11px] uppercase tracking-[0.28em] font-bold mb-2" style={{ color: '#B8860B' }}>
                  Antes de comenzar
                </p>
                <h3 className="font-serif text-3xl sm:text-4xl text-white">¿Cómo te llamas?</h3>
                <p className="text-sm mt-2 text-white/50">Para personalizar tu orientación estética.</p>
              </div>

              <input
                type="text"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={handleKeySubmit}
                placeholder="Tu nombre completo"
                className="w-full max-w-md mx-auto block px-6 py-4 rounded-2xl text-center text-lg text-white bg-white/[0.04] border border-white/15 focus:outline-none focus:border-[#D4AF37] transition-colors placeholder:text-white/25"
              />

              <button
                type="button"
                disabled={!stepValid}
                onClick={goNext}
                className="mx-auto px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-all disabled:opacity-30 hover:scale-[1.03]"
                style={{ background: 'linear-gradient(135deg, #B8860B, #D4AF37, #FFE180)', color: '#050d1f' }}
              >
                <span>Continuar</span>
                <ArrowRight size={15} />
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="q-age-wa"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full text-center space-y-6"
            >
              <div>
                <h3 className="font-serif text-3xl sm:text-4xl text-white">Edad y WhatsApp</h3>
                <p className="text-sm mt-2 text-white/50">
                  La edad nos ayuda a recomendar protocolos preventivos o de soporte; tu WhatsApp es para enviarte seguimiento si deseas agendar.
                </p>
              </div>

              <div className="max-w-md mx-auto grid grid-cols-[110px_1fr] gap-3">
                <input
                  type="number"
                  autoFocus
                  min={18}
                  max={99}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  onKeyDown={handleKeySubmit}
                  placeholder="Edad"
                  className="px-4 py-4 rounded-2xl text-center text-base text-white bg-white/[0.04] border border-white/15 focus:outline-none focus:border-[#D4AF37] placeholder:text-white/30"
                />
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  onKeyDown={handleKeySubmit}
                  placeholder="WhatsApp (10 dígitos)"
                  className="px-5 py-4 rounded-2xl text-base text-white bg-white/[0.04] border border-white/15 focus:outline-none focus:border-[#D4AF37] placeholder:text-white/30"
                />
              </div>

              <button
                type="button"
                disabled={!stepValid}
                onClick={goNext}
                className="mx-auto px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-all disabled:opacity-30 hover:scale-[1.03]"
                style={{ background: 'linear-gradient(135deg, #B8860B, #D4AF37, #FFE180)', color: '#050d1f' }}
              >
                <span>Continuar</span>
                <ArrowRight size={15} />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="q-treatments"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full text-center space-y-6"
            >
              <div>
                <h3 className="font-serif text-3xl sm:text-4xl text-white">¿Qué tratamiento te interesa?</h3>
                <p className="text-sm mt-2 text-white/50">Elige uno o varios, o pide sugerencia de la IA.</p>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5 max-w-lg mx-auto">
                {TREATMENT_OPTIONS.map((item) => {
                  const selected = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleToggleInterest(item)}
                      className="px-4 py-2.5 rounded-full text-xs sm:text-sm transition-all duration-200 flex items-center gap-1.5"
                      style={{
                        background: selected ? 'rgba(212,175,55,0.22)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${selected ? GOLD_LIGHT : 'rgba(255,255,255,0.14)'}`,
                        color: selected ? GOLD_LIGHT : 'rgba(255,255,255,0.78)',
                      }}
                    >
                      {selected && <Check size={13} />}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!stepValid}
                onClick={goNext}
                className="mx-auto px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-all disabled:opacity-30 hover:scale-[1.03]"
                style={{ background: 'linear-gradient(135deg, #B8860B, #D4AF37, #FFE180)', color: '#050d1f' }}
              >
                <span>Continuar</span>
                <ArrowRight size={15} />
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="q-referral"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full text-center space-y-6"
            >
              <div>
                <h3 className="font-serif text-3xl sm:text-4xl text-white">¿Cómo conociste al Dr. Morfín?</h3>
                <p className="text-sm mt-2 text-white/50">Toca una opción para continuar.</p>
              </div>

              <div className="max-w-md mx-auto space-y-2.5 text-left">
                {REFERRAL_OPTIONS.map((item) => {
                  const selected = referral === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handlePickReferral(item)}
                      className="w-full px-5 py-3.5 rounded-2xl text-sm flex items-center justify-between transition-all duration-200 hover:bg-white/[0.06]"
                      style={{
                        background: selected ? 'rgba(212,175,55,0.18)' : 'rgba(255,255,255,0.035)',
                        border: `1px solid ${selected ? GOLD_LIGHT : 'rgba(255,255,255,0.12)'}`,
                        color: selected ? GOLD_LIGHT : '#ffffff',
                      }}
                    >
                      <span>{item}</span>
                      {selected && <Check size={16} style={{ color: GOLD_LIGHT }} />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="q-consent"
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-full text-center space-y-6"
            >
              <div
                className="w-14 h-14 mx-auto rounded-full flex items-center justify-center"
                style={{ background: 'rgba(212,175,55,0.14)', border: '1px solid rgba(212,175,55,0.4)' }}
              >
                <ShieldCheck size={24} style={{ color: GOLD_LIGHT }} />
              </div>

              <div>
                <h3 className="font-serif text-3xl sm:text-4xl text-white">Todo listo, {firstName}</h3>
                <p className="text-sm mt-2 text-white/55 max-w-md mx-auto">
                  Ahora seguiremos con 4 gestos guiados frente a la cámara. Busca buena luz y retira lentes si usas.
                </p>
              </div>

              <label
                className="max-w-md mx-auto p-4 rounded-2xl flex items-start gap-3 text-left cursor-pointer transition-colors"
                style={{
                  background: consent ? 'rgba(212,175,55,0.08)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${consent ? 'rgba(212,175,55,0.35)' : 'rgba(255,255,255,0.14)'}`,
                }}
              >
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 accent-[#D4AF37]"
                />
                <span className="text-xs leading-relaxed text-white/75">
                  Autorizo el uso de mis fotografías y datos para realizar este pre-diagnóstico estético preliminar y valoración del Dr. Morfín.
                </span>
              </label>

              <button
                type="button"
                disabled={!stepValid}
                onClick={handleFinish}
                className="mx-auto px-9 py-4 rounded-full text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-2.5 transition-all disabled:opacity-35 hover:scale-[1.03]"
                style={{ background: 'linear-gradient(135deg, #B8860B, #D4AF37, #FFE180)', color: '#050d1f' }}
              >
                <span>Comenzar escaneo facial</span>
                <ArrowRight size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Subtle footer hint */}
      <div className="max-w-xl w-full mx-auto text-center text-[11px] text-white/35">
        {step < 2 ? 'Presiona Enter o Continuar para avanzar' : 'La Casa del Bótox · Dr. Morfín'}
      </div>
    </motion.div>
  );
}
