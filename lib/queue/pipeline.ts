import { Queue } from "bullmq";
import { queueConnection } from "@/lib/queue/redis";
import { QUEUE_NAMES } from "@/shared/queues";
import { isDemoMode } from "@/lib/demo/guards";

// Demo mode never enqueues, and constructing a Queue opens a Redis connection
export const pipelineQueue: Queue = isDemoMode()
  ? (undefined as unknown as Queue)
  : new Queue(QUEUE_NAMES.PIPELINE, {
      connection: queueConnection,
      defaultJobOptions: {
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 500 },
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
      },
    });
