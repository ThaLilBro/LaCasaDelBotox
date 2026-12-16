import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
const LOCAL_DOCTOR_EMAIL = import.meta.env.VITE_DOCTOR_EMAIL?.trim() || 'doctor@lacasadelbotox.mx';
const LOCAL_DOCTOR_PASS = import.meta.env.VITE_DOCTOR_PASSWORD?.trim() || 'Morfin2026!';

const BANNER_STORAGE_KEY = 'lacasadelbotox_visit_banner';
const LOCAL_SESSION_KEY = 'lacasadelbotox_doctor_session';
const IDB_NAME = 'lacasadelbotox_clinic_db';
const IDB_STORE = 'assessments';
const BUCKET_NAME = 'patient-scans';

export const DEFAULT_BANNER = {
  enabled: true,
  city: 'CDMX',
  date: '18 y 19 de Enero',
};

export const supabase =
  SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

export function isCloudEnabled() {
  return Boolean(supabase);
}

// ───────────────────────── IndexedDB Local Fallback ─────────────────────────
function openClinicDB() {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        const store = db.createObjectStore(IDB_STORE, { keyPath: 'id' });
        store.createIndex('created_at', 'created_at', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(record) {
  const db = await openClinicDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGetAll() {
  const db = await openClinicDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).getAll();
    req.onsuccess = () => {
      const rows = req.result || [];
      rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      resolve(rows);
    };
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(id) {
  const db = await openClinicDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(id) {
  const db = await openClinicDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function dataUrlToBlob(dataUrl) {
  const [header, b64] = (dataUrl || '').split(',');
  const mime = /data:(.*?);base64/.exec(header || '')?.[1] || 'image/jpeg';
  const bin = atob(b64 || '');
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function generateId() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

// ───────────────────────── Doctor Authentication ─────────────────────────
export async function getDoctorSession() {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (!data?.session) return null;
    return { email: data.session.user?.email || 'Dr. Morfín', mode: 'cloud' };
  }
  try {
    const raw = window.sessionStorage.getItem(LOCAL_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function doctorSignIn({ email, password }) {
  const cleanEmail = (email || '').trim().toLowerCase();
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) throw new Error(error.message || 'Credenciales incorrectas.');
    return { email: data.user?.email || cleanEmail, mode: 'cloud' };
  }

  // Local mode verification
  const expectedEmail = LOCAL_DOCTOR_EMAIL.toLowerCase();
  if (cleanEmail !== expectedEmail || password !== LOCAL_DOCTOR_PASS) {
    throw new Error('Correo o contraseña incorrectos.');
  }
  const session = { email: expectedEmail, mode: 'local', loggedInAt: new Date().toISOString() };
  try {
    window.sessionStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
  return session;
}

export async function doctorSignOut() {
  if (supabase) {
    await supabase.auth.signOut();
    return;
  }
  try {
    window.sessionStorage.removeItem(LOCAL_SESSION_KEY);
  } catch {
    // ignore
  }
}

// ───────────────────────── Patient Assessments ─────────────────────────
export async function savePatientAssessment({ patientInfo, captures, result }) {
  const id = generateId();
  const created_at = new Date().toISOString();

  if (supabase) {
    const photo_paths = {};
    const stepKeys = ['neutro', 'sorpresa', 'enojo', 'sonrisa'];
    for (const key of stepKeys) {
      if (!captures?.[key]) continue;
      const blob = dataUrlToBlob(captures[key]);
      const storagePath = `${id}/${key}.jpg`;
      const { error: uploadErr } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, blob, { contentType: 'image/jpeg', upsert: true });
      if (!uploadErr) {
        photo_paths[key] = storagePath;
      }
    }

    const row = {
      id,
      created_at,
      patient_name: patientInfo?.name || 'Paciente sin nombre',
      age: patientInfo?.age || '',
      whatsapp: patientInfo?.whatsapp || '',
      interests: patientInfo?.interests || [],
      referral: patientInfo?.referral || '',
      consent: Boolean(patientInfo?.consent ?? true),
      diagnosis_mode: result?.mode || 'live',
      summary: result?.resumenGeneral || '',
      quality_note: result?.notaCalidad || '',
      priority_zones: result?.zonasPrioritarias || [],
      photo_paths,
      status: 'nuevo',
      doctor_notes: '',
    };

    const { error } = await supabase.from('patient_assessments').insert(row);
    if (error) throw new Error(error.message || 'No se pudo guardar el expediente en la nube.');
    return { id, storage: 'cloud' };
  }

  // Local IndexedDB storage (holds full 4 photos cleanly on this device)
  const localRecord = {
    id,
    created_at,
    patient_name: patientInfo?.name || 'Paciente sin nombre',
    age: patientInfo?.age || '',
    whatsapp: patientInfo?.whatsapp || '',
    interests: patientInfo?.interests || [],
    referral: patientInfo?.referral || '',
    consent: Boolean(patientInfo?.consent ?? true),
    diagnosis_mode: result?.mode || 'demo',
    summary: result?.resumenGeneral || '',
    quality_note: result?.notaCalidad || '',
    priority_zones: result?.zonasPrioritarias || [],
    photos: {
      neutro: captures?.neutro || '',
      sorpresa: captures?.sorpresa || '',
      enojo: captures?.enojo || '',
      sonrisa: captures?.sonrisa || '',
    },
    status: 'nuevo',
    doctor_notes: '',
  };

  await idbPut(localRecord);
  return { id, storage: 'local' };
}

export async function listPatientAssessments() {
  if (supabase) {
    const { data, error } = await supabase
      .from('patient_assessments')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message || 'No se pudieron cargar los expedientes.');

    // Generate short-lived signed URLs for each private photo (valid 1 hour)
    const enriched = await Promise.all(
      (data || []).map(async (row) => {
        const photos = {};
        const paths = row.photo_paths || {};
        for (const [key, path] of Object.entries(paths)) {
          if (!path) continue;
          const { data: signed } = await supabase.storage
            .from(BUCKET_NAME)
            .createSignedUrl(path, 3600);
          if (signed?.signedUrl) photos[key] = signed.signedUrl;
        }
        return { ...row, photos };
      })
    );
    return enriched;
  }

  return idbGetAll();
}

export async function updateAssessment(id, updates) {
  if (supabase) {
    const { error } = await supabase.from('patient_assessments').update(updates).eq('id', id);
    if (error) throw new Error(error.message || 'No se pudo actualizar el expediente.');
    return;
  }

  const existing = await idbGet(id);
  if (!existing) return;
  await idbPut({ ...existing, ...updates });
}

export async function deleteAssessment(id, photoPaths = null) {
  if (supabase) {
    if (photoPaths && typeof photoPaths === 'object') {
      const files = Object.values(photoPaths).filter(Boolean);
      if (files.length) {
        await supabase.storage.from(BUCKET_NAME).remove(files);
      }
    }
    const { error } = await supabase.from('patient_assessments').delete().eq('id', id);
    if (error) throw new Error(error.message || 'No se pudo eliminar el expediente.');
    return;
  }

  await idbDelete(id);
}

// ───────────────────────── Visit Banner Settings ─────────────────────────
export function loadLocalBannerConfig() {
  try {
    const raw = window.localStorage.getItem(BANNER_STORAGE_KEY);
    if (!raw) return DEFAULT_BANNER;
    const parsed = JSON.parse(raw);
    return {
      enabled: parsed.enabled !== false,
      city: parsed.city || DEFAULT_BANNER.city,
      date: parsed.date || DEFAULT_BANNER.date,
    };
  } catch {
    return DEFAULT_BANNER;
  }
}

export async function fetchVisitBannerConfig() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('clinic_settings')
        .select('value')
        .eq('key', 'visit_banner')
        .single();
      if (!error && data?.value) {
        return {
          enabled: data.value.enabled !== false,
          city: data.value.city || DEFAULT_BANNER.city,
          date: data.value.date || DEFAULT_BANNER.date,
        };
      }
    } catch {
      // fallback to local
    }
  }
  return loadLocalBannerConfig();
}

export async function saveVisitBannerConfig(config) {
  const clean = {
    enabled: Boolean(config.enabled),
    city: (config.city || DEFAULT_BANNER.city).trim(),
    date: (config.date || DEFAULT_BANNER.date).trim(),
  };

  try {
    window.localStorage.setItem(BANNER_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore
  }

  if (supabase) {
    const { error } = await supabase
      .from('clinic_settings')
      .upsert({ key: 'visit_banner', value: clean, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message || 'No se pudo guardar la configuración del aviso.');
  }

  return clean;
}
