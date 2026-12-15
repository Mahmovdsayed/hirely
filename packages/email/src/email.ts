import nodemailer from "nodemailer"
import { env } from "@hirely/env"

const smtpHost = env.SMTP_HOST
const smtpPort = env.SMTP_PORT
const smtpSecure = env.SMTP_SECURE
const smtpUser = env.SMTP_USER
const smtpPass = env.SMTP_PASSWORD
export const mailFrom = env.SMTP_USER

export const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined,
})
