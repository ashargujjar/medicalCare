import { NextFunction, Request, response, Response } from "express";
import PatientConsultation from "../models/consultation";
import { AuthenticatedRequest } from "../middleware/verified";
import { PreCheckReport, Prescription } from "../schemas/schema";
import { addReportRagJob } from "../utils/que";
import { deleteReportRAG } from "../services/rag";

export const book_consultation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const { doctorId, ConsultationId, day, time, date } = req.body;
  const userId = req.user?.id;
  if (!userId) {
    return res.status(400).json({ success: false, message: "User not found" });
  }
  const consultation = new PatientConsultation({
    userId,
    doctorId,
    ConsultationId,
    day,
    time,
    date,
  });
  const created = await consultation.book_consultation();
  res.status(201).json({
    success: true,
    message: "Consultation booked successfully",
    user: created,
  });
};
export const getConsultation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const { ConsultationId } = req.body;
  const consultation =
    await PatientConsultation.getConsultation(ConsultationId);
  if (!consultation) {
    return res
      .status(400)
      .json({ success: false, message: "Consultation not found" });
  }
  res.status(200).json({ success: true, consultation });
};
export const getAllConsultations = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const consultation = await PatientConsultation.getAllConsultations();
  res.status(200).json({ success: true, consultation });
};
export const getBookedSlots = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const doctorId = Number(req.params.doctorId);
  console.log(doctorId);
  const slots = await PatientConsultation.getBookedSlots(doctorId);
  res.status(200).json({ success: true, slots });
};

export const saveReport = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const ConsultationId = req.body.ConsultationId || req.query.ConsultationId;
  const report = req.body.report;
  if (!ConsultationId || !report) {
    return res.status(400).json({
      success: false,
      message: "ConsultationId and report are required",
    });
  }
  const saveReport = await PreCheckReport.create({
    consultationId: String(ConsultationId),
    report,
  });
  await addReportRagJob(String(saveReport._id), report as string);
  return res.status(201).json({
    success: true,
    message: "Report saved successfully",
    user: saveReport,
  });
};

export const getReport = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const ConsultationId =
    (req.query.ConsultationId as string) || req.body.ConsultationId;
  if (!ConsultationId) {
    return res
      .status(400)
      .json({ success: false, message: "ConsultationId is required" });
  }
  const report = await PreCheckReport.findOne({
    consultationId: String(ConsultationId),
  });
  res.status(200).json({ success: true, report });
};

// Prescription & Clinical Notes CRUD Controllers

export const savePrescription = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const doctorId = req.user?.id || req.body.doctorId;
  const consultationId = req.body.consultationId || req.body.ConsultationId;
  const { consultationNotes, diagnosis, testRequired, prescription } = req.body;

  if (!consultationId) {
    return res
      .status(400)
      .json({ success: false, message: "consultationId is required" });
  }

  try {
    const savedPrescription = await Prescription.findOneAndUpdate(
      { consultationId: String(consultationId) },
      {
        consultationId: String(consultationId),
        doctorId: Number(doctorId) || 0,
        consultationNotes: consultationNotes || "",
        diagnosis: diagnosis || "",
        testRequired: Array.isArray(testRequired)
          ? testRequired
          : typeof testRequired === "string" && testRequired.trim()
            ? testRequired.split(",").map((t) => t.trim())
            : [],
        prescription: Array.isArray(prescription) ? prescription : [],
      },
      { new: true, upsert: true },
    );

    // Delete PreCheckReport in MongoDB database and Chroma DB RAG vectors after prescription upload
    try {
      const existingReport = await PreCheckReport.findOne({
        consultationId: String(consultationId),
      });
      const reportId = existingReport ? String(existingReport._id) : undefined;

      await PreCheckReport.deleteOne({
        consultationId: String(consultationId),
      });
      await deleteReportRAG(String(consultationId), reportId);
      console.log(
        `[RAG Cleanup] Successfully deleted PreCheckReport & Chroma vectors for consultationId: ${consultationId}`,
      );
    } catch (delErr) {
      console.error(
        "[RAG Cleanup Error] Failed to delete RAG report after prescription upload:",
        delErr,
      );
    }

    res.status(200).json({
      success: true,
      message: "Prescription and clinical notes saved successfully",
      prescription: savedPrescription,
    });
  } catch (error) {
    console.error("Error saving prescription:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save prescription and notes",
    });
  }
};

export const getPrescription = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const consultationId =
    (req.query.consultationId as string) ||
    (req.query.ConsultationId as string) ||
    req.body.consultationId ||
    req.body.ConsultationId;
  if (!consultationId) {
    return res
      .status(400)
      .json({ success: false, message: "consultationId is required" });
  }

  try {
    const prescriptionData = await Prescription.findOne({
      consultationId: String(consultationId),
    });

    res.status(200).json({
      success: true,
      prescription: prescriptionData,
    });
  } catch (error) {
    console.error("Error fetching prescription:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch prescription" });
  }
};

export const deletePrescription = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const consultationId =
    (req.query.consultationId as string) ||
    (req.query.ConsultationId as string) ||
    req.body.consultationId ||
    req.body.ConsultationId;
  if (!consultationId) {
    return res
      .status(400)
      .json({ success: false, message: "consultationId is required" });
  }

  try {
    await Prescription.findOneAndDelete({
      consultationId: String(consultationId),
    });

    res.status(200).json({
      success: true,
      message: "Prescription deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting prescription:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to delete prescription" });
  }
};

export const getUserConsultationHistory = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const patientId = req.user?.id;
  const consultation =
    await PatientConsultation.getPatientConsultations(patientId);
  if (consultation) {
    return res.status(200).json({ response: "success", data: consultation });
  } else {
    return res
      .status(200)
      .json({
        response: "success",
        data: "user does not have previous records",
      });
  }
};

export const getActiveConsultationCount = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const patientId = req.user?.id;
  const count = await PatientConsultation.activeConsultationCount(patientId);
  return res.status(200).json({ response: "success", data: count });
};

export const getUpcomingVisits = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const patientId = req.user?.id;
  const visits = await PatientConsultation.getUpcomingVisits(patientId);
  return res.status(200).json({ response: "success", data: visits });
};
