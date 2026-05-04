import express from "express";
import {
  createProperty,
  getProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
} from "../Controllers/propertyController.js";

const router = express.Router();

// Create property
router.post("/", createProperty);

// Get all properties (with search)
router.get("/", getProperties);

// Get single property
router.get("/:id", getPropertyById);

// Update property
router.put("/:id", updateProperty);

// Delete property
router.delete("/:id", deleteProperty);

export default router;