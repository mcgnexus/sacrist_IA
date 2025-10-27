import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import dotenv from 'dotenv';
import { renderPoster, closeBrowser } from '@/lib/render/poster-renderer';
import { generateCopy, normalizeEvent } from '@/lib/llm/client';
import { getServiceSupabase } from '@/lib/supabase/client';

dotenv.config();

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
const WORKER_CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY || '5');

const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

const supabase = getServiceSupabase();

// Normalize worker
const normalizeWorker = new Worker(
  'normalize',
  async (job: Job) => {
    console.log(`Processing normalize job ${job.id}`);

    const { job_id, raw_text, context } = job.data.data;

    try {
      // Update job status
      await supabase
        .from('jobs')
        .update({
          status: 'processing',
          started_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      // Normalize event
      const result = await normalizeEvent({ raw_text, context });

      // Update job with result
      await supabase
        .from('jobs')
        .update({
          status: 'completed',
          result,
          completed_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      console.log(`✓ Completed normalize job ${job.id}`);
      return result;
    } catch (error: any) {
      console.error(`✗ Failed normalize job ${job.id}:`, error);

      await supabase
        .from('jobs')
        .update({
          status: 'failed',
          error: error.message,
          completed_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      throw error;
    }
  },
  {
    connection,
    concurrency: WORKER_CONCURRENCY,
  }
);

// Copy generation worker
const copyWorker = new Worker(
  'copy',
  async (job: Job) => {
    console.log(`Processing copy job ${job.id}`);

    const { job_id, event_id, tone } = job.data.data;

    try {
      await supabase
        .from('jobs')
        .update({
          status: 'processing',
          started_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      // Fetch event with relations
      const { data: event } = await supabase
        .from('events')
        .select('*, venue:venues(name), celebrants:persons!inner(name)')
        .eq('id', event_id)
        .single();

      if (!event) throw new Error('Event not found');

      // Generate copy
      const result = await generateCopy({
        event,
        venue_name: event.venue?.name,
        celebrants: event.celebrants?.map((c: any) => c.name) || [],
        tone,
      });

      await supabase
        .from('jobs')
        .update({
          status: 'completed',
          result,
          completed_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      console.log(`✓ Completed copy job ${job.id}`);
      return result;
    } catch (error: any) {
      console.error(`✗ Failed copy job ${job.id}:`, error);

      await supabase
        .from('jobs')
        .update({
          status: 'failed',
          error: error.message,
          completed_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      throw error;
    }
  },
  {
    connection,
    concurrency: WORKER_CONCURRENCY,
  }
);

// Render worker
const renderWorker = new Worker(
  'render',
  async (job: Job) => {
    console.log(`Processing render job ${job.id}`);

    const { job_id, event_id, template_id, format, copy_json, brand_profile_id } = job.data.data;

    try {
      await supabase
        .from('jobs')
        .update({
          status: 'processing',
          started_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      // Fetch event
      const { data: event } = await supabase
        .from('events')
        .select('*, venue:venues(name)')
        .eq('id', event_id)
        .single();

      if (!event) throw new Error('Event not found');

      // Fetch template
      const { data: template } = await supabase
        .from('templates')
        .select('*')
        .eq('id', template_id)
        .single();

      if (!template) throw new Error('Template not found');

      // Fetch brand profile
      const { data: brand } = await supabase
        .from('brand_profiles')
        .select('*')
        .eq('is_active', true)
        .single();

      if (!brand) throw new Error('Brand profile not found');

      // Render poster
      const rendered = await renderPoster({
        template,
        copy: copy_json,
        brand,
        event_data: {
          datetime_start: event.datetime_start,
          venue_name: event.venue?.name,
        },
        format,
      });

      // Upload to Supabase Storage
      const timestamp = Date.now();
      const pngPath = `posters/${event_id}/${timestamp}.png`;
      const pdfPath = `posters/${event_id}/${timestamp}.pdf`;

      const { data: pngUpload } = await supabase.storage
        .from('posters')
        .upload(pngPath, rendered.png, {
          contentType: 'image/png',
        });

      const { data: pdfUpload } = await supabase.storage
        .from('posters')
        .upload(pdfPath, rendered.pdf, {
          contentType: 'application/pdf',
        });

      // Get public URLs
      const { data: pngUrl } = supabase.storage.from('posters').getPublicUrl(pngPath);
      const { data: pdfUrl } = supabase.storage.from('posters').getPublicUrl(pdfPath);

      // Create output record
      const { data: output } = await supabase
        .from('outputs')
        .insert({
          event_id,
          template_id,
          format,
          copy_json,
          file_url_png: pngUrl.publicUrl,
          file_url_pdf: pdfUrl.publicUrl,
          version: 1,
        })
        .select()
        .single();

      await supabase
        .from('jobs')
        .update({
          status: 'completed',
          result: { output_id: output.id },
          completed_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      console.log(`✓ Completed render job ${job.id}`);
      return { output_id: output.id };
    } catch (error: any) {
      console.error(`✗ Failed render job ${job.id}:`, error);

      await supabase
        .from('jobs')
        .update({
          status: 'failed',
          error: error.message,
          completed_at: new Date().toISOString(),
        })
        .eq('id', job_id);

      throw error;
    }
  },
  {
    connection,
    concurrency: Math.min(WORKER_CONCURRENCY, 3), // Limit concurrent renders
  }
);

// Handle worker events
const workers = [normalizeWorker, copyWorker, renderWorker];

workers.forEach((worker) => {
  worker.on('completed', (job) => {
    console.log(`✓ Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`✗ Job ${job?.id} failed:`, err.message);
  });

  worker.on('error', (err) => {
    console.error('Worker error:', err);
  });
});

console.log(`🚀 Workers started (concurrency: ${WORKER_CONCURRENCY})`);

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing workers...');
  await Promise.all(workers.map((w) => w.close()));
  await connection.quit();
  await closeBrowser();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, closing workers...');
  await Promise.all(workers.map((w) => w.close()));
  await connection.quit();
  await closeBrowser();
  process.exit(0);
});
