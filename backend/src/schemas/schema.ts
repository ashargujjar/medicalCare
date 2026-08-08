import mongoose, { Schema } from "mongoose";

// Interface for Medication Subdocument
export interface IMedication {
  name: string;
  dosage: string;
  frequency: string;
}

// Interface for Uploaded Report Subdocument
export interface IUploadedReport {
  fileName: string;
  fileUrl: string; // Cloudinary secure URL
  uploadedAt: Date;
}

// Interface for Consultation Document
export interface IConsultation {
  userId: number;
  age: number;
  bloodGroup?: string;
  height: string;
  weight: string;
  emergencyContact: string;

  // Section 2: Symptoms
  chiefComplaint: string;
  description: string;
  duration: string;
  painLevel: number; // 1-10
  fever: string; // "Yes" / "No"
  difficultyBreathing: string; // "Yes" / "No"
  additionalSymptoms?: string;

  // Section 3: Medical History
  preExistingConditions: {
    diabetes: boolean;
    hypertension: boolean;
    asthma: boolean;
    heartDisease: boolean;
    surgeries?: string;
    otherConditions?: string;
  };

  // Section 4: Allergies
  allergies?: {
    medicine?: string;
    food?: string;
    environmental?: string;
  };

  // Section 5: Current Medications
  currentMedications?: IMedication[];

  // Section 6: Uploaded Medical Reports
  uploadedReports?: IUploadedReport[];

  // Section 7: Additional Notes
  additionalNotes?: string;
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
}


// doctor's prescribtion
export type Prescription = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}


const PrescriptionItemSchema = new Schema<Prescription>({
  name: { type: String, required: true },
  dosage: { type: String, required: true },
  frequency: { type: String, required: true },
  duration: { type: String, required: true }
});
// Medication Schema
const MedicationSchema = new Schema<IMedication>({
  name: { type: String, required: true },
  dosage: { type: String, required: true },
  frequency: { type: String, required: true }
});

// Uploaded Report Schema
const UploadedReportSchema = new Schema<IUploadedReport>({
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
});

// Main Consultation Schema mapping the Patient Portal's intake form
const ConsultationSchema = new Schema<IConsultation>(
  {
    userId: { type: Number, required: true },

    // Section 1: Basic Information
    age: { type: Number, required: true },
    bloodGroup: { type: String },
    height: { type: String, required: true },
    weight: { type: String, required: true },
    emergencyContact: { type: String, required: true },

    // Section 2: Symptoms
    chiefComplaint: { type: String, required: true },
    description: { type: String, required: true },
    duration: { type: String, required: true },
    painLevel: { type: Number, required: true, min: 1, max: 10 },
    fever: { type: String, required: true, enum: ["Yes", "No"] },
    difficultyBreathing: { type: String, required: true, enum: ["Yes", "No"] },
    additionalSymptoms: { type: String },

    // Section 3: Medical History
    preExistingConditions: {
      diabetes: { type: Boolean, default: false },
      hypertension: { type: Boolean, default: false },
      asthma: { type: Boolean, default: false },
      heartDisease: { type: Boolean, default: false },
      surgeries: { type: String },
      otherConditions: { type: String }
    },

    // Section 4: Allergies
    allergies: {
      medicine: { type: String },
      food: { type: String },
      environmental: { type: String }
    },

    // Section 5: Current Medications
    currentMedications: { type: [MedicationSchema], default: [] },

    // Section 6: Uploaded Medical Reports (Secure Cloudinary paths)
    uploadedReports: { type: [UploadedReportSchema], required: false, default: [] },

    // Section 7: Additional Notes
    additionalNotes: { type: String },
    status: {
      type: String,
      enum: ["pending", "booked", "approved", "rejected", "completed"],
      default: "pending"
    }
  },
  {
    timestamps: true
  }
);

const prescriptionSchema = new Schema({
  consultationId: {
    type: String,
    required: true,
    ref: "Consultation"
  },
  doctorId: {
    type: Number,
    required: true,
  },
  consultationNotes: {
    type: String,
    required: true
  },
  diagnosis: {
    type: String,
    required: true
  },
  testRequired: {
    type: [String],
    default: []
  },
  prescription: {
    type: [PrescriptionItemSchema],
    required: true
  },
});

const reportSchema = new Schema({
  consultationId: {
    type: String,
    required: true,
    ref: "Consultation"
  },
  report: {
    type: String,
    required: true
  }
})


export const PreCheckReport = mongoose.model("PreCheckReport", reportSchema);
export const Prescription = mongoose.model("Prescription", prescriptionSchema);
export const Consultation = mongoose.model<IConsultation>("Consultation", ConsultationSchema);
export default Consultation;