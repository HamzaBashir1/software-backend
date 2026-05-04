import cron from "node-cron";
import Garden from "../Models/garden.js";
import { sendEmail } from "../utils/sendEmail.js";

/**
 * 📧 BUILD EMAIL TEMPLATE
 */
const buildEmailTemplate = (garden) => {
  const property = garden.propertyId;

  const lastCut = garden.lastCutDate
    ? new Date(garden.lastCutDate).toDateString()
    : "No record";

  const nextDue = garden.nextDueDate
    ? new Date(garden.nextDueDate).toDateString()
    : "N/A";

  const status = garden.status;

  return `
    <div style="font-family: Arial; padding: 20px;">
      <h2>🌿 Garden Maintenance Reminder</h2>

      <p><strong>Property:</strong> ${property?.name || "N/A"}</p>
      <p><strong>Address:</strong> ${property?.address || "N/A"}</p>

      <hr/>

      <p><strong>Last Cut:</strong> ${lastCut}</p>
      <p><strong>Next Due:</strong> ${nextDue}</p>
      <p><strong>Status:</strong> ${status}</p>

      <p><strong>Reminder Window:</strong> ${
        garden.reminderDaysBefore
      } days before due</p>

      <hr/>

      <p style="color:red; font-weight:bold;">
        ⚠️ Please schedule garden maintenance before due date.
      </p>

      <p style="font-size:12px;color:#777;">
        This is an automated message from Staymove System
      </p>
    </div>
  `;
};

/**
 * 🧠 MAIN CHECK LOGIC
 */
const checkGardenReminders = async () => {
  try {
    console.log("⏳ Running Garden Reminder Cron...");

    const gardens = await Garden.find().populate("propertyId");

    const now = new Date();

    for (const g of gardens) {
      if (!g.cuts.length) continue;

      const nextDue = g.nextDueDate;
      if (!nextDue) continue;

      const reminderDate = new Date(nextDue);
      reminderDate.setDate(
        reminderDate.getDate() - g.reminderDaysBefore
      );

      // ✅ CONDITION: inside reminder window
      const shouldSend =
        now >= reminderDate &&
        now <= nextDue &&
        (!g.lastReminderSentAt ||
          new Date(g.lastReminderSentAt) < reminderDate);

      if (shouldSend) {
        const emailHTML = buildEmailTemplate(g);

        // 🔥 CHANGE EMAIL HERE
        await sendEmail(
          [
            "saba@roomflog.co.uk",
            "saima@roomflog.co.uk",
            "mevriaz@gmail.com",
            "syedkamranahmad@gmail.com"
          ],
          "🌿 Garden Maintenance Reminder",
          emailHTML
        );

        console.log("✅ Email sent for:", g.propertyId?.name);

        // save send time
        g.lastReminderSentAt = now;
        await g.save();
      }

      // 🔴 OVERDUE ALERT (optional extra email)
      if (now > nextDue) {
        console.log("⚠️ OVERDUE:", g.propertyId?.name);
      }
    }
  } catch (err) {
    console.error("❌ Cron Error:", err.message);
  }
};

/**
 * 🕒 RUN DAILY AT 9 AM
 */
cron.schedule("0 9 * * *", async () => {
  await checkGardenReminders();
});

export default checkGardenReminders;