import Property from "../Models/property.js";

// @desc    Create a new property
// @route   POST /api/properties
export const createProperty = async (req, res) => {
  try {
    const { name, address, notes } = req.body;

    const property = await Property.create({
      name,
      address,
      notes,
    });

    res.status(201).json(property);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all properties (with optional search)
// @route   GET /api/properties
export const getProperties = async (req, res) => {
  try {
    const properties = await Property.find().sort({ createdAt: -1 }).lean();
    res.json(properties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get single property
// @route   GET /api/properties/:id
export const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
export const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    property.name = req.body.name || property.name;
    property.address = req.body.address || property.address;
    property.notes = req.body.notes || property.notes;

    const updatedProperty = await property.save();

    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
export const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    await property.deleteOne();

    res.json({ message: "Property removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};