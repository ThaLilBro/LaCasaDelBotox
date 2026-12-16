import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Upload, Trash2, Loader2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

const treatmentData = {
  'armonizacion-facial': {
    title: 'Armonización Facial',
    subtitle: 'Resultados naturales y armónicos',
    color: '#B8860B',
  },
  'rino': {
    title: 'Rino',
    subtitle: 'Corrige el perfil nasal sin cirugía',
    color: '#B8860B',
  },
  'labios': {
    title: 'Labios',
    subtitle: 'Volumen y definición armónica',
    color: '#B8860B',
  },
  'menton': {
    title: 'Mentón',
    subtitle: 'Proyección y equilibrio facial',
    color: '#B8860B',
  },
};

export default function TreatmentGallery() {
  const { slug } = useParams();
  const treatment = treatmentData[slug];
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadMedia = useCallback(async () => {
    if (!slug) return;
    try {
      const items = await base44.entities.TreatmentMedia.filter(
        { treatment_slug: slug }, '-created_date', 100
      );
      setMedia(items);
    } catch (e) {
      console.error('Error loading media:', e);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    setLoading(true);
    setMedia([]);
    loadMedia();
  }, [slug, loadMedia]);

  if (!treatment) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#050d1f' }}>
        <p className="text-white">Tratamiento no encontrado.</p>
      </div>
    );
  }

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        const media_type = file.type.startsWith('video') ? 'video' : 'image';
        await base44.entities.TreatmentMedia.create({
          treatment_slug: slug,
          file_url,
          media_type,
          title: file.name,
        });
      }
      await loadMedia();
    } catch (e) {
      console.error('Error uploading:', e);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    try {
      await base44.entities.TreatmentMedia.delete(id);
      setMedia(prev => prev.filter(m => m.id !== id));
    } catch (e) {
      console.error('Error deleting:', e);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: '#050d1f' }}>
      {/* Header */}
      <div className="sticky top-0 z-20 px-6 py-4 flex items-center gap-4"
        style={{ background: 'rgba(5,13,31,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Link to="/" className="flex items-center gap-2 text-sm transition-opacity hover:opacity-70"
          style={{ color: 'rgba(255,255,255,0.5)' }}>
          <ArrowLeft size={16} />
          Volver
        </Link>
        <div className="h-4 w-px" style={{ background: 'rgba(255,255,255,0.15)' }} />
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold" style={{ color: '#B8860B' }}>Galería</p>
          <h1 className="font-serif text-lg text-white leading-tight">{treatment.title}</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Upload button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mb-10 flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer px-6 py-3 rounded-full text-sm font-bold uppercase tracking-[0.1em] transition-all hover:scale-105"
            style={{ background: 'linear-gradient(90deg, #8B6508, #D4AF37 50%, #8B6508)', color: '#050d1f' }}>
            {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
            {uploading ? 'Subiendo...' : 'Subir Imágenes / Videos'}
            <input type="file" multiple accept="image/*,video/*" className="hidden" onChange={handleFileChange} disabled={uploading} />
          </label>
          {media.length > 0 && (
            <span className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
              {media.length} archivo{media.length > 1 ? 's' : ''} subido{media.length > 1 ? 's' : ''}
            </span>
          )}
        </motion.div>

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 size={32} className="animate-spin" style={{ color: '#B8860B' }} />
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>Cargando galería...</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && media.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 gap-4"
            style={{ border: '1px dashed rgba(184,134,11,0.25)', borderRadius: '2rem' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(184,134,11,0.08)', border: '1px solid rgba(184,134,11,0.2)' }}>
              <Upload size={24} style={{ color: '#B8860B' }} />
            </div>
            <p className="font-serif text-xl text-white">Aún no hay archivos</p>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
              Sube videos e imágenes de {treatment.title}
            </p>
          </motion.div>
        )}

        {/* Grid */}
        {!loading && media.length > 0 && (
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}>
            {media.map((item) => (
              <motion.div
                key={item.id}
                variants={{ hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } } }}
                className="relative group rounded-2xl overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                {item.media_type === 'image' ? (
                  <img src={item.file_url} alt={item.title || ''} className="w-full h-64 object-cover" />
                ) : (
                  <video src={item.file_url} controls className="w-full h-64 object-cover" />
                )}
                {/* Delete overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button onClick={() => handleDelete(item.id)}
                    className="p-3 rounded-full transition-transform hover:scale-110"
                    style={{ background: 'rgba(220,50,50,0.8)' }}>
                    <Trash2 size={18} className="text-white" />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}