import mongoose from "mongoose";
import { prisma } from "../db/db";
import { Consultation } from "../schemas/schema";
import { IConsultation } from "../schemas/schema";
type patienData = {
    name: string;
    phone: string;
    email: string;
    cnic: string;
    address: string;
    password: string;
    gender: string;
}
export default class Patient implements patienData {
    name: string;
    phone: string;
    email: string;
    cnic: string;
    address: string;
    password: string;
    gender: string;
    constructor(data: patienData) {
        this.name = data.name;
        this.phone = data.phone;
        this.email = data.email;
        this.cnic = data.cnic;
        this.address = data.address;
        this.password = data.password;
        this.gender = data.gender;
    }
    async createPatient() {
        return await prisma.patient.create({
            data: {
                name: this.name,
                phone: this.phone,
                email: this.email,
                cnic: this.cnic,
                address: this.address,
                password: this.password,
                gender: this.gender,
            }
        })
    }

    static async getPatient(email: string) {
        const patient = await prisma.patient.findUnique({
            where: {
                email: email,
            },
        });
        return patient;
    }
    static async SaveConsultation(consultation: IConsultation) {
        const saved = await Consultation.create(consultation);
        return saved;
    }
    static async GetConsultation(userId: number) {
        const consultation = await Consultation.find({ userId: userId }).sort({ createdAt: -1 }).limit(1);
        return consultation;
    }
    static async GetConsultationWithPagination(userId: number, page: number, limit: number) {
        const total = await Consultation.countDocuments({ userId: userId });
        const consultation = await Consultation.find({ userId: userId }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
        return { consultation, total };
    }
    static async consultationById(consultationId: mongoose.Types.ObjectId) {
        const consultation = await Consultation.findById({ _id: consultationId });
        return consultation;
    }
    static async AllConsultations() {
        const consultation = await Consultation.find();
        return consultation;
    }



}

