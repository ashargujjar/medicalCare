import express from "express";
import { createDoctorAccount, login, getDoctorQualifications, updateDoctorQualifications, getDoctorTimings, updateDoctorTimings } from "../controllers/doctor";
import { verifyDoctorInput, verifyLoginInput } from "../middleware/zod";
import { verifiedToken } from "../middleware/verified";
const router = express.Router();

router.post("/register", verifyDoctorInput, createDoctorAccount);
router.post("/login", verifyLoginInput, login);
router.get("/qualifications", verifiedToken, getDoctorQualifications);
router.put("/qualifications", verifiedToken, updateDoctorQualifications);
router.get("/timings", verifiedToken, getDoctorTimings);
router.put("/timings", verifiedToken, updateDoctorTimings);

export default router;
