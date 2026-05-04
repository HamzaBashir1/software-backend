import mongoose from "mongoose";

const cutSchema = new mongoose.Schema(
  {
    cutDate: {
      type: Date,
      required: true,
    },

    images: [
      {
        url: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],

    notes: String,

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const gardenSchema = new mongoose.Schema(
  {
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      unique: true, // 🔥 one garden per property (important)
    },

    frequencyMonths: {
      type: Number,
      default: 3,
    },

    reminderDaysBefore: {
      type: Number,
      default: 7,
    },

    lastReminderSentAt: Date,

    cuts: {
      type: [cutSchema],
      default: [],
      validate: {
        validator: function (arr) {
          return arr.length <= 50;
        },
        message: "Maximum 50 cuts allowed",
      },
    },
  },
  { timestamps: true }
);

gardenSchema.virtual("reminderActive").get(function () {
  const nextDue = this.nextDueDate;
  if (!nextDue) return false;

  const reminderDate = new Date(nextDue);
  reminderDate.setDate(reminderDate.getDate() - this.reminderDaysBefore);

  return new Date() >= reminderDate;
});

// 🔥 Virtual: lastCutDate
gardenSchema.virtual("lastCutDate").get(function () {
  if (!this.cuts.length) return null;
  return this.cuts[this.cuts.length - 1].cutDate;
});


// 🔥 Virtual: nextDueDate
gardenSchema.virtual("nextDueDate").get(function () {
  if (!this.cuts.length) return null;

  const last = this.cuts[this.cuts.length - 1].cutDate;
  const next = new Date(last);

  next.setMonth(next.getMonth() + this.frequencyMonths);

  return next;
});


// 🔥 Virtual: status (dynamic)
gardenSchema.virtual("status").get(function () {
  const nextDue = this.nextDueDate;
  if (!nextDue) return "SCHEDULED";

  return new Date() > nextDue ? "OVERDUE" : "SCHEDULED";
});


// 🔥 Ensure virtuals are returned in JSON
gardenSchema.set("toJSON", { virtuals: true });
gardenSchema.set("toObject", { virtuals: true });


// 🔥 Helper method to add new cut (IMPORTANT)
gardenSchema.methods.addCut = function ({ images, notes }) {
  const newCut = {
    cutDate: new Date(),
    images,
    notes,
  };

  this.cuts.push(newCut);

  // keep only last 50
  if (this.cuts.length > 50) {
    this.cuts = this.cuts.slice(-50);
  }

  return this.save();
};

export default mongoose.models.Garden ||
  mongoose.model("Garden", gardenSchema);