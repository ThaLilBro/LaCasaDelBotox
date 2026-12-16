import { ZONES } from '../components/landing/facialMapData';

export const EXPRESSION_STEPS = [
  {
    id: 'neutro',
    step: 1,
    title: 'Rostro neutro',
    shortTitle: 'Neutro',
    instruction: 'Mira al frente con el rostro relajado, labios suavemente cerrados y sin gesticular.',
    evaluates: 'Ojeras, nariz, surcos, labios, mentón, mandíbula y cuello',
  },
  {
    id: 'sorpresa',
    step: 2,
    title: 'Sorpréndete',
    shortTitle: 'Sorpresa',
    instruction: 'Eleva tus cejas lo más arriba que puedas manteniendo la mirada al frente.',
    evaluates: 'Líneas de expresión dinámicas en la frente',
  },
  {
    id: 'enojo',
    step: 3,
    title: 'Enójate',
    shortTitle: 'Enojo',
    instruction: 'Frunce el ceño juntando las cejas hacia el centro como si estuvieras molesto(a).',
    evaluates: 'Líneas glabelares en el entrecejo',
  },
  {
    id: 'sonrisa',
    step: 4,
    title: 'Sonríe amplio',
    shortTitle: 'Sonrisa',
    instruction: 'Regala una sonrisa amplia y natural mostrando tu expresión habitual.',
    evaluates: 'Patas de gallo, mejillas/pómulos y sonrisa gingival (boca)',
  },
];

const VALID_ZONE_IDS = new Set(ZONES.map((z) => z.id));

function buildClinicalPrompt(patientInfo) {
  const catalog = ZONES.map(
    (z) => `- id: "${z.id}" (${z.label}): ${z.procedures.map((p) => `${p.name} — ${p.desc}`).join(' | ')}`
  ).join('\n');

  const patientContext = patientInfo?.name
    ? `\nContexto del paciente:\n- Nombre: ${patientInfo.name}\n- Edad: ${patientInfo.age || 'No especificada'} años\n- Tratamientos de interés: ${(patientInfo.interests || []).join(', ') || 'Abierto a recomendación'}\n`
    : '';

  return `Eres el asistente de orientación estética preliminar de "La Casa del Bótox" (clínica del Dr. Morfín en Veracruz, México).
Analiza estas 4 fotografías del mismo paciente en el siguiente orden:
1) Rostro neutro
2) Expresión de sorpresa (cejas elevadas)
3) Expresión de enojo (ceño fruncido)
4) Sonrisa amplia
${patientContext}
Catálogo oficial de zonas y tratamientos de la clínica:
${catalog}

Instrucciones clínicas y de tono:
- Evalúa de forma respetuosa, cálida, honesta y profesional únicamente características estéticas visibles en reposo y gesticulación.
- NO diagnostiques enfermedades médicas ni lesiones dermatológicas patológicas.
- Selecciona entre 3 y 5 zonas del catálogo oficial ("zoneId" EXACTO del listado anterior) donde el paciente podría beneficiarse más de un protocolo preventivo o armónico.
- Si las fotos tienen poca luz, están borrosas o cortadas, indícalo en "calidadImagenes".
- Responde EXCLUSIVAMENTE en JSON válido en español con esta estructura exacta:
{
  "resumenGeneral": "string (2-3 oraciones empáticas resumiendo la armonía facial y hallazgos clave)",
  "calidadImagenes": "buena | aceptable | mejorar_luz",
  "notaCalidad": "string breve si hay algo por mejorar en luz/encuadre, o cadena vacía",
  "zonasPrioritarias": [
    {
      "zoneId": "uno de los ids exactos del catálogo",
      "nivel": "Preventivo | Sutil | Recomendado",
      "observacion": "string breve y amable explicando qué se observó en las expresiones",
      "tratamientoSugerido": "string con el tratamiento específico del catálogo para esa zona"
    }
  ]
}`;
}

function parseDataUrl(dataUrl) {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl || '');
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

export function getSavedApiKey() {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (envKey && envKey.trim()) return envKey.trim();
  try {
    return window.sessionStorage.getItem('lacasadelbotox_gemini_key') || '';
  } catch {
    return '';
  }
}

export function saveSessionApiKey(key) {
  try {
    if (key && key.trim()) {
      window.sessionStorage.setItem('lacasadelbotox_gemini_key', key.trim());
    } else {
      window.sessionStorage.removeItem('lacasadelbotox_gemini_key');
    }
  } catch {
    // ignore storage restriction
  }
}

function normalizeDiagnosis(raw, mode) {
  const zonas = Array.isArray(raw?.zonasPrioritarias)
    ? raw.zonasPrioritarias
        .filter((item) => item && VALID_ZONE_IDS.has(item.zoneId))
        .slice(0, 5)
        .map((item) => {
          const zoneMeta = ZONES.find((z) => z.id === item.zoneId);
          return {
            zoneId: item.zoneId,
            label: zoneMeta?.label || item.zoneId,
            code: zoneMeta?.code || '00',
            nivel: ['Preventivo', 'Sutil', 'Recomendado'].includes(item.nivel) ? item.nivel : 'Recomendado',
            observacion: item.observacion || zoneMeta?.tagline || '',
            tratamientoSugerido:
              item.tratamientoSugerido || zoneMeta?.procedures?.[0]?.name || 'Valoración personalizada',
          };
        })
    : [];

  return {
    mode, // 'live' | 'demo'
    resumenGeneral:
      raw?.resumenGeneral ||
      'Evaluación preliminar completada. En consulta presencial el Dr. Morfín definirá dosis y plano anatómico exacto.',
    calidadImagenes: raw?.calidadImagenes || 'buena',
    notaCalidad: raw?.notaCalidad || '',
    zonasPrioritarias: zonas,
  };
}

export async function analyzeFacialExpressions(captures, apiKeyOverride = '', patientInfo = null) {
  const proxyUrl = import.meta.env.VITE_DIAGNOSIS_API_URL;
  const apiKey = (apiKeyOverride || getSavedApiKey()).trim();

  // 1. Optional backend proxy endpoint (recommended for production deployment)
  if (proxyUrl) {
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ captures, patientInfo }),
    });
    if (!res.ok) {
      throw new Error(`Error del servidor de diagnóstico (${res.status})`);
    }
    const json = await res.json();
    return normalizeDiagnosis(json, 'live');
  }

  // 2. Direct Gemini Vision API call when API Key is provided
  if (apiKey) {
    const parts = [{ text: buildClinicalPrompt(patientInfo) }];
    for (const step of EXPRESSION_STEPS) {
      const parsed = parseDataUrl(captures[step.id]);
      if (!parsed) {
        throw new Error(`Falta una captura válida para el gesto "${step.title}".`);
      }
      parts.push({ text: `Foto ${step.step}: ${step.title} (${step.evaluates})` });
      parts.push({
        inline_data: {
          mime_type: parsed.mimeType,
          data: parsed.data,
        },
      });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.35,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`No se pudo completar el análisis con Gemini (${res.status}). ${errText.slice(0, 140)}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Gemini no devolvió contenido legible para el análisis.');
    }

    const parsedJson = JSON.parse(rawText);
    return normalizeDiagnosis(parsedJson, 'live');
  }

  // 3. Clearly labeled Demo Preview Mode when no API Key / proxy is configured yet
  await new Promise((resolve) => setTimeout(resolve, 1450));

  const firstName = patientInfo?.name ? patientInfo.name.trim().split(/\s+/)[0] : '';
  return normalizeDiagnosis(
    {
      resumenGeneral: `${firstName ? `${firstName}, esta` : 'Esta'} vista previa interactiva muestra cómo se presentarán las zonas priorizadas a partir de tus 4 expresiones dinámicas y en reposo. Conecta tu API Key de Gemini para analizar tus fotografías reales.`,
      calidadImagenes: 'buena',
      notaCalidad: '',
      zonasPrioritarias: [
        {
          zoneId: 'frente',
          nivel: 'Preventivo',
          observacion: 'Al elevar las cejas se evalúan líneas dinámicas horizontales en el tercio superior.',
          tratamientoSugerido: 'Toxina Botulínica (Bótox)',
        },
        {
          zoneId: 'entrecejo',
          nivel: 'Preventivo',
          observacion: 'Al fruncir el ceño se identifica contracción glabelar que puede suavizarse de forma natural.',
          tratamientoSugerido: 'Toxina Botulínica (Bótox)',
        },
        {
          zoneId: 'ojeras',
          nivel: 'Recomendado',
          observacion: 'La zona periocular puede revitalizarse aportando hidratación dérmica y soporte sutil.',
          tratamientoSugerido: 'NCTF (Suero Multivitamínico) y Ácido Hialurónico Periocular',
        },
        {
          zoneId: 'pomulos',
          nivel: 'Sutil',
          observacion: 'Reforzar el soporte malar en reposo y sonrisa ayuda a mantener proyección y firmeza facial.',
          tratamientoSugerido: 'Bioestimuladores (Radiesse / Sculptra)',
        },
      ],
    },
    'demo'
  );
}
