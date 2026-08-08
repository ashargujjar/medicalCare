import { Prescription } from "../schemas/schema";

export class PrescriptionModel {
    consultationId: string;
    doctorId: number;
    consultationNotes: string;
    diagnosis: string;
    testRequired: string[];
    prescription: { name: string; dosage: string; frequency: string; duration: string }[];

    constructor(consultationId: string, doctorId: number, consultationNotes: string, diagnosis: string, testRequired: string[], prescription: { name: string; dosage: string; frequency: string; duration: string }[]) {
        this.consultationId = consultationId;
        this.doctorId = doctorId;
        this.consultationNotes = consultationNotes;
        this.diagnosis = diagnosis;
        this.testRequired = testRequired;
        this.prescription = prescription;
    }
    async create() {
        const newPrescription = new Prescription(this);
        return await newPrescription.save();
    }
    static async getPrescription(consultationId: string) {
        return await Prescription.findOne({ consultationId });
    }
    static async deletePrescription(consultationId: string) {
        return await Prescription.deleteOne({ consultationId });
    }
    static async updatePrescription(consultationId: string, prescription: { name: string; dosage: string; frequency: string; duration: string }[]) {
        return await Prescription.findOneAndUpdate({ consultationId }, { prescription }, { new: true });
    }
}