import cron from "node-cron";
import Compliance from "../Models/compliance.js";
import { sendEmail } from "./sendEmail.js";

// 🕘 Run once daily at 9 AM
cron.schedule("0 9 * * *", async () => {
  console.log("⏰ Running reminder job...");

  try {
    const today = new Date();

    // Helper: compare same day (avoids timezone issues)
    const isSameDay = (d1, d2) =>
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate();

    // Fetch only required data
    const compliances = await Compliance.find({
      status: "ACTIVE",
      isReminderActive: true,
      expiryDate: { $ne: null },
    }).populate("propertyId", "address");

    for (const comp of compliances) {
      if (!comp.expiryDate) continue;

      const expiryDate = new Date(comp.expiryDate);

      // 📅 Reminder start date
      const reminderStart = new Date(expiryDate);
      reminderStart.setDate(
        reminderStart.getDate() - (comp.reminderBeforeDays || 0)
      );

      // ❌ Skip if not in reminder window
      if (today < reminderStart) continue;

      // ❌ Skip if already sent today
      if (
        comp.lastReminderSentAt &&
        isSameDay(new Date(comp.lastReminderSentAt), today)
      ) {
        continue;
      }

      // 📍 Property details
      const property = comp.propertyId;
      const address = property?.address || "N/A";

      try {
        // 📧 Send email
        await sendEmail(
          [
            "saba@roomflog.co.uk",
            "saima@roomflog.co.uk",
            "mevriaz@gmail.com",
            "syedkamranahmad@gmail.com"
          ],
          `Reminder: ${comp.type} compliance`,
          `
            <h3>Compliance Reminder</h3>
            <p><strong>Type:</strong> ${comp.type}</p>
            <p><strong>Property Address:</strong> ${address}</p>
            <p><strong>Expiry Date:</strong> ${expiryDate.toDateString()}</p>
            <p>
              ${
                today > expiryDate
                  ? "<strong style='color:red;'>This compliance is EXPIRED!</strong>"
                  : "This compliance will expire soon."
              }
            </p>
            <p>This reminder will continue daily until renewal.</p>
          `
        );

        // 📝 Update last sent
        comp.lastReminderSentAt = new Date();
        await comp.save();

        console.log(`📧 Reminder sent for ${comp._id}`);
      } catch (err) {
        console.error(`❌ Failed for ${comp._id}:`, err.message);
      }
    }
  } catch (err) {
    console.error("❌ Cron job error:", err.message);
  }
});