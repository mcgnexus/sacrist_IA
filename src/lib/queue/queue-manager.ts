import { Queue, Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import type { JobType } from '@/types/database.types';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const connection = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
});

export interface JobPayload {
  type: JobType;
  data: any;
  userId?: string;
}

// Define queues
export const queues = {
  normalize: new Queue('normalize', { connection }),
  copy: new Queue('copy', { connection }),
  render: new Queue('render', { connection }),
  publish: new Queue('publish', { connection }),
};

/**
 * Adds a job to the appropriate queue
 */
export async function addJob(payload: JobPayload) {
  const queueName = payload.type === 'generate_copy' ? 'copy' : payload.type.replace('_', '');
  const queue = queues[queueName as keyof typeof queues];

  if (!queue) {
    throw new Error(`Unknown job type: ${payload.type}`);
  }

  const job = await queue.add(payload.type, payload, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      count: 100,
      age: 24 * 3600, // 24 hours
    },
    removeOnFail: {
      count: 500,
    },
  });

  return job.id;
}

/**
 * Gets job status
 */
export async function getJobStatus(jobId: string, queueName: keyof typeof queues) {
  const queue = queues[queueName];
  const job = await queue.getJob(jobId);

  if (!job) {
    return null;
  }

  const state = await job.getState();
  const progress = job.progress;
  const returnValue = job.returnvalue;
  const failedReason = job.failedReason;

  return {
    id: job.id,
    state,
    progress,
    data: job.data,
    result: returnValue,
    error: failedReason,
    processedOn: job.processedOn,
    finishedOn: job.finishedOn,
  };
}

/**
 * Retries a failed job
 */
export async function retryJob(jobId: string, queueName: keyof typeof queues) {
  const queue = queues[queueName];
  const job = await queue.getJob(jobId);

  if (!job) {
    throw new Error('Job not found');
  }

  await job.retry();
  return true;
}

/**
 * Cancels a job
 */
export async function cancelJob(jobId: string, queueName: keyof typeof queues) {
  const queue = queues[queueName];
  const job = await queue.getJob(jobId);

  if (!job) {
    throw new Error('Job not found');
  }

  await job.remove();
  return true;
}

/**
 * Gets queue metrics
 */
export async function getQueueMetrics(queueName: keyof typeof queues) {
  const queue = queues[queueName];

  const [waiting, active, completed, failed, delayed] = await Promise.all([
    queue.getWaitingCount(),
    queue.getActiveCount(),
    queue.getCompletedCount(),
    queue.getFailedCount(),
    queue.getDelayedCount(),
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
    delayed,
  };
}

/**
 * Cleanup function
 */
export async function closeQueues() {
  await Promise.all(Object.values(queues).map((queue) => queue.close()));
  await connection.quit();
}
