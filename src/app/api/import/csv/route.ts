import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import Papa from 'papaparse';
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

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const text = await file.text();

    // Parse CSV
    const parsed = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
    });

    if (parsed.errors.length > 0) {
      return NextResponse.json(
        { error: 'CSV parsing error', details: parsed.errors },
        { status: 400 }
      );
    }

    const results = {
      imported: 0,
      errors: [] as any[],
    };

    // Import each row
    for (const [index, row] of parsed.data.entries()) {
      try {
        const eventData = createEventSchema.parse({
          title: (row as any).title || (row as any).Title,
          category: (row as any).category || (row as any).Category || null,
          datetime_start: (row as any).datetime_start || (row as any).Date,
          datetime_end: (row as any).datetime_end || null,
          timezone: 'Europe/Madrid',
          audience: (row as any).audience || null,
          notes_liturgical: (row as any).notes || null,
          tags: [],
          status: 'draft',
        });

        const { error } = await supabase.from('events').insert({
          ...eventData,
          created_by: user.id,
        });

        if (error) {
          results.errors.push({ row: index + 1, error: error.message });
        } else {
          results.imported++;
        }
      } catch (error: any) {
        results.errors.push({ row: index + 1, error: error.message });
      }
    }

    return NextResponse.json({ data: results });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
