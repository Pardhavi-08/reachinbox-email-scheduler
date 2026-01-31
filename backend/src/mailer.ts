import dotenv from "dotenv";
dotenv.config(); // ⬅️ FORCE load .env here

import nodemailer from "nodemailer";

console.log("SMTP HOST:", process.env.SMTP_HOST);
console.log("SMTP PORT:", process.env.SMTP_PORT);
console.log("SMTP USER:", process.env.SMTP_USER);

if (!process.env.SMTP_HOST) {
  throw new Error("SMTP_HOST not loaded from .env");
}

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});
