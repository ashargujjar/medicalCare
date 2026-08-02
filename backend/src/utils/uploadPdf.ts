import cloudinary from "./cloudinary";
import streamifier from "streamifier";
const uploadPdf = (file: any) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                resource_type: "raw", folder: "medical_reports",
                public_id: `${Date.now()}-${file.originalname}`
            },
            (error: any, result: any) => {
                if (error) {
                    reject(error);
                }
                resolve(result);
            }
        );
        streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
}
export default uploadPdf;