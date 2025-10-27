import { NextRequest, NextResponse } from 'next/server';
import { normalizationSchema } from '@/lib/validations/poster.schema';
import { normalizeEvent } from '@/lib/llm/client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = normalizationSchema.parse(body);

    const result = await normalizeEvent({
      raw_text: validatedData.raw_text,
      context: validatedData.context,
    });

    return NextResponse.json({ data: result });
  } catch (error: any) {
    console.error('Normalization error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to normalize event' },
      { status: 400 }
    );
  }
}
