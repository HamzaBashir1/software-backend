import Garden from "../Models/garden.js";

/**
 * ✅ Create Garden (initial setup per property)
 */
export const createGarden = async (req, res) => {
  try {
    const { propertyId, frequencyMonths, reminderDaysBefore } = req.body;

    const garden = await Garden.create({
      propertyId,
      frequencyMonths,
      reminderDaysBefore,
    });

    res.status(201).json(garden);
  } catch (err) {
    // handle duplicate garden per property
    if (err.code === 11000) {
      return res.status(400).json({
        message: "Garden already exists for this property",
      });
    }

    res.status(500).json({ message: err.message });
  }
};

/**
 * ✅ Add Garden Cut (MAIN LOGIC)
 */
export const addGardenCut = async (req, res) => {
  try {
    const { id } = req.params;
    const { images = [], notes } = req.body;

    const garden = await Garden.findById(id);
    if (!garden) {
      return res.status(404).json({ message: "Garden not found" });
    }

    // ❗ enforce image proof (your requirement)
    if (!images.length) {
      return res.status(400).json({
        message: "At least one image is required",
      });
    }

    // ✅ use model method (IMPORTANT)
    await garden.addCut({ images, notes });

    res.json(garden);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ✅ Get All Gardens
 */
export const getAllGardens = async (req, res) => {
  try {
    const gardens = await Garden.find()
      .populate("propertyId")
      .sort({ updatedAt: -1 });

    res.json(gardens);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ✅ Get Single Garden (with history)
 */
export const getGardenById = async (req, res) => {
  try {
    const garden = await Garden.findById(req.params.id)
      .populate("propertyId");

    if (!garden) {
      return res.status(404).json({ message: "Garden not found" });
    }

    res.json(garden);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ✅ Update Garden Settings (frequency, reminder)
 */
export const updateGarden = async (req, res) => {
  try {
    const allowedFields = ["frequencyMonths", "reminderDaysBefore"];

    const updates = {};
    for (let key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    const garden = await Garden.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    if (!garden) {
      return res.status(404).json({ message: "Garden not found" });
    }

    res.json(garden);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ✅ Delete Garden
 */
export const deleteGarden = async (req, res) => {
  try {
    const garden = await Garden.findByIdAndDelete(req.params.id);

    if (!garden) {
      return res.status(404).json({ message: "Garden not found" });
    }

    res.json({ message: "Garden deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};