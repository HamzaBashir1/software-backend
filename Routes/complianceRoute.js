import express from "express";
import {
  createCompliance,
  getCompliances,
  getComplianceById,
  updateCompliance,
  deleteCompliance,
  renewCompliance,
} from "../Controllers/complianceController.js";

const router = express.Router();

// Create compliance
router.post("/", createCompliance);

// Get all compliances (filters supported)
router.get("/", getCompliances);

// Get single compliance
router.get("/:id", getComplianceById);

// Update compliance
router.put("/:id", updateCompliance);

// Delete compliance
router.delete("/:id", deleteCompliance);

// Renew compliance
router.post("/:id/renew", renewCompliance);

export default router;