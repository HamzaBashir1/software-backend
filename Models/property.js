import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Property name is required"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Full address (including city and postcode) is required"],
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

// This allows you to search for a property using its name or any part of the address
propertySchema.index({ name: "text", address: "text" });

export default mongoose.models.Property || mongoose.model("Property", propertySchema);