import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createEventSchema, eventQuerySchema } from '@/lib/validations/event.schema';

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    const searchParams = request.nextUrl.searchParams;

    // Validate query parameters
    const query = eventQuerySchema.parse({
      status: searchParams.get('status') || undefined,
      category: searchParams.get('category') || undefined,
      from: searchParams.get('from') || undefined,
      to: searchParams.get('to') || undefined,
      limit: searchParams.get('limit') || undefined,
      offset: searchParams.get('offset') || undefined,
    });

    // Build query
    let dbQuery = supabase
      .from('events')
      .select(
        `
        *,
        venue:venues(*),
        outputs(*)
      `
      )
      .order('datetime_start', { ascending: true })
      .range(query.offset, query.offset + query.limit - 1);

    if (query.status) {
      dbQuery = dbQuery.eq('status', query.status);
    }

    if (query.category) {
      dbQuery = dbQuery.eq('category', query.category);
    }

    if (query.from) {
      dbQuery = dbQuery.gte('datetime_start', query.from);
    }

    if (query.to) {
      dbQuery = dbQuery.lte('datetime_start', query.to);
    }

    const { data, error, count } = await dbQuery;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      data,
      count,
      limit: query.limit,
      offset: query.offset,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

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
    const validatedData = createEventSchema.parse(body);

    const { data, error } = await supabase
      .from('events')
      .insert({
        ...validatedData,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
