import { Router } from "express";
import {
  book_consultation,
  getAllConsultations,
  getBookedSlots,
  getConsultation,
  getReport,
  saveReport,
  savePrescription,
  getPrescription,
  deletePrescription,
  getUserConsultationHistory,
  getActiveConsultationCount,
  getUpcomingVisits,
} from "../controllers/consultation";
import { verifiedToken } from "../middleware/verified";
const router = Router();

router.post("/book", verifiedToken, book_consultation);
router.get("/get", verifiedToken, getConsultation);
router.get("/getAll", verifiedToken, getAllConsultations);
router.get("/bookedSlots/:doctorId", verifiedToken, getBookedSlots);
router.post("/saveReport", verifiedToken, saveReport);
router.get("/getReport", verifiedToken, getReport);
router.get("/history/consultation", verifiedToken, getUserConsultationHistory);
router.get("/active-count", verifiedToken, getActiveConsultationCount);
router.get("/upcoming", verifiedToken, getUpcomingVisits);

// Prescription & Clinical Notes CRUD Routes
router.post("/prescription", verifiedToken, savePrescription);
router.get("/prescription", verifiedToken, getPrescription);
router.delete("/prescription", verifiedToken, deletePrescription);

export default router;
