-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for additional security functions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create custom types
CREATE TYPE event_status AS ENUM ('draft', 'pending_review', 'approved', 'published', 'archived');
CREATE TYPE job_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'cancelled');
CREATE TYPE job_type AS ENUM ('normalize', 'generate_copy', 'render_poster', 'publish');
CREATE TYPE person_role AS ENUM ('celebrant', 'priest', 'deacon', 'organizer', 'other');

-- Venues table
CREATE TABLE venues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  geo JSONB, -- {lat, lng}
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Persons table
CREATE TABLE persons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role person_role NOT NULL DEFAULT 'other',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Brand profiles table
CREATE TABLE brand_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parish_name TEXT NOT NULL,
  colors JSONB NOT NULL DEFAULT '{"primary":"#1E3A8A","secondary":"#F59E0B","accent":"#DC2626","text":"#1F2937","background":"#FFFFFF"}',
  fonts JSONB NOT NULL DEFAULT '{"heading":"Cormorant","body":"Inter","accent":"Inter"}',
  footer_text TEXT DEFAULT 'Parroquia - Diócesis',
  image_policy JSONB DEFAULT '{"max_logo_height":400,"preferred_formats":["png","svg"],"quality":90}',
  logos JSONB DEFAULT '{"primary":null,"secondary":null}', -- {primary: url, secondary: url}
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Templates table
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  format TEXT NOT NULL, -- 'A4', 'A3', 'instagram_square', 'instagram_story'
  layers_json JSONB NOT NULL,
  font_family TEXT DEFAULT 'Inter',
  color_scheme JSONB DEFAULT '{}',
  preview_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Events table
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category TEXT, -- 'misa', 'bautismo', 'boda', 'catequesis', 'reunion', 'celebracion_especial'
  datetime_start TIMESTAMPTZ NOT NULL,
  datetime_end TIMESTAMPTZ,
  timezone TEXT NOT NULL DEFAULT 'Europe/Madrid',
  venue_id UUID REFERENCES venues(id) ON DELETE SET NULL,
  celebrant_ids UUID[] DEFAULT '{}',
  audience TEXT, -- 'todos', 'jovenes', 'ninos', 'adultos', 'familias'
  notes_liturgical TEXT,
  tags TEXT[] DEFAULT '{}',
  status event_status NOT NULL DEFAULT 'draft',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Outputs table
CREATE TABLE outputs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  template_id UUID NOT NULL REFERENCES templates(id) ON DELETE RESTRICT,
  format TEXT NOT NULL, -- 'A4_300dpi', 'instagram_square', etc.
  copy_json JSONB NOT NULL, -- {headline, subtitle, body, cta, variants}
  file_url_png TEXT,
  file_url_pdf TEXT,
  version INT NOT NULL DEFAULT 1,
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(event_id, template_id, version)
);

-- Jobs table
CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type job_type NOT NULL,
  status job_status NOT NULL DEFAULT 'pending',
  payload JSONB NOT NULL DEFAULT '{}',
  result JSONB,
  error TEXT,
  retry_count INT NOT NULL DEFAULT 0,
  max_retries INT NOT NULL DEFAULT 3,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Create indexes for better performance
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_datetime_start ON events(datetime_start);
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_events_created_by ON events(created_by);
CREATE INDEX idx_outputs_event_id ON outputs(event_id);
CREATE INDEX idx_outputs_template_id ON outputs(template_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_type ON jobs(type);
CREATE INDEX idx_jobs_created_at ON jobs(created_at DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_venues_updated_at BEFORE UPDATE ON venues
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_persons_updated_at BEFORE UPDATE ON persons
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_brand_profiles_updated_at BEFORE UPDATE ON brand_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_outputs_updated_at BEFORE UPDATE ON outputs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE persons ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE outputs ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;

-- RLS Policies (basic authentication-based access)
-- For venues
CREATE POLICY "Public read access for venues" ON venues
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert venues" ON venues
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update venues" ON venues
  FOR UPDATE USING (auth.role() = 'authenticated');

-- For persons
CREATE POLICY "Public read access for persons" ON persons
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can manage persons" ON persons
  FOR ALL USING (auth.role() = 'authenticated');

-- For brand_profiles
CREATE POLICY "Public read access for active brand profiles" ON brand_profiles
  FOR SELECT USING (is_active = true);

CREATE POLICY "Authenticated users can manage brand profiles" ON brand_profiles
  FOR ALL USING (auth.role() = 'authenticated');

-- For templates
CREATE POLICY "Public read access for active templates" ON templates
  FOR SELECT USING (is_active = true);

CREATE POLICY "Authenticated users can manage templates" ON templates
  FOR ALL USING (auth.role() = 'authenticated');

-- For events
CREATE POLICY "Users can read all events" ON events
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert their own events" ON events
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own events" ON events
  FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own events" ON events
  FOR DELETE USING (auth.uid() = created_by);

-- For outputs
CREATE POLICY "Users can read outputs of events they can see" ON outputs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = outputs.event_id
      AND (e.created_by = auth.uid() OR e.status = 'published')
    )
  );

CREATE POLICY "Authenticated users can create outputs" ON outputs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- For jobs
CREATE POLICY "Users can read their own jobs" ON jobs
  FOR SELECT USING (auth.uid() = created_by);

CREATE POLICY "Users can insert jobs" ON jobs
  FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Storage bucket for logos and posters
INSERT INTO storage.buckets (id, name, public)
VALUES ('posters', 'posters', true), ('logos', 'logos', true)
ON CONFLICT DO NOTHING;

-- Storage policies
CREATE POLICY "Public read access for posters" ON storage.objects
  FOR SELECT USING (bucket_id = 'posters');

CREATE POLICY "Authenticated users can upload posters" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'posters' AND auth.role() = 'authenticated');

CREATE POLICY "Public read access for logos" ON storage.objects
  FOR SELECT USING (bucket_id = 'logos');

CREATE POLICY "Authenticated users can upload logos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'logos' AND auth.role() = 'authenticated');
