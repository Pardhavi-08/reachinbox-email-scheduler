import dotenv from "dotenv";
dotenv.config(); // ⬅️ LOAD ENV FIRST

import { Worker } from "bullmq";
import { redisConnection } from "./redis";
import { prisma } from "./prisma";
import { transporter } from "./mailer";
import nodemailer from "nodemailer";

console.log("📨 Email worker started and waiting for jobs...");


const worker = new Worker(
  "email-queue",
  async job => {
    const { emailId } = job.data;

    const email = await prisma.email.findUnique({
      where: { id: emailId }
    });

    if (!email) {
      throw new Error("Email not found");
    }

    const info = await transporter.sendMail({
      from: `"ReachInbox" <no-reply@reachinbox.com>`,
      to: email.to,
      subject: email.subject,
      text: email.body
    });

    await prisma.email.update({
      where: { id: email.id },
      data: {
        status: "sent",
        sentAt: new Date()
      }
    });

    console.log("Email sent to:", email.to);
    console.log("Preview URL:", nodemailer.getTestMessageUrl(info));
  },
  {
    connection: redisConnection,
    concurrency: 5
  }
);

worker.on("failed", (job, err) => {
  console.error("Email job failed:", job?.id, err);
});
