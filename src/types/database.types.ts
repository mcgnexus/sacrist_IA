export type EventStatus = 'draft' | 'pending_review' | 'approved' | 'published' | 'archived';
export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
export type JobType = 'normalize' | 'generate_copy' | 'render_poster' | 'publish';
export type PersonRole = 'celebrant' | 'priest' | 'deacon' | 'organizer' | 'other';

export interface Venue {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  geo: { lat: number; lng: number } | null;
  created_at: string;
  updated_at: string;
}

export interface Person {
  id: string;
  name: string;
  role: PersonRole;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BrandProfile {
  id: string;
  parish_name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background: string;
  };
  fonts: {
    heading: string;
    body: string;
    accent: string;
  };
  footer_text: string | null;
  image_policy: {
    max_logo_height: number;
    preferred_formats: string[];
    quality: number;
  };
  logos: {
    primary: string | null;
    secondary: string | null;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TemplateZoneStyle {
  font?: string;
  size?: number;
  weight?: number;
  align?: 'left' | 'center' | 'right' | 'justify';
  color?: string;
  lineHeight?: number;
  letterSpacing?: number;
  transform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
}

export interface TemplateZone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: 'text' | 'image';
  fit?: 'contain' | 'cover' | 'fill';
  style?: TemplateZoneStyle;
  minSize?: number;
  maxLines?: number;
}

export interface TemplateCanvas {
  w: number;
  h: number;
  dpi: number;
  bg: string;
}

export interface TemplateLayers {
  canvas: TemplateCanvas;
  zones: TemplateZone[];
}

export interface Template {
  id: string;
  name: string;
  format: string;
  layers_json: TemplateLayers;
  font_family: string;
  color_scheme: Record<string, string>;
  preview_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  category: string | null;
  datetime_start: string;
  datetime_end: string | null;
  timezone: string;
  venue_id: string | null;
  celebrant_ids: string[];
  audience: string | null;
  notes_liturgical: string | null;
  tags: string[];
  status: EventStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CopyVariant {
  tone: 'solemn' | 'neutral' | 'youth';
  headline: string;
  subtitle: string;
  body: string;
  cta: string;
}

export interface PosterCopy {
  headline: string;
  subtitle: string;
  body: string;
  cta: string;
  variants: CopyVariant[];
}

export interface Output {
  id: string;
  event_id: string;
  template_id: string;
  format: string;
  copy_json: PosterCopy;
  file_url_png: string | null;
  file_url_pdf: string | null;
  version: number;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  type: JobType;
  status: JobStatus;
  payload: Record<string, any>;
  result: Record<string, any> | null;
  error: string | null;
  retry_count: number;
  max_retries: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  started_at: string | null;
  completed_at: string | null;
}

// Extended types with relations
export interface EventWithRelations extends Event {
  venue?: Venue;
  celebrants?: Person[];
  outputs?: Output[];
}

export interface OutputWithRelations extends Output {
  event?: Event;
  template?: Template;
}
