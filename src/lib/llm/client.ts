import OpenAI from 'openai';
import type { Event } from '@/types/database.types';
import type { PosterCopyInput } from '@/lib/validations/poster.schema';

const LLM_PROVIDER = process.env.LLM_PROVIDER || 'openai';
const LLM_MODEL = process.env.LLM_MODEL || 'gpt-4-turbo-preview';
const LLM_API_KEY = process.env.LLM_API_KEY;
const LLM_BASE_URL = process.env.LLM_BASE_URL;

if (!LLM_API_KEY) {
  throw new Error('Missing LLM_API_KEY environment variable');
}

const openai = new OpenAI({
  apiKey: LLM_API_KEY,
  baseURL: LLM_BASE_URL,
});

export interface NormalizeEventInput {
  raw_text: string;
  context?: {
    parish_name?: string;
    default_venue?: string;
  };
}

export interface NormalizedEventData {
  title: string;
  category?: string;
  datetime_start: string;
  datetime_end?: string;
  venue?: string;
  celebrant?: string;
  notes_liturgical?: string;
  audience?: string;
}

/**
 * Normalizes raw text input into structured event data using LLM
 */
export async function normalizeEvent(
  input: NormalizeEventInput
): Promise<NormalizedEventData> {
  const systemPrompt = `Eres un asistente experto en eventos parroquiales católicos. Tu tarea es normalizar y estructurar información de eventos a partir de texto libre.

INSTRUCCIONES:
- Estandariza títulos siguiendo convenciones litúrgicas (ej: "Santa Misa", "Bautismo", "Primera Comunión")
- Corrige ortografía y gramática
- NO inventes datos que no estén en el texto
- Conserva nombres propios exactamente como aparecen
- Extrae fechas y horas en formato ISO 8601
- Identifica el tipo de evento (categoria): misa, bautismo, boda, catequesis, reunion, celebracion_especial
- Identifica la audiencia si es evidente: todos, jovenes, ninos, adultos, familias

RESPONDE ÚNICAMENTE CON UN JSON VÁLIDO.`;

  const userPrompt = `Normaliza este evento parroquial:

Texto: ${input.raw_text}

${input.context?.parish_name ? `Parroquia: ${input.context.parish_name}` : ''}
${input.context?.default_venue ? `Lugar por defecto: ${input.context.default_venue}` : ''}

Responde con un JSON con esta estructura:
{
  "title": "string",
  "category": "string o null",
  "datetime_start": "ISO 8601 string",
  "datetime_end": "ISO 8601 string o null",
  "venue": "string o null",
  "celebrant": "string o null",
  "notes_liturgical": "string o null",
  "audience": "string o null"
}`;

  try {
    const response = await openai.chat.completions.create({
      model: LLM_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from LLM');
    }

    return JSON.parse(content) as NormalizedEventData;
  } catch (error) {
    console.error('Error normalizing event:', error);
    throw new Error('Failed to normalize event data');
  }
}

export interface GenerateCopyInput {
  event: Event;
  venue_name?: string;
  celebrants?: string[];
  tone?: 'solemn' | 'neutral' | 'youth';
  max_headline_length?: number;
  max_body_length?: number;
}

/**
 * Generates poster copy (headline, subtitle, body, CTA) for an event using LLM
 */
export async function generateCopy(input: GenerateCopyInput): Promise<PosterCopyInput> {
  const {
    event,
    venue_name,
    celebrants = [],
    tone = 'neutral',
    max_headline_length = 60,
    max_body_length = 300,
  } = input;

  const toneDescriptions = {
    solemn: 'solemne, formal, tradicional, respetuosa',
    neutral: 'clara, directa, amigable, accesible',
    youth: 'juvenil, cercana, moderna, inspiradora',
  };

  const systemPrompt = `Eres un experto en comunicación parroquial católica. Generas textos para carteles de eventos parroquiales que sean claros, atractivos y apropiados litúrgicamente.

INSTRUCCIONES:
- Genera 3 variantes del copy con diferentes tonos: solemne, neutro, juvenil
- El titular (headline) debe captar atención y ser conciso (máx. ${max_headline_length} caracteres)
- El subtítulo complementa el titular con información clave
- El cuerpo (body) incluye detalles importantes pero de forma breve (máx. ${max_body_length} caracteres)
- El CTA (call-to-action) invita claramente a participar
- Usa vocabulario litúrgico correcto cuando aplique
- Evita clichés y frases muy usadas
- Sé inclusivo y acogedor

RESPONDE ÚNICAMENTE CON UN JSON VÁLIDO.`;

  const eventDetails = `
Evento: ${event.title}
Categoría: ${event.category || 'N/A'}
Fecha: ${new Date(event.datetime_start).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })}
${venue_name ? `Lugar: ${venue_name}` : ''}
${celebrants.length > 0 ? `Celebrante(s): ${celebrants.join(', ')}` : ''}
${event.audience ? `Audiencia: ${event.audience}` : ''}
${event.notes_liturgical ? `Notas litúrgicas: ${event.notes_liturgical}` : ''}
`;

  const userPrompt = `Genera copy para un cartel de este evento parroquial con tono ${tone} (${toneDescriptions[tone]}):

${eventDetails}

Responde con un JSON con esta estructura:
{
  "headline": "string (max ${max_headline_length} caracteres)",
  "subtitle": "string (max 100 caracteres)",
  "body": "string (max ${max_body_length} caracteres)",
  "cta": "string (max 50 caracteres)",
  "variants": [
    {
      "tone": "solemn",
      "headline": "string",
      "subtitle": "string",
      "body": "string",
      "cta": "string"
    },
    {
      "tone": "neutral",
      "headline": "string",
      "subtitle": "string",
      "body": "string",
      "cta": "string"
    },
    {
      "tone": "youth",
      "headline": "string",
      "subtitle": "string",
      "body": "string",
      "cta": "string"
    }
  ]
}`;

  try {
    const response = await openai.chat.completions.create({
      model: LLM_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from LLM');
    }

    return JSON.parse(content) as PosterCopyInput;
  } catch (error) {
    console.error('Error generating copy:', error);
    throw new Error('Failed to generate copy');
  }
}
