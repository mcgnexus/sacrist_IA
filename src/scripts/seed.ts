import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase credentials');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seedDatabase() {
  console.log('Starting database seed...');

  // Seed venues
  console.log('Seeding venues...');
  const { data: venues } = await supabase
    .from('venues')
    .insert([
      {
        name: 'Parroquia San José',
        address: 'Calle Mayor 123',
        city: 'Madrid',
        geo: { lat: 40.4168, lng: -3.7038 },
      },
      {
        name: 'Capilla del Carmen',
        address: 'Plaza del Carmen 5',
        city: 'Madrid',
      },
    ])
    .select();

  console.log(`✓ Created ${venues?.length || 0} venues`);

  // Seed persons
  console.log('Seeding persons...');
  const { data: persons } = await supabase
    .from('persons')
    .insert([
      {
        name: 'P. Juan García',
        role: 'priest',
        notes: 'Párroco titular',
      },
      {
        name: 'P. Luis Martínez',
        role: 'priest',
        notes: 'Vicario parroquial',
      },
      {
        name: 'Diac. Pedro López',
        role: 'deacon',
      },
    ])
    .select();

  console.log(`✓ Created ${persons?.length || 0} persons`);

  // Seed brand profile
  console.log('Seeding brand profile...');
  const { data: brandProfile } = await supabase
    .from('brand_profiles')
    .insert([
      {
        parish_name: 'Parroquia San José',
        colors: {
          primary: '#1E3A8A',
          secondary: '#F59E0B',
          accent: '#DC2626',
          text: '#1F2937',
          background: '#FFFFFF',
        },
        fonts: {
          heading: 'Cormorant',
          body: 'Inter',
          accent: 'Inter',
        },
        footer_text: 'Parroquia San José - Diócesis de Madrid',
        image_policy: {
          max_logo_height: 400,
          preferred_formats: ['png', 'svg'],
          quality: 90,
        },
        logos: {
          primary: null,
          secondary: null,
        },
        is_active: true,
      },
    ])
    .select()
    .single();

  console.log('✓ Created brand profile');

  // Seed templates
  console.log('Seeding templates...');
  const templates = [
    {
      name: 'A4 Vertical Clásico',
      format: 'A4_300dpi',
      layers_json: {
        canvas: { w: 2480, h: 3508, dpi: 300, bg: '#FFFFFF' },
        zones: [
          {
            id: 'logo',
            x: 140,
            y: 140,
            w: 400,
            h: 400,
            type: 'image',
            fit: 'contain',
          },
          {
            id: 'headline',
            x: 200,
            y: 650,
            w: 2080,
            h: 300,
            type: 'text',
            style: {
              font: 'Cormorant',
              size: 140,
              weight: 700,
              align: 'center',
              transform: 'uppercase',
              letterSpacing: 2,
            },
            minSize: 80,
          },
          {
            id: 'subtitle',
            x: 300,
            y: 980,
            w: 1880,
            h: 200,
            type: 'text',
            style: {
              font: 'Inter',
              size: 64,
              weight: 600,
              align: 'center',
            },
            minSize: 40,
          },
          {
            id: 'body',
            x: 340,
            y: 1220,
            w: 1800,
            h: 600,
            type: 'text',
            style: {
              font: 'Inter',
              size: 46,
              lineHeight: 1.3,
            },
            minSize: 32,
            maxLines: 12,
          },
          {
            id: 'datetime',
            x: 340,
            y: 1900,
            w: 1800,
            h: 180,
            type: 'text',
            style: {
              font: 'Inter',
              size: 56,
              weight: 700,
              align: 'center',
            },
          },
          {
            id: 'cta',
            x: 340,
            y: 2150,
            w: 1800,
            h: 120,
            type: 'text',
            style: {
              font: 'Inter',
              size: 48,
              weight: 600,
              align: 'center',
              color: '#DC2626',
            },
          },
          {
            id: 'footer',
            x: 200,
            y: 3200,
            w: 2080,
            h: 180,
            type: 'text',
            style: {
              font: 'Inter',
              size: 36,
              align: 'center',
              color: '#666666',
            },
          },
        ],
      },
      font_family: 'Inter',
      color_scheme: {},
      is_active: true,
    },
    {
      name: 'Instagram Square (1080x1080)',
      format: 'instagram_square',
      layers_json: {
        canvas: { w: 1080, h: 1080, dpi: 72, bg: '#FFFFFF' },
        zones: [
          {
            id: 'logo',
            x: 40,
            y: 40,
            w: 120,
            h: 120,
            type: 'image',
            fit: 'contain',
          },
          {
            id: 'headline',
            x: 60,
            y: 220,
            w: 960,
            h: 200,
            type: 'text',
            style: {
              font: 'Cormorant',
              size: 72,
              weight: 700,
              align: 'center',
              transform: 'uppercase',
            },
            minSize: 48,
          },
          {
            id: 'subtitle',
            x: 80,
            y: 440,
            w: 920,
            h: 80,
            type: 'text',
            style: {
              font: 'Inter',
              size: 32,
              weight: 600,
              align: 'center',
            },
            minSize: 24,
          },
          {
            id: 'datetime',
            x: 80,
            y: 640,
            w: 920,
            h: 120,
            type: 'text',
            style: {
              font: 'Inter',
              size: 28,
              weight: 700,
              align: 'center',
            },
          },
          {
            id: 'cta',
            x: 80,
            y: 820,
            w: 920,
            h: 60,
            type: 'text',
            style: {
              font: 'Inter',
              size: 24,
              weight: 600,
              align: 'center',
              color: '#DC2626',
            },
          },
          {
            id: 'footer',
            x: 80,
            y: 980,
            w: 920,
            h: 60,
            type: 'text',
            style: {
              font: 'Inter',
              size: 18,
              align: 'center',
              color: '#666666',
            },
          },
        ],
      },
      font_family: 'Inter',
      color_scheme: {},
      is_active: true,
    },
    {
      name: 'Instagram Story (1080x1920)',
      format: 'instagram_story',
      layers_json: {
        canvas: { w: 1080, h: 1920, dpi: 72, bg: '#FFFFFF' },
        zones: [
          {
            id: 'logo',
            x: 40,
            y: 80,
            w: 120,
            h: 120,
            type: 'image',
            fit: 'contain',
          },
          {
            id: 'headline',
            x: 60,
            y: 400,
            w: 960,
            h: 300,
            type: 'text',
            style: {
              font: 'Cormorant',
              size: 90,
              weight: 700,
              align: 'center',
              transform: 'uppercase',
            },
            minSize: 60,
          },
          {
            id: 'subtitle',
            x: 80,
            y: 720,
            w: 920,
            h: 120,
            type: 'text',
            style: {
              font: 'Inter',
              size: 40,
              weight: 600,
              align: 'center',
            },
          },
          {
            id: 'body',
            x: 100,
            y: 880,
            w: 880,
            h: 300,
            type: 'text',
            style: {
              font: 'Inter',
              size: 32,
              lineHeight: 1.4,
              align: 'center',
            },
            maxLines: 8,
          },
          {
            id: 'datetime',
            x: 80,
            y: 1280,
            w: 920,
            h: 150,
            type: 'text',
            style: {
              font: 'Inter',
              size: 36,
              weight: 700,
              align: 'center',
            },
          },
          {
            id: 'cta',
            x: 80,
            y: 1500,
            w: 920,
            h: 80,
            type: 'text',
            style: {
              font: 'Inter',
              size: 32,
              weight: 600,
              align: 'center',
              color: '#DC2626',
            },
          },
          {
            id: 'footer',
            x: 80,
            y: 1780,
            w: 920,
            h: 80,
            type: 'text',
            style: {
              font: 'Inter',
              size: 22,
              align: 'center',
              color: '#666666',
            },
          },
        ],
      },
      font_family: 'Inter',
      color_scheme: {},
      is_active: true,
    },
  ];

  const { data: insertedTemplates } = await supabase.from('templates').insert(templates).select();

  console.log(`✓ Created ${insertedTemplates?.length || 0} templates`);

  // Seed sample events
  console.log('Seeding sample events...');
  if (venues && venues.length > 0) {
    const { data: events } = await supabase
      .from('events')
      .insert([
        {
          title: 'Santa Misa Dominical',
          category: 'misa',
          datetime_start: new Date('2025-12-08T12:00:00').toISOString(),
          datetime_end: new Date('2025-12-08T13:00:00').toISOString(),
          timezone: 'Europe/Madrid',
          venue_id: venues[0].id,
          audience: 'todos',
          notes_liturgical: 'Segundo domingo de Adviento. Color litúrgico: Morado',
          tags: ['domingo', 'adviento'],
          status: 'approved',
        },
        {
          title: 'Catequesis de Primera Comunión',
          category: 'catequesis',
          datetime_start: new Date('2025-12-10T17:30:00').toISOString(),
          datetime_end: new Date('2025-12-10T18:30:00').toISOString(),
          timezone: 'Europe/Madrid',
          venue_id: venues[0].id,
          audience: 'ninos',
          status: 'approved',
        },
      ])
      .select();

    console.log(`✓ Created ${events?.length || 0} events`);
  }

  console.log('\n✅ Database seeded successfully!');
}

seedDatabase()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  });
