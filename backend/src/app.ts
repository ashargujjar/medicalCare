import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import patientRoutes from "./routes/patient";
import doctorRoutes from "./routes/doctor";
import consultationRoutes from "./routes/consultation";
import { connectMongoose } from './db/db';
import "./utils/worker";
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;
connectMongoose();

app.use(cors(
  { origin: process.env.FRONTEND_URL }
));
app.use(express.json());

app.use("/patient", patientRoutes);
app.use("/doctor", doctorRoutes);
app.use("/consultation", consultationRoutes);

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', message: 'MediCare Backend running successfully' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
