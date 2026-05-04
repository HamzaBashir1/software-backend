import Compliance from "../Models/compliance.js";

// @desc    Create compliance
// @route   POST /api/compliances
export const createCompliance = async (req, res) => {
  try {
    const compliance = await Compliance.create(req.body);
    res.status(201).json(compliance);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all compliances (optionally filter by propertyId or status)
// @route   GET /api/compliances
export const getCompliances = async (req, res) => {
  try {
    const { propertyId, status, type } = req.query;

    let filter = {};

    if (propertyId) filter.propertyId = propertyId;
    if (status) filter.status = status;
    if (type) filter.type = type;

    const compliances = await Compliance.find(filter)
      .populate("propertyId", "name address")
      .sort({ createdAt: -1 });

    res.json(compliances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single compliance
// @route   GET /api/compliances/:id
export const getComplianceById = async (req, res) => {
  try {
    const compliance = await Compliance.findById(req.params.id)
      .populate("propertyId", "name address")
      .populate("renewedFrom");

    if (!compliance) {
      return res.status(404).json({ message: "Compliance not found" });
    }

    res.json(compliance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update compliance
// @route   PUT /api/compliances/:id
export const updateCompliance = async (req, res) => {
  try {
    const compliance = await Compliance.findById(req.params.id);

    if (!compliance) {
      return res.status(404).json({ message: "Compliance not found" });
    }

    Object.assign(compliance, req.body);

    const updated = await compliance.save();

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete compliance
// @route   DELETE /api/compliances/:id
export const deleteCompliance = async (req, res) => {
  try {
    const compliance = await Compliance.findById(req.params.id);

    if (!compliance) {
      return res.status(404).json({ message: "Compliance not found" });
    }

    await compliance.deleteOne();

    res.json({ message: "Compliance deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark compliance as renewed
// @route   POST /api/compliances/:id/renew
export const renewCompliance = async (req, res) => {
  try {
    const oldCompliance = await Compliance.findById(req.params.id);

    if (!oldCompliance) {
      return res.status(404).json({ message: "Compliance not found" });
    }

    // ✅ STOP reminders on old compliance
    oldCompliance.status = "RENEWED";
    oldCompliance.isReminderActive = false;
    await oldCompliance.save();

    // ✅ CREATE new compliance (fresh cycle)
    const newCompliance = await Compliance.create({
      ...req.body,
      propertyId: oldCompliance.propertyId,
      type: oldCompliance.type,
      renewedFrom: oldCompliance._id,
    });

    res.status(201).json(newCompliance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};