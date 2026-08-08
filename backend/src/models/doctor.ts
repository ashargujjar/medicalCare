import { prisma } from "../db/db";
type doctorData = {
    name: string;
    phone: string;
    email: string;
    cnic: string;
    gender: string;
    qualification: string;
    specialization: string;
    experience: string;
    licenseNo: string;
    hospital: string;
    password: string
}
export default class Doctor implements doctorData {
    name: string;
    phone: string;
    email: string;
    cnic: string;
    password: string;
    gender: string;
    qualification: string;
    specialization: string;
    experience: string;
    licenseNo: string;
    hospital: string;
    constructor(data: doctorData) {
        this.name = data.name;
        this.phone = data.phone;
        this.email = data.email;
        this.cnic = data.cnic;
        this.gender = data.gender;
        this.qualification = data.qualification;
        this.specialization = data.specialization;
        this.experience = data.experience;
        this.licenseNo = data.licenseNo;
        this.hospital = data.hospital;
        this.password = data.password;
    }
    async createDoctor() {
        const doctor = await prisma.doctor.create({
            data: {
                name: this.name,
                phone: this.phone,
                email: this.email,
                cnic: this.cnic,
                password: this.password,
                gender: this.gender,
                qualification: this.qualification,
                specialization: this.specialization,
                experience: this.experience,
                licenseNo: this.licenseNo,
                hospital: this.hospital,
            }
        })
        await prisma.doctor_specializations.create({
            data: {
                doctorId: doctor.id,
                specialization: this.specialization,
            }
        })
        return doctor
    }
    static async getDoctor(email: string) {
        const doc = await prisma.doctor.findUnique({
            where: {
                email: email,
            },
        });
        return doc;
    }
    static async getQualifications(id: number) {
        const doc = await prisma.doctor.findUnique({
            where: { id: id },
            select: { qualification: true }
        });
        return doc && doc.qualification ? doc.qualification.split(",").map(q => q.trim()).filter(Boolean) : [];
    }
    static async updateQualifications(id: number, qualifications: string[]) {
        const qualString = qualifications.join(", ");
        prisma.doctor_specializations.deleteMany({
            where: { doctorId: id }
        })
        qualifications.forEach(qualification => {
            prisma.doctor_specializations.create({
                data: {
                    doctorId: id,
                    specialization: qualification,
                }
            })
        })
        return await prisma.doctor.update({
            where: { id: id },
            data: { qualification: qualString }
        });
    }
    static async getTimings(doctorId: number) {
        return await prisma.doctor_timings.findFirst({
            where: { doctorId: doctorId }
        });
    }
    static async updateTimings(doctorId: number, days: string[], startTime: string, endTime: string) {
        const existing = await prisma.doctor_timings.findFirst({
            where: { doctorId: doctorId }
        });
        if (existing) {
            return await prisma.doctor_timings.update({
                where: { id: existing.id },
                data: {
                    days: days,
                    startTime: startTime,
                    endTime: endTime
                }
            });
        } else {
            return await prisma.doctor_timings.create({
                data: {
                    doctorId: doctorId,
                    days: days,
                    startTime: startTime,
                    endTime: endTime
                }
            });
        }
    }
    static async getAllDoctorspecializaions() {
        return await prisma.doctor_specializations.findMany();
    }


}