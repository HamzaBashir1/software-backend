import express from "express";
import {
  createGarden,
  addGardenCut,
  getAllGardens,
  getGardenById,
  updateGarden,
  deleteGarden,
} from "../Controllers/gardenController.js";

const router = express.Router();

// ✅ Create garden
router.post("/", createGarden);

// ✅ Add new cut (history entry)
router.post("/:id/cut", addGardenCut);

// ✅ Get all gardens
router.get("/", getAllGardens);

// ✅ Get single garden
router.get("/:id", getGardenById);

// ✅ Update garden settings
router.put("/:id", updateGarden);

// ✅ Delete garden
router.delete("/:id", deleteGarden);

export default router;