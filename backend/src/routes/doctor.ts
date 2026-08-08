import express from "express";
import { createDoctorAccount, login, updateDoctorQualifications, getDoctorTimings, updateDoctorTimings, getAllDoctorsSpecializations, getDoctorQualifications, getDoctorSlots, chatWithAi } from "../controllers/doctor";
import { verifyDoctorInput, verifyLoginInput } from "../middleware/zod";
import { verifiedToken } from "../middleware/verified";
const router = express.Router();

router.post("/register", verifyDoctorInput, createDoctorAccount);
router.post("/login", verifyLoginInput, login);
router.put("/qualifications", verifiedToken, updateDoctorQualifications);
router.get("/qualifications", verifiedToken, getDoctorQualifications);
router.get("/specializations", verifiedToken, getAllDoctorsSpecializations);
router.get("/timings", verifiedToken, getDoctorTimings);
router.get("/slots/:doctorId", verifiedToken, getDoctorSlots);
router.put("/timings", verifiedToken, updateDoctorTimings);
router.post("/chatWithAi", verifiedToken, chatWithAi);

export default router;
