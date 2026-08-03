import { PreCheckReport } from "../schemas/schema";

export class PreCheckReportModel {
    consultationId: string;
    report: string;

    constructor(consultationId: string, report: string) {
        this.consultationId = consultationId;
        this.report = report;
    }
    async create() {
        const newReport = new PreCheckReport({ consultationId: this.consultationId, report: this.report });
        return await newReport.save();
    }
    static async getReport(consultationId: string) {
        return await PreCheckReport.findOne({ consultationId });
    }
    static async deleteReport(consultationId: string) {
        return await PreCheckReport.deleteOne({ consultationId });
    }
    static async updateReport(consultationId: string, report: string) {
        return await PreCheckReport.findOneAndUpdate({ consultationId }, { report }, { new: true });
    }
}


