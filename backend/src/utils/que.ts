import { Queue } from "bullmq";
import { redisConnection } from "./redis";
import { IConsultation } from "../schemas/schema";
export const consultationQueue = new Queue("consultation", {
  connection: redisConnection as any,
});
export const reportQue = new Queue("report-rag", {
  connection: redisConnection as any,
})
export const addReportRagJob = async (consultationId: string, reportText: string) => {
  return await reportQue.add("processReportRag", { consultationId, reportText });
};

export const addConsultationJob = async (data: IConsultation, token: string) => {
  const plainData = typeof (data as any).toObject === "function" ? (data as any).toObject() : data;
  const job = await consultationQueue.add("addConsultation", { ...plainData, token: token }, {
    attempts: 1,
    removeOnComplete: true, // Remove the job from the queue after completion
    removeOnFail: false, // Keep the job in the queue after failure for debugging (optional)
  });
  console.log(`[Producer] Job ${job.id} added to emailQueue`);
  return job;
};
