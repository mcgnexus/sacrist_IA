import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateCopySchema } from '@/lib/validations/poster.schema';
import { generateCopy } from '@/lib/llm/client';

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const body = await request.json();
    const validatedData = generateCopySchema.parse(body);

    // Fetch event with relations
    const { data: event, error } = await supabase
      .from('events')
      .select(
        `
        *,
        venue:venues(name),
        celebrants:persons!inner(name)
      `
      )
      .eq('id', validatedData.event_id)
      .single();

    if (error || !event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const result = await generateCopy({
      event,
      venue_name: event.venue?.name,
      celebrants: event.celebrants?.map((c: any) => c.name) || [],
      tone: validatedData.tone,
      max_headline_length: validatedData.max_headline_length,
      max_body_length: validatedData.max_body_length,
    });

    return NextResponse.json({ data: result });
  } catch (error: any) {
    console.error('Copy generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate copy' },
      { status: 400 }
    );
  }
}
