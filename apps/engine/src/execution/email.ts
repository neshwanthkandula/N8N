// import nodemailer from "nodemailer";
import "dotenv/config";
import nodemailer from "nodemailer";
import { parseData } from "../lib/functions";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export async function sendEmail(to: string, body: string, subject :  string, Data : Record<string, any>) {
  const Body = parseData(body, Data);
  const Subject = parseData(subject, Data);

  console.log("nodemailer send mail")
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: Subject,
    text: Body
  });
}