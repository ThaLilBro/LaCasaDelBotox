import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  LogOut,
  Users,
  Megaphone,
  Cloud,
  Search,
  RefreshCw,
  ExternalLink,
  Check,
  Eye,
  EyeOff,
  HardDrive,
} from 'lucide-react';
import AssessmentDetailView, { STATUS_OPTIONS } from '../components/doctor/AssessmentDetailView';
import {
  DEFAULT_BANNER,
  deleteAssessment,
  doctorSignIn,
  doctorSignOut,
  fetchVisitBannerConfig,
  getDoctorSession,
  isCloudEnabled,
  listPatientAssessments,
  saveVisitBannerConfig,
  updateAssessment,
} from '../lib/clinicStore';

const AM_LOGO = 'https://media.base44.com/images/public/6a10e0993cdb4673be19b55c/9c9dc8aed_image.png';
const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE9A8';

export default function DoctorPanel() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login form state
  const [email, setEmail] = useState('doctor@lacasadelbotox.mx');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState('patients'); // 'patients' | 'banner' | 'cloud'
  const [assessments, setAssessments] = useState([]);
  const [loadingList, setLoadingList] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');

  // Visit Banner state
  const [banner, setBanner] = useState(DEFAULT_BANNER);
  const [savingBanner, setSavingBanner] = useState(false);
  const [bannerSaved, setBannerSaved] = useState(false);

  const cloudActive = isCloudEnabled();

  const loadDashboardData = useCallback(async () => {
    setLoadingList(true);
    try {
      const [rows, cfg] = await Promise.all([listPatientAssessments(), fetchVisitBannerConfig()]);
      setAssessments(rows);
      setBanner(cfg);
      setSelectedId((cur) => (cur && rows.some((r) => r.id === cur) ? cur : rows[0]?.id || null));
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    getDoctorSession()
      .then((s) => {
        setSession(s);
        if (s) loadDashboardData();
      })
      .finally(() => setCheckingAuth(false));
  }, [loadDashboardData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const s = await doctorSignIn({ email, password });
      setSession(s);
      setPassword('');
      await loadDashboardData();
    } catch (err) {
      setLoginError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await doctorSignOut();
    setSession(null);
    setAssessments([]);
    setSelectedId(null);
  };

  const handleUpdateAssessment = async (id, updates) => {
    await updateAssessment(id, updates);
    setAssessments((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  const handleDeleteAssessment = async (id, photoPaths) => {
    await deleteAssessment(id, photoPaths);
    setAssessments((prev) => {
      const next = prev.filter((a) => a.id !== id);
      if (selectedId === id) setSelectedId(next[0]?.id || null);
      return next;
    });
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    setSavingBanner(true);
    setBannerSaved(false);
    try {
      const saved = await saveVisitBannerConfig(banner);
      setBanner(saved);
      setBannerSaved(true);
      window.setTimeout(() => setBannerSaved(false), 2400);
    } finally {
      setSavingBanner(false);
    }
  };

  const counts = useMemo(() => {
    return {
      total: assessments.length,
      nuevo: assessments.filter((a) => (a.status || 'nuevo') === 'nuevo').length,
      contactado: assessments.filter((a) => a.status === 'contactado').length,
      agendado: assessments.filter((a) => a.status === 'agendado').length,
    };
  }, [assessments]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assessments.filter((a) => {
      const matchesStatus = statusFilter === 'todos' || (a.status || 'nuevo') === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      const blob = [
        a.patient_name,
        a.whatsapp,
        a.referral,
        ...(a.interests || []),
        ...(a.priority_zones || []).map((z) => z.label),
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(q);
    });
  }, [assessments, searchQuery, statusFilter]);

  const selectedAssessment = assessments.find((a) => a.id === selectedId) || null;

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#050d1f' }}>
        <div className="w-8 h-8 rounded-full border-2 border-[#D4AF37]/30 border-t-[#D4AF37] animate-spin" />
      </div>
    );
  }

  // ───────────────────────── PRIVATE LOGIN GATE ─────────────────────────
  if (!session) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6 py-12 text-white"
        style={{ background: 'radial-gradient(circle at 50% 30%, #0c1b3a 0%, #050d1f 62%, #020612 100%)' }}
      >
        <div
          className="w-full max-w-md rounded-[2rem] p-8 sm:p-10 space-y-7"
          style={{
            background: 'linear-gradient(160deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.015) 100%)',
            border: '1px solid rgba(184,134,11,0.28)',
            boxShadow: '0 30px 90px rgba(0,0,0,0.55)',
          }}
        >
          <div className="text-center space-y-3">
            <img src={AM_LOGO} alt="AM" className="h-12 mx-auto" style={{ mixBlendMode: 'screen' }} />
            <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.28em] font-bold" style={{ color: GOLD }}>
              <Lock size={11} />
              <span>Acceso Privado · Dr. Morfín</span>
            </div>
            <h1 className="font-serif text-3xl text-white">Portal Clínico</h1>
            <p className="text-xs text-white/45">
              Expedientes de pre-diagnóstico facial y gestión del sitio.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">Correo</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm text-white bg-black/40 border border-white/15 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">Contraseña</label>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                className="w-full px-4 py-3 rounded-xl text-sm text-white bg-black/40 border border-white/15 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {loginError && (
              <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2.5">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.16em] transition-transform hover:scale-[1.02] disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #B8860B, #D4AF37, #FFE180)', color: '#050d1f' }}
            >
              {loggingIn ? 'Verificando…' : 'Entrar al panel'}
            </button>
          </form>

          {!cloudActive && (
            <div className="rounded-xl p-3.5 text-[11px] leading-relaxed text-white/50 bg-white/[0.03] border border-white/10">
              <strong className="text-white/75 block mb-0.5">Modo local de pruebas activo</strong>
              Acceso inicial: <code className="text-[#FFE9A8]">doctor@lacasadelbotox.mx</code> /{' '}
              <code className="text-[#FFE9A8]">Morfin2026!</code> (cambiable en <code>.env.local</code> o al conectar Supabase).
            </div>
          )}

          <div className="text-center">
            <Link to="/" className="text-xs text-white/45 hover:text-white transition-colors">
              ← Volver a la página pública
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ───────────────────────── AUTHENTICATED DASHBOARD ─────────────────────────
  return (
    <div className="min-h-screen text-white" style={{ background: '#050d1f' }}>
      {/* Top Bar */}
      <header
        className="sticky top-0 z-40 px-6 py-4 flex flex-wrap items-center justify-between gap-4"
        style={{
          background: 'rgba(5,13,31,0.9)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(184,134,11,0.18)',
        }}
      >
        <div className="flex items-center gap-3.5">
          <img src={AM_LOGO} alt="AM" className="h-9 w-auto" style={{ mixBlendMode: 'screen' }} />
          <div>
            <p className="text-[10px] uppercase tracking-[0.28em] font-bold" style={{ color: GOLD }}>
              Portal Privado · Dr. Morfín
            </p>
            <h1 className="font-serif text-xl leading-tight text-white">La Casa del Bótox</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px]"
            style={{
              background: cloudActive ? 'rgba(16,185,129,0.14)' : 'rgba(212,175,55,0.12)',
              border: `1px solid ${cloudActive ? 'rgba(16,185,129,0.35)' : 'rgba(212,175,55,0.3)'}`,
              color: cloudActive ? '#6EE7B7' : GOLD_LIGHT,
            }}
          >
            {cloudActive ? <Cloud size={12} /> : <HardDrive size={12} />}
            <span>{cloudActive ? 'Supabase Cloud' : 'Almacenamiento Local'}</span>
          </span>

          <Link
            to="/"
            className="px-3.5 py-2 rounded-full text-xs text-white/75 hover:text-white inline-flex items-center gap-1.5 transition-colors"
            style={{ border: '1px solid rgba(255,255,255,0.12)' }}
          >
            <span>Ver sitio</span>
            <ExternalLink size={12} />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-full text-xs text-white/60 hover:text-white inline-flex items-center gap-1.5 hover:bg-white/10 transition-colors"
          >
            <LogOut size={13} />
            <span>Salir</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Tabs + Metrics */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="inline-flex p-1 rounded-full bg-white/[0.04] border border-white/10 self-start">
            {[
              { id: 'patients', label: `Expedientes (${counts.total})`, icon: Users },
              { id: 'banner', label: 'Aviso de Próxima Visita', icon: Megaphone },
              { id: 'cloud', label: 'Nube / Supabase', icon: Cloud },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-2 transition-all"
                  style={{
                    background: active ? 'rgba(212,175,55,0.2)' : 'transparent',
                    color: active ? GOLD_LIGHT : 'rgba(255,255,255,0.6)',
                  }}
                >
                  <Icon size={14} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {activeTab === 'patients' && (
            <button
              type="button"
              onClick={loadDashboardData}
              className="self-start md:self-auto px-4 py-2 rounded-full text-xs text-white/70 hover:text-white inline-flex items-center gap-1.5 border border-white/12 hover:bg-white/5"
            >
              <RefreshCw size={13} className={loadingList ? 'animate-spin' : ''} />
              <span>Actualizar</span>
            </button>
          )}
        </div>

        {/* ───────────────────────── TAB 1: PATIENTS ───────────────────────── */}
        {activeTab === 'patients' && (
          <div className="space-y-6">
            {/* KPI summary strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total recibidos', val: counts.total, color: '#fff' },
                { label: 'Nuevos por revisar', val: counts.nuevo, color: GOLD_LIGHT },
                { label: 'Contactados', val: counts.contactado, color: '#93C5FD' },
                { label: 'Agendados', val: counts.agendado, color: '#6EE7B7' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-2xl p-4"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  <p className="text-[11px] uppercase tracking-wider text-white/45">{kpi.label}</p>
                  <p className="font-serif text-3xl mt-1" style={{ color: kpi.color }}>
                    {kpi.val}
                  </p>
                </div>
              ))}
            </div>

            {/* Master-Detail Split */}
            <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
              {/* Left Sidebar: Search + Filter + Patient List */}
              <div
                className="rounded-3xl p-4 space-y-4"
                style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <div className="relative">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar nombre, WhatsApp, zona…"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl text-xs text-white bg-black/40 border border-white/12 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[{ value: 'todos', label: 'Todos' }, ...STATUS_OPTIONS].map((f) => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setStatusFilter(f.value)}
                      className="px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider transition-colors"
                      style={{
                        background: statusFilter === f.value ? 'rgba(212,175,55,0.2)' : 'rgba(255,255,255,0.04)',
                        color: statusFilter === f.value ? GOLD_LIGHT : 'rgba(255,255,255,0.55)',
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                  {filtered.length === 0 ? (
                    <div className="py-12 text-center text-xs text-white/40 px-4">
                      {assessments.length === 0
                        ? 'Aún no hay pre-diagnósticos guardados. Completa uno en la página pública para verlo aquí al instante.'
                        : 'No hay coincidencias con este filtro.'}
                    </div>
                  ) : (
                    filtered.map((item) => {
                      const active = item.id === selectedId;
                      const st = STATUS_OPTIONS.find((s) => s.value === (item.status || 'nuevo')) || STATUS_OPTIONS[0];
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          className="w-full text-left p-3.5 rounded-2xl transition-all flex items-center gap-3"
                          style={{
                            background: active ? 'rgba(212,175,55,0.14)' : 'rgba(255,255,255,0.025)',
                            border: `1px solid ${active ? 'rgba(212,175,55,0.45)' : 'rgba(255,255,255,0.07)'}`,
                          }}
                        >
                          <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-black/50 border border-white/10">
                            {item.photos?.neutro ? (
                              <img
                                src={item.photos.neutro}
                                alt={item.patient_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xs text-white/30">
                                {(item.patient_name || '?')[0]}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-white truncate">{item.patient_name}</p>
                              <span
                                className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0"
                                style={{ background: st.bg, color: st.color }}
                              >
                                {st.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-white/45 truncate mt-0.5">
                              {item.age ? `${item.age} años · ` : ''}
                              {(item.interests || []).slice(0, 2).join(', ') || 'Pre-diagnóstico IA'}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Detail View */}
              <AssessmentDetailView
                assessment={selectedAssessment}
                onUpdate={handleUpdateAssessment}
                onDelete={handleDeleteAssessment}
              />
            </div>
          </div>
        )}

        {/* ───────────────────────── TAB 2: VISIT BANNER ───────────────────────── */}
        {activeTab === 'banner' && (
          <div className="max-w-2xl space-y-6">
            <form
              onSubmit={handleSaveBanner}
              className="rounded-3xl p-6 sm:p-8 space-y-6"
              style={{
                background: 'linear-gradient(160deg, rgba(255,255,255,0.045) 0%, rgba(255,255,255,0.015) 100%)',
                border: '1px solid rgba(184,134,11,0.24)',
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.28em] font-bold" style={{ color: GOLD }}>
                    Control exclusivo del sitio público
                  </span>
                  <h2 className="font-serif text-3xl text-white mt-1">Aviso de Próxima Visita</h2>
                  <p className="text-xs text-white/50 mt-1">
                    Los pacientes nunca ven controles de edición; solo ven la barra dorada cuando está activada aquí.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setBanner((b) => ({ ...b, enabled: !b.enabled }))}
                  className="shrink-0 px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 transition-colors"
                  style={{
                    background: banner.enabled ? 'rgba(16,185,129,0.18)' : 'rgba(255,255,255,0.08)',
                    border: `1px solid ${banner.enabled ? 'rgba(16,185,129,0.45)' : 'rgba(255,255,255,0.2)'}`,
                    color: banner.enabled ? '#6EE7B7' : 'rgba(255,255,255,0.6)',
                  }}
                >
                  {banner.enabled ? <Eye size={14} /> : <EyeOff size={14} />}
                  <span>{banner.enabled ? 'Visible en la web' : 'Oculto'}</span>
                </button>
              </div>

              {/* Live preview of the golden bar */}
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/45 mb-2">Vista previa</p>
                {banner.enabled ? (
                  <div
                    className="h-10 rounded-xl px-4 flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em]"
                    style={{
                      background: 'linear-gradient(90deg, #9A7209 0%, #D4AF37 45%, #FFE180 55%, #9A7209 100%)',
                      color: '#050d1f',
                    }}
                  >
                    <span className="truncate mr-3">
                      ✦ Próxima visita a ciudad: {banner.city || 'Ciudad'} · {banner.date || 'Fecha'}
                    </span>
                    <span className="px-3 py-1 rounded-full text-[10px] shrink-0" style={{ background: '#050d1f', color: GOLD_LIGHT }}>
                      Agendar cita
                    </span>
                  </div>
                ) : (
                  <div className="h-10 rounded-xl px-4 flex items-center justify-center text-xs text-white/40 border border-dashed border-white/15">
                    La barra dorada está oculta temporalmente en la página pública.
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">Ciudad</label>
                  <input
                    type="text"
                    value={banner.city}
                    onChange={(e) => setBanner((b) => ({ ...b, city: e.target.value }))}
                    placeholder="Ej. CDMX, Guadalajara, Monterrey"
                    className="w-full px-4 py-3 rounded-xl text-sm text-white bg-black/40 border border-white/15 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/60 mb-1.5">Fecha</label>
                  <input
                    type="text"
                    value={banner.date}
                    onChange={(e) => setBanner((b) => ({ ...b, date: e.target.value }))}
                    placeholder="Ej. 18 y 19 de Enero"
                    className="w-full px-4 py-3 rounded-xl text-sm text-white bg-black/40 border border-white/15 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                {bannerSaved && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                    <Check size={14} /> Cambios publicados
                  </span>
                )}
                <button
                  type="submit"
                  disabled={savingBanner}
                  className="px-7 py-3 rounded-full text-xs font-bold uppercase tracking-[0.14em] transition-transform hover:scale-[1.02] disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #B8860B, #D4AF37, #FFE180)', color: '#050d1f' }}
                >
                  {savingBanner ? 'Guardando…' : 'Guardar y publicar'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ───────────────────────── TAB 3: CLOUD / SUPABASE STATUS ───────────────────────── */}
        {activeTab === 'cloud' && (
          <div
            className="max-w-2xl rounded-3xl p-6 sm:p-8 space-y-5"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(184,134,11,0.22)',
            }}
          >
            <h2 className="font-serif text-3xl text-white">Estado del Almacenamiento</h2>
            <p className="text-sm text-white/65 leading-relaxed">
              {cloudActive
                ? 'Conectado a Supabase Cloud: las fotos de cada paciente se guardan en un bucket privado y los expedientes se sincronizan en tiempo real en cualquier dispositivo del Dr. Morfín.'
                : 'Actualmente estás en Modo Local (IndexedDB en tu navegador): puedes probar guardar expedientes con sus 4 fotos en esta Mac sin crear cuentas. Para que el Dr. Morfín vea las fotos desde su celular o cualquier computadora al publicar la página, conecta Supabase siguiendo estos 3 pasos:'}
            </p>

            {!cloudActive && (
              <ol className="space-y-3 text-xs text-white/70 list-decimal list-inside bg-black/30 p-5 rounded-2xl border border-white/10">
                <li>Crea un proyecto gratuito en <strong>supabase.com</strong>.</li>
                <li>
                  Ejecuta el archivo <code className="text-[#FFE9A8]">supabase/schema.sql</code> en el SQL Editor (crea las tablas, reglas de privacidad RLS y el bucket privado <code>patient-scans</code>).
                </li>
                <li>
                  Crea el usuario del Dr. Morfín en <strong>Authentication → Users</strong> y agrega{' '}
                  <code className="text-[#FFE9A8]">VITE_SUPABASE_URL</code> y{' '}
                  <code className="text-[#FFE9A8]">VITE_SUPABASE_ANON_KEY</code> en <code>.env.local</code> (o en Vercel al desplegar).
                </li>
              </ol>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
