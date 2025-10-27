import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import ICAL from 'ical.js';
import { createEventSchema } from '@/lib/validations/event.schema';

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();

    // Get authenticated user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const autoNormalize = formData.get('auto_normalize') === 'true';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const text = await file.text();

    // Parse ICS
    const jcalData = ICAL.parse(text);
    const comp = new ICAL.Component(jcalData);
    const vevents = comp.getAllSubcomponents('vevent');

    const results = {
      imported: 0,
      errors: [] as any[],
    };

    // Import each event
    for (const [index, vevent] of vevents.entries()) {
      try {
        const event = new ICAL.Event(vevent);

        const eventData = createEventSchema.parse({
          title: event.summary,
          category: null,
          datetime_start: event.startDate.toJSDate().toISOString(),
          datetime_end: event.endDate ? event.endDate.toJSDate().toISOString() : null,
          timezone: event.startDate.zone?.tzid || 'Europe/Madrid',
          notes_liturgical: event.description || null,
          tags: [],
          status: 'draft',
        });

        const { error } = await supabase.from('events').insert({
          ...eventData,
          created_by: user.id,
        });

        if (error) {
          results.errors.push({ event: event.summary, error: error.message });
        } else {
          results.imported++;
        }
      } catch (error: any) {
        results.errors.push({ index: index + 1, error: error.message });
      }
    }

    return NextResponse.json({ data: results });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
