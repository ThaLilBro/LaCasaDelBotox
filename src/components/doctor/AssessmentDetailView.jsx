import { useEffect, useState } from 'react';
import {
  Phone,
  Calendar,
  Sparkles,
  Trash2,
  Save,
  Check,
  Maximize2,
  X,
  User,
  Megaphone,
} from 'lucide-react';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE9A8';

const PHOTO_LABELS = [
  { key: 'neutro', label: '01 · Rostro neutro' },
  { key: 'sorpresa', label: '02 · Sorpresa (Frente)' },
  { key: 'enojo', label: '03 · Enojo (Entrecejo)' },
  { key: 'sonrisa', label: '04 · Sonrisa (Patas de gallo / Boca)' },
];

export const STATUS_OPTIONS = [
  { value: 'nuevo', label: 'Nuevo', color: '#FDE68A', bg: 'rgba(212,175,55,0.18)', border: 'rgba(212,175,55,0.45)' },
  { value: 'contactado', label: 'Contactado', color: '#93C5FD', bg: 'rgba(59,130,246,0.16)', border: 'rgba(59,130,246,0.4)' },
  { value: 'agendado', label: 'Agendado', color: '#6EE7B7', bg: 'rgba(16,185,129,0.16)', border: 'rgba(16,185,129,0.4)' },
  { value: 'archivado', label: 'Archivado', color: 'rgba(255,255,255,0.55)', bg: 'rgba(255,255,255,0.06)', border: 'rgba(255,255,255,0.15)' },
];

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('es-MX', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso || '';
  }
}

export default function AssessmentDetailView({ assessment, onUpdate, onDelete }) {
  const [notes, setNotes] = useState(assessment?.doctor_notes || '');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [zoomedPhoto, setZoomedPhoto] = useState(null);

  useEffect(() => {
    setNotes(assessment?.doctor_notes || '');
    setNotesSaved(false);
    setConfirmDelete(false);
  }, [assessment?.id, assessment?.doctor_notes]);

  if (!assessment) {
    return (
      <div
        className="rounded-3xl p-10 min-h-[520px] flex flex-col items-center justify-center text-center"
        style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <User size={30} className="mb-4 opacity-40" style={{ color: GOLD }} />
        <p className="font-serif text-2xl text-white/80">Selecciona un expediente</p>
        <p className="text-sm text-white/40 mt-2 max-w-xs">
          Aquí verás las 4 fotografías del paciente, sus datos del cuestionario y el pre-diagnóstico completo de la IA.
        </p>
      </div>
    );
  }

  const digits = (assessment.whatsapp || '').replace(/\D/g, '');
  const waNumber = digits.length === 10 ? `52${digits}` : digits;
  const firstName = (assessment.patient_name || '').split(/\s+/)[0] || '';
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Hola ${firstName}, te saludamos del consultorio del Dr. Morfín (La Casa del Bótox). Recibimos tu pre-diagnóstico facial y con gusto podemos agendar tu valoración.`
      )}`
    : null;

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      await onUpdate(assessment.id, { doctor_notes: notes });
      setNotesSaved(true);
      window.setTimeout(() => setNotesSaved(false), 2000);
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div
      className="rounded-3xl p-6 sm:p-8 space-y-7"
      style={{
        background: 'linear-gradient(160deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.015) 100%)',
        border: '1px solid rgba(184,134,11,0.24)',
      }}
    >
      {/* Header: Patient Identity + Status Controls */}
      <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-5 pb-6 border-b border-white/10">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span
              className="text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full"
              style={{
                background: assessment.diagnosis_mode === 'live' ? 'rgba(16,185,129,0.16)' : 'rgba(212,175,55,0.14)',
                color: assessment.diagnosis_mode === 'live' ? '#6EE7B7' : GOLD_LIGHT,
              }}
            >
              {assessment.diagnosis_mode === 'live' ? 'Gemini IA Real' : 'Modo Demo'}
            </span>
            <span className="text-xs text-white/45 inline-flex items-center gap-1">
              <Calendar size={12} />
              {formatDate(assessment.created_at)}
            </span>
          </div>

          <h2 className="font-serif text-3xl text-white">{assessment.patient_name}</h2>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 mt-2 text-xs text-white/65">
            {assessment.age && <span>Edad: <strong className="text-white">{assessment.age} años</strong></span>}
            {assessment.whatsapp && (
              <span className="inline-flex items-center gap-1">
                <Phone size={12} style={{ color: GOLD }} />
                {assessment.whatsapp}
              </span>
            )}
            {assessment.referral && (
              <span className="inline-flex items-center gap-1">
                <Megaphone size={12} style={{ color: GOLD }} />
                Conoció por: {assessment.referral}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-transform hover:scale-[1.03]"
              style={{ background: 'linear-gradient(135deg, #B8860B, #D4AF37)', color: '#050d1f' }}
            >
              <Phone size={13} />
              <span>WhatsApp</span>
            </a>
          )}

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              title="Eliminar expediente"
              className="p-2 rounded-full text-white/45 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              style={{ border: '1px solid rgba(255,255,255,0.12)' }}
            >
              <Trash2 size={14} />
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-red-500/15 border border-red-500/40 rounded-full px-3 py-1">
              <span className="text-[11px] text-red-200">¿Eliminar?</span>
              <button
                type="button"
                onClick={() => onDelete(assessment.id, assessment.photo_paths)}
                className="text-[11px] font-bold text-red-300 hover:text-white underline"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="text-[11px] text-white/60 hover:text-white ml-1"
              >
                No
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Status workflow pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] uppercase tracking-[0.18em] text-white/45 mr-1">Estado:</span>
        {STATUS_OPTIONS.map((opt) => {
          const active = (assessment.status || 'nuevo') === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onUpdate(assessment.id, { status: opt.value })}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={{
                background: active ? opt.bg : 'rgba(255,255,255,0.03)',
                border: `1px solid ${active ? opt.border : 'rgba(255,255,255,0.1)'}`,
                color: active ? opt.color : 'rgba(255,255,255,0.5)',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Patient stated interests */}
      {Array.isArray(assessment.interests) && assessment.interests.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] font-bold mb-2" style={{ color: GOLD }}>
            Tratamientos de interés del paciente
          </p>
          <div className="flex flex-wrap gap-2">
            {assessment.interests.map((item) => (
              <span
                key={item}
                className="px-3 py-1 rounded-full text-xs text-white/85"
                style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.28)' }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 4 Expression Photographs */}
      <div>
        <p className="text-[10px] uppercase tracking-[0.22em] font-bold mb-3" style={{ color: GOLD }}>
          Fotografías de expresiones (clic para ampliar)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PHOTO_LABELS.map(({ key, label }) => {
            const src = assessment.photos?.[key];
            return (
              <div
                key={key}
                className="rounded-2xl overflow-hidden bg-black/40 border border-white/10 flex flex-col"
              >
                <div className="relative aspect-[3/4] bg-[#040a18] group">
                  {src ? (
                    <>
                      <img
                        src={src}
                        alt={label}
                        className="w-full h-full object-cover cursor-zoom-in"
                        onClick={() => setZoomedPhoto({ src, label })}
                      />
                      <button
                        type="button"
                        onClick={() => setZoomedPhoto({ src, label })}
                        aria-label={`Ampliar ${label}`}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center bg-black/60 text-white/80 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Maximize2 size={13} />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[11px] text-white/30">
                      Sin foto
                    </div>
                  )}
                </div>
                <div className="px-2.5 py-2 text-[10px] uppercase tracking-wider text-white/65 truncate">
                  {label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Pre-diagnosis Summary & Prioritized Zones */}
      <div
        className="rounded-2xl p-5 space-y-4"
        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(184,134,11,0.18)' }}
      >
        <div className="flex items-center gap-2">
          <Sparkles size={15} style={{ color: GOLD }} />
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: GOLD_LIGHT }}>
            Resumen del Pre-diagnóstico IA
          </p>
        </div>

        <p className="text-sm leading-relaxed text-white/80">{assessment.summary}</p>
        {assessment.quality_note && (
          <p className="text-xs text-amber-300/85">Nota de luz/calidad: {assessment.quality_note}</p>
        )}

        {Array.isArray(assessment.priority_zones) && assessment.priority_zones.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            {assessment.priority_zones.map((z) => (
              <div
                key={z.zoneId}
                className="p-3.5 rounded-xl bg-black/25 border border-white/10"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: GOLD }}>
                    {z.code} · {z.label}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/75">
                    {z.nivel}
                  </span>
                </div>
                <p className="text-xs font-semibold text-white mb-1">{z.tratamientoSugerido}</p>
                <p className="text-[11px] leading-relaxed text-white/55">{z.observacion}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Private Doctor Clinical Notes */}
      <div className="space-y-3">
        <label className="block text-[10px] uppercase tracking-[0.22em] font-bold" style={{ color: GOLD }}>
          Notas clínicas privadas del Dr. Morfín
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anota observaciones para consulta, unidades sugeridas, presupuesto o seguimiento…"
          className="w-full px-4 py-3 rounded-2xl text-sm text-white bg-black/35 border border-white/15 focus:outline-none focus:border-[#D4AF37] placeholder:text-white/30"
        />
        <div className="flex items-center justify-end gap-3">
          {notesSaved && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
              <Check size={14} /> Notas guardadas
            </span>
          )}
          <button
            type="button"
            disabled={savingNotes}
            onClick={handleSaveNotes}
            className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-opacity disabled:opacity-50"
            style={{ background: 'rgba(212,175,55,0.2)', color: GOLD_LIGHT, border: '1px solid rgba(212,175,55,0.45)' }}
          >
            <Save size={13} />
            <span>{savingNotes ? 'Guardando…' : 'Guardar notas'}</span>
          </button>
        </div>
      </div>

      {/* Fullscreen Photo Lightbox */}
      {zoomedPhoto && (
        <div
          className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6"
          onClick={() => setZoomedPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setZoomedPhoto(null)}
            aria-label="Cerrar vista ampliada"
            className="absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center bg-white/10 text-white hover:bg-white/20"
          >
            <X size={18} />
          </button>
          <img
            src={zoomedPhoto.src}
            alt={zoomedPhoto.label}
            className="max-h-[80vh] max-w-[90vw] rounded-2xl object-contain border border-white/15"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="mt-4 text-xs uppercase tracking-[0.22em]" style={{ color: GOLD_LIGHT }}>
            {assessment.patient_name} · {zoomedPhoto.label}
          </p>
        </div>
      )}
    </div>
  );
}
