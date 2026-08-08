import { Worker } from "bullmq";
import { redisConnection } from "./redis";

export const consultationWorker = new Worker("consultation", async (job) => {
    console.log(`[Worker] Processing job ${job.id} with data:`, job.data);
    await fetch("http://ai:5000/analyze", {
        method: "POST",
        body: JSON.stringify(job.data),
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${job.data.token}`
        }
    })
    console.log(`[Worker] Job ${job.id} processed successfully`);
}, { connection: redisConnection as any });


consultationWorker.on("error", (error) => {
    console.error(`[Worker] Error in job  ${error}:`);
});

consultationWorker.on("failed", (job, error) => {
    console.error(`[Worker] Job ${job?.id} failed with error:`, error);
});

export const ragWorker = new Worker("report-rag", async (job) => {
    console.log(`[Worker] Processing job ${job.id} with data:`, job.data);
    await fetch("http://ai:5000/rag", {
        method: "POST",
        body: JSON.stringify(job.data),
        headers: {
            "Content-Type": "application/json",
        }
    })
    console.log(`[Worker] Job ${job.id} processed successfully`);
}, { connection: redisConnection as any });

ragWorker.on("error", (error) => {
    console.error(`[Worker] Error in job  ${error}:`);
});

ragWorker.on("failed", (job, error) => {
    console.error(`[Worker] Job ${job?.id} failed with error:`, error);
});