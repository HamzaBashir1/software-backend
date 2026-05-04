import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import bodyParser from 'body-parser';
import compression from "compression";
import cors from "cors";
import adminRoutes from "./Routes/adminRoutes.js";
import propertyRoutes from './Routes/propertyRoute.js';
import complianceRoutes from './Routes/complianceRoute.js';
import gardenRoutes from './Routes/gardenRoute.js';
import './utils/compliancejob.js'; // Start the compliance reminder job
import './utils/gardenjob.js'; // Start the garden reminder job

dotenv.config();

const app = express();
const Port = process.env.Port || 8000;

// Body parser
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// ✅ GZIP compression
app.use(compression());

// CORS
const corsOptions = {
  origin: process.env.CLIENT_URL,
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
};
app.use(cors(corsOptions));

// Middleware
app.use(express.json());
app.use(cookieParser());

app.set('trust proxy', true);

//Route
app.use("/api/admin", adminRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/compliances", complianceRoutes);
app.use("/api/gardens", gardenRoutes);

// Test route
app.get('/', (req, res) => {
  res.json({ message: "API is working" });
});

// MongoDB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {});
    console.log("MongoDB is connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
  }
};

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

// Start server after Redis and MongoDB are connected
const startServer = async () => {
  try {
    // await connectRedis();
    console.log("Redis connected 🔐");

    await connectDB();

    app.listen(Port, () => {
      console.log(`Server is running on port ${Port}`);
    });

  } catch (err) {
    console.error("Startup error:", err);
  }
};

startServer();