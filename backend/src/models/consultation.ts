import { prisma } from "../db/db";
type consultationData = {
  userId: number;
  doctorId: number;
  ConsultationId: string;
  day: string;
  time: string;
  date: string;
};
class PatientConsultation implements consultationData {
  userId: number;
  doctorId: number;
  ConsultationId: string;
  day: string;
  time: string;
  date: string;
  constructor(data: consultationData) {
    this.userId = data.userId;
    this.doctorId = data.doctorId;
    this.ConsultationId = data.ConsultationId;
    this.day = data.day;
    this.time = data.time;
    this.date = data.date;
  }
  async book_consultation() {
    return await prisma.consultation.create({
      data: {
        patientId: this.userId,
        doctorId: this.doctorId,
        day: this.day,
        time: this.time,
        date: this.date,
        ConsultationId: this.ConsultationId,
      },
    });
  }
  static async getConsulationHistory(patientId: number) {
    const consultation = await prisma.consultation.findMany({
      where: {
        patientId,
      },
      include: {
        doctor: true,
      },
    });
    return consultation;
  }
  static async getConsultation(ConsultationId: string) {
    const consultation = await prisma.consultation.findFirst({
      where: {
        ConsultationId: ConsultationId,
      },
    });
    return consultation;
  }
  static async getPatientConsultations(patientId: number) {
    const consultation = await prisma.consultation.findMany({
      where: {
        patientId: Number(patientId),
      },
    });
    return consultation;
  }
  static async getAllConsultations() {
    const consultation = await prisma.consultation.findMany();
    return consultation;
  }
  static async getBookedSlots(doctorId: number) {
    const slots = await prisma.consultation.findMany({
      where: {
        doctorId: doctorId,
        status: "booked",
        createdAt: { gte: new Date() },
      },
      select: {
        time: true,
        day: true,
        date: true,
      },
    });
    return slots;
  }
  static async activeConsultationCount(patientId: number) {
    const count = await prisma.consultation.count({
      where: {
        patientId,
        date: {
          gt: new Date().toISOString(),
        },
      },
    });
    return count;
  }
  static async getUpcomingVisits(patientId: number) {
    const visits = await prisma.consultation.findMany({
      where: {
        patientId,
        date: {
          gt: new Date().toISOString(),
        },
      },
      include: {
        doctor: true,
      },
      orderBy: {
        date: "asc",
      },
    });
    return visits;
  }
}
export default PatientConsultation;
