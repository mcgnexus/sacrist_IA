import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generatePosterSchema } from '@/lib/validations/poster.schema';
import { addJob } from '@/lib/queue/queue-manager';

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

    const body = await request.json();
    const validatedData = generatePosterSchema.parse(body);

    // Verify event exists
    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('id', validatedData.event_id)
      .single();

    if (eventError || !event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Verify template exists
    const { data: template, error: templateError } = await supabase
      .from('templates')
      .select('*')
      .eq('id', validatedData.template_id)
      .single();

    if (templateError || !template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 });
    }

    // Create job record
    const { data: job, error: jobError } = await supabase
      .from('jobs')
      .insert({
        type: 'render_poster',
        status: 'pending',
        payload: validatedData,
        created_by: user.id,
      })
      .select()
      .single();

    if (jobError) {
      return NextResponse.json({ error: jobError.message }, { status: 400 });
    }

    // Add to queue
    const queueJobId = await addJob({
      type: 'render_poster',
      data: {
        job_id: job.id,
        ...validatedData,
      },
      userId: user.id,
    });

    return NextResponse.json({
      data: {
        job_id: job.id,
        queue_job_id: queueJobId,
        status: 'pending',
      },
    });
  } catch (error: any) {
    console.error('Poster generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate poster' },
      { status: 400 }
    );
  }
}
