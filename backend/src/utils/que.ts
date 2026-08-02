import { Queue } from "bullmq";
import { redisConnection } from "./redis";
import { IConsultation } from "../schemas/schema";
export const consultationQueue = new Queue("consultation", {
    connection: redisConnection as any,
});
export const addConsultationJob = async (data: IConsultation) => {
    const job = await consultationQueue.add("addConsultation", data, {
        attempts: 1,
        removeOnComplete: true, // Remove the job from the queue after completion
        removeOnFail: false, // Keep the job in the queue after failure for debugging (optional)

    });
    console.log(`[Producer] Job ${job.id} added to emailQueue`);
    return job;
}            