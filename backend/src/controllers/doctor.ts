import { NextFunction, Request, Response } from "express";
import Doctor from "../models/doctor";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"
export const createDoctorAccount = async (req: Request, res: Response, next: NextFunction) => {
    const { name, phone, email, cnic, gender, qualification, specialization, experience, licenseNo, hospital, password } = req.body;

    const existingDoctor = await Doctor.getDoctor(email);
    if (existingDoctor) {
        return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 3);
    const doctor = new Doctor({
        name,
        phone,
        email,
        cnic,
        gender,
        qualification,
        specialization,
        experience,
        licenseNo,
        hospital,
        password: passwordHash
    });

    const created = await doctor.createDoctor();
    res.status(201).json({ success: true, message: "Doctor account created successfully", user: created });
}

import { AuthenticatedRequest } from "../middleware/verified";
import { queryReportRAG } from "../services/rag";
import { PreCheckReport } from "../schemas/schema";

export const login = async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;
    const doctor = await Doctor.getDoctor(email);
    if (!doctor) {
        return res.status(400).json({ success: false, message: "Doctor not found" });
    }
    const isPasswordValid = await bcrypt.compare(password, doctor.password);
    if (!isPasswordValid) {
        return res.status(400).json({ success: false, message: "Invalid password" });
    }
    const token = jwt.sign({ id: doctor.id }, process.env.JWT_SECRET!, { expiresIn: "1h" });
    res.status(200).json({ success: true, message: "Login successful", token });
}

export const getDoctorQualifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const doctorId = req.user?.id;
    if (!doctorId) {
        return res.status(400).json({ success: false, message: "Doctor not found" });
    }
    try {
        const qualifications = await Doctor.getQualifications(doctorId);
        res.status(200).json({ success: true, qualifications });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Failed to fetch qualifications" });
    }
}

export const updateDoctorQualifications = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const doctorId = req.user?.id;
    const { qualifications } = req.body;
    if (!doctorId) {
        return res.status(400).json({ success: false, message: "Doctor not found" });
    }
    if (!Array.isArray(qualifications)) {
        return res.status(400).json({ success: false, message: "Qualifications must be an array of strings" });
    }
    try {
        await Doctor.updateQualifications(doctorId, qualifications);
        res.status(200).json({ success: true, message: "Qualifications updated successfully", qualifications });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Failed to update qualifications" });
    }
}

export const getDoctorTimings = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const doctorId = req.user?.id;
    if (!doctorId) {
        return res.status(400).json({ success: false, message: "Doctor not found" });
    }
    try {
        const timings = await Doctor.getTimings(doctorId);
        res.status(200).json({
            success: true,
            timings: timings || {
                days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                startTime: '09:00',
                endTime: '17:00'
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Failed to fetch timings" });
    }
}

export const getDoctorSlots = async (req: Request, res: Response, next: NextFunction) => {
    const doctorId = Number(req.params.doctorId);
    if (!doctorId) {
        return res.status(400).json({ success: false, message: "Doctor not found" });
    }
    try {
        const slots = await Doctor.getTimings(doctorId);
        res.status(200).json({
            success: true,
            slots: slots || {
                days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                startTime: '09:00',
                endTime: '17:00'
            }
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Failed to fetch slots" });
    }
}

export const updateDoctorTimings = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const doctorId = req.user?.id;
    const { days, startTime, endTime } = req.body;
    if (!doctorId) {
        return res.status(400).json({ success: false, message: "Doctor not found" });
    }
    if (!Array.isArray(days) || !startTime || !endTime) {
        return res.status(400).json({ success: false, message: "Invalid parameters. days, startTime, and endTime are required" });
    }
    try {
        const timings = await Doctor.updateTimings(doctorId, days, startTime, endTime);
        res.status(200).json({ success: true, message: "Timings updated successfully", timings });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Failed to update timings" });
    }
}

export const getAllDoctorsSpecializations = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const specializations = await Doctor.getAllDoctorspecializaions();
        res.status(200).json({ success: true, specializations });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Failed to fetch specializations" });
    }
}
export const chatWithAi = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { question, reportId, consultationId } = req.body;
    if (!question) {
        return res.status(400).json({ success: false, message: "Question is required" });
    }
    try {
        let targetReportId = reportId;
        if (consultationId) {
            const reportObj = await PreCheckReport.findOne({ consultationId: String(consultationId) });
            if (reportObj) {
                targetReportId = String(reportObj._id);
            } else if (!targetReportId) {
                targetReportId = String(consultationId);
            }
        }
        const answer = await queryReportRAG(targetReportId || "", question);
        res.status(200).json({ success: true, answer });
    } catch (error) {
        console.log(error);
        res.status(500).json({ success: false, message: "Failed to fetch answer" });
    }
}