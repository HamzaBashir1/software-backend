import mongoose from "mongoose"; 

const complianceSchema = new mongoose.Schema( 
  { 
    propertyId: 
    { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Property", 
      required: true, 
    },
    type: {
      type: String,
      enum: ["HMO", "GAS", "ELECTRIC", "CARBON_MONOXIDE", "FIRE_EXTINGUISHER"],
      required: true,
    },

    issueDate: {
      type: Date,
      required: true,
    },

    expiryDate: {
      type: Date,
      required: true,
    },

    reminderBeforeDays: {
      type: Number,
      default: 30,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "RENEWED", "EXPIRED"],
      default: "ACTIVE",
    },

    isReminderActive: {
      type: Boolean,
      default: true,
    },

    documents: [
      {
        url: String,
        name: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    lastReminderSentAt: Date,

    renewedFrom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Compliance",
    },
  }, 
  { 
    timestamps: true 
  } 
); 
  
export default mongoose.models.Compliance || mongoose.model("Compliance", complianceSchema);