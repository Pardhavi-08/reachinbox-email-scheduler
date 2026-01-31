import { Router } from "express";
import { prisma } from "../prisma";
import { emailQueue } from "../queue";

const router = Router();

/**
 * POST /emails/schedule
 */
router.post("/schedule", async (req, res) => {
  try {
    const { subject, body, recipients, startTime, senderId } = req.body;

    // 1️⃣ Basic validation
    if (!subject || !body || !recipients || recipients.length === 0 || !startTime) {
      return res.status(400).json({ message: "Invalid input data" });
    }

    const scheduledTime = new Date(startTime);
    const now = new Date();

    console.log("NODE NOW:", new Date().toISOString());
    console.log("REQUESTED START:", scheduledTime.toISOString());


   if (scheduledTime.getTime() < Date.now() + 30_000) {
  return res.status(400).json({
    message: "Start time must be at least 30 seconds in the future"
  });
}

    // 2️⃣ Store emails in DB + schedule jobs
    for (const email of recipients) {
      const emailRecord = await prisma.email.create({
        data: {
          to: email,
          subject,
          body,
          status: "scheduled",
          scheduledAt: scheduledTime,
          senderId
        }
      });

      // 3️⃣ Calculate delay (milliseconds)
      const delay = scheduledTime.getTime() - now.getTime();

      // 4️⃣ Add BullMQ delayed job
      await emailQueue.add(
        "send-email",
        {
          emailId: emailRecord.id
        },
        {
          delay
        }
      );
    }

    return res.json({
      message: "Emails scheduled successfully",
      count: recipients.length
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
