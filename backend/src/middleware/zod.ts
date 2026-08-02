import { z } from "zod";
import type { Request, Response, NextFunction } from "express";
const patientSchema = z.object({
    name: z.string().min(3).max(100),
    phone: z.string().min(10).max(20),
    email: z.string().email(),
    cnic: z.string().min(13).max(20),
    gender: z.string(),
    age: z.number().min(1).max(120).optional(),
    address: z.string().min(3).max(200),
    password: z.string().min(6).max(100),
})
const doctorSchema = z.object({
    name: z.string().min(3).max(100),
    phone: z.string().min(10).max(20),
    email: z.string().email(),
    cnic: z.string().min(13).max(20),
    gender: z.string(),
    qualification: z.string().min(2).max(100),
    specialization: z.string().min(2).max(100),
    experience: z.string().min(1).max(100),
    licenseNo: z.string().min(3).max(100),
    hospital: z.string().min(3).max(200),
    password: z.string().min(6).max(100),
})
const appointmentSchema = z.object({
    patientId: z.string().min(3).max(20),
    doctorId: z.string().min(3).max(20),
    appointmentDate: z.string().min(3).max(20),
    appointmentTime: z.string().min(3).max(20),
    reason: z.string().min(3).max(20),
})
const prescriptionSchema = z.object({
    patientId: z.string().min(3).max(20),
    doctorId: z.string().min(3).max(20),
    appointmentDate: z.string().min(3).max(20),
    appointmentTime: z.string().min(3).max(20),
    reason: z.string().min(3).max(20),
})
const reportSchema = z.object({
    patientId: z.string().min(3).max(20),
    doctorId: z.string().min(3).max(20),
    appointmentDate: z.string().min(3).max(20),
    appointmentTime: z.string().min(3).max(20),
    reason: z.string().min(3).max(20),
})
const consultationSchema = z.object({
    userId: z.number().int().positive(),
    age: z.number().min(1).max(100),
    bloodGroup: z.string().min(3).max(20).optional().or(z.literal("")),
    height: z.string().min(3).max(10),
    weight: z.string().min(3).max(10),
    emergencyContact: z.string().min(11).max(11),
    chiefComplaint: z.string().min(3).max(20),
    description: z.string().min(3).max(20),
    duration: z.string().min(3).max(20),
    painLevel: z.number().min(1).max(10),
    fever: z.string().min(3).max(20),
    difficultyBreathing: z.string().min(3).max(20),
    additionalSymptoms: z.string().min(3).max(20).optional().or(z.literal("")),
    preExistingConditions: z.object({
        diabetes: z.boolean(),
        hypertension: z.boolean(),
        asthma: z.boolean(),
        heartDisease: z.boolean(),
        surgeries: z.string().min(3).max(20).optional().or(z.literal("")),
        otherConditions: z.string().min(3).max(20).optional().or(z.literal("")),
    }),
    allergies: z.object({
        medicine: z.string().min(3).max(20).optional().or(z.literal("")),
        food: z.string().min(3).max(20).optional().or(z.literal("")),
        environmental: z.string().min(3).max(20).optional().or(z.literal("")),
    }).optional(),
    currentMedications: z.array(z.object({
        name: z.string().min(3).max(20),
        dosage: z.string().min(3).max(20),
        frequency: z.string().min(3).max(20),
    })).optional(),
    uploadedReports: z.array(z.object({
        fileName: z.string().min(3).max(200),
        fileSize: z.string().min(3).max(50),
        fileUrl: z.string().min(3).max(1000),
    })).optional(),
    additionalNotes: z.string().min(3).max(20).optional().or(z.literal("")),
})

export const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6).max(100),
})

export function verifyConsultationInput(req: Request, res: Response, next: NextFunction) {
    const { userId, age, bloodGroup, height, weight, emergencyContact, chiefComplaint, description, duration, painLevel, fever, difficultyBreathing, additionalSymptoms, preExistingConditions, allergies, currentMedications, uploadedReports, additionalNotes } = req.body;
    const data = { userId, age, bloodGroup, height, weight, emergencyContact, chiefComplaint, description, duration, painLevel, fever, difficultyBreathing, additionalSymptoms, preExistingConditions, allergies, currentMedications, uploadedReports, additionalNotes };
    const result = consultationSchema.safeParse(data);
    if (!result.success) {
        throw new Error("Invalid input");
    }
    next();
}

export function verifyPatientInput(req: Request, res: Response, next: NextFunction) {
    const { name, phone, email, cnic, gender, age, address, password } = req.body;
    const data = { name, phone, email, cnic, gender, age, address, password };
    const result = patientSchema.safeParse(data);
    if (!result.success) {
        throw new Error("Invalid input");
    }
    next();
}

export function verifyDoctorInput(req: Request, res: Response, next: NextFunction) {
    const { name, phone, email, cnic, gender, qualification, specialization, experience, licenseNo, hospital, password } = req.body;
    const data = { name, phone, email, cnic, gender, qualification, specialization, experience, licenseNo, hospital, password };
    const result = doctorSchema.safeParse(data);
    if (!result.success) {
        throw new Error("Invalid input");
    }
    next();
}
export function verifyLoginInput(req: Request, res: Response, next: NextFunction) {
    const { email, password } = req.body;
    const data = { email, password };
    const result = loginSchema.safeParse(data);
    if (!result.success) {
        throw new Error("Invalid input");
    }
    next();
}

