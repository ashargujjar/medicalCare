import express from "express";
import { createPatientAccount, login, saveConsultation, getPatientConsultations, getAllConsultations } from "../controllers/patient";
import { verifyLoginInput, verifyPatientInput } from "../middleware/zod";
import { upload } from "../middleware/upload";
import { verifiedToken } from "../middleware/verified";

const router = express.Router();

router.post("/register", verifyPatientInput, createPatientAccount);
router.post("/login", verifyLoginInput, login);
router.post("/save/consultation", verifiedToken, upload.array("reports", 5), saveConsultation);
router.get("/consultations", verifiedToken, getPatientConsultations);
router.get("/all-consultations", verifiedToken, getAllConsultations);
export default router;