import { NextFunction, Request, Response } from "express";
import Patient from "../models/patient";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken";
import { AuthenticatedRequest } from "../middleware/verified";
import uploadPdf from "../utils/uploadPdf";
import { addConsultationJob as consultationjOB } from "../utils/que";
export const createPatientAccount = async (req: Request, res: Response, next: NextFunction) => {
    const { name, phone, email, cnic, gender, age, address, password } = req.body;
    const existingUser = await Patient.getPatient(email);
    if (existingUser) {
        return res.status(400).json({ success: false, message: "Email already registered" });
    }
    const passwordHash = await bcrypt.hash(password, 3);
    const patient = new Patient({ name, phone, email, cnic, gender, address, password: passwordHash });
    const created = await patient.createPatient();
    res.status(201).json({ success: true, message: "Account created successfully", user: created });
}
export const login = async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;
    const user = await Patient.getPatient(email);
    if (!user) {
        return res.status(400).json({ success: false, message: "User not found" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        return res.status(400).json({ success: false, message: "Invalid password" });
    }
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: "1h" });
    res.status(200).json({ success: true, message: "Login successful", token });
}
export const saveConsultation = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { age, bloodGroup, height, weight, emergencyContact, chiefComplaint, description, duration, painLevel, fever, difficultyBreathing, additionalSymptoms, preExistingConditions, allergies, currentMedications, additionalNotes } = req.body;
    const files = req.files as any[];
    const userId = req.user?.id;
    if (!userId) {
        return res.status(400).json({ success: false, message: "User not found" });
    }

    let parsedPreExistingConditions = preExistingConditions;
    if (typeof preExistingConditions === "string") {
        try { parsedPreExistingConditions = JSON.parse(preExistingConditions); } catch (e) { }
    }
    let parsedAllergies = allergies;
    if (typeof allergies === "string") {
        try { parsedAllergies = JSON.parse(allergies); } catch (e) { }
    }
    let parsedCurrentMedications = currentMedications;
    if (typeof currentMedications === "string") {
        try { parsedCurrentMedications = JSON.parse(currentMedications); } catch (e) { }
    }

    try {
        const reports = await Promise.all(
            files.map(async (file: any) => {
                const uploadResult: any = await uploadPdf(file);
                return {
                    fileName: file.originalname,
                    fileUrl: uploadResult.secure_url,
                    uploadedAt: new Date()
                };
            })
        );
        const save = await Patient.SaveConsultation({
            userId: userId,
            age: Number(age) || 0,
            bloodGroup: bloodGroup,
            height: height,
            weight: weight,
            emergencyContact: emergencyContact,
            chiefComplaint: chiefComplaint,
            description: description,
            duration: duration,
            painLevel: Number(painLevel) || 1,
            fever: fever,
            difficultyBreathing: difficultyBreathing,
            additionalSymptoms: additionalSymptoms,
            preExistingConditions: parsedPreExistingConditions,
            allergies: parsedAllergies,
            currentMedications: parsedCurrentMedications,
            uploadedReports: reports,
            additionalNotes: additionalNotes
        });
        if (!save) {
            return res.status(500).json({ success: false, message: "Failed to save consultation" });
        }
        const token = req.headers.authorization?.split(" ")[1]
        consultationjOB(save, token!);
        return res.status(201).json({ success: true, message: "Consultation saved successfully", user: save });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Failed to save consultation" });
    }
}

export const getPatientConsultations = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(400).json({ success: false, message: "User not found" });
    }
    try {
        const consultations = await Patient.GetConsultation(userId);
        return res.status(200).json({ success: true, consultations });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Failed to fetch consultations" });
    }
}

export const getAllConsultations = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
        const consultations = await Patient.AllConsultations();
        return res.status(200).json({ success: true, consultations });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Failed to fetch consultations" });
    }
}