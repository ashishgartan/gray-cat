import { NextRequest, NextResponse } from "next/server";
import { createToken, MAGIC_LINK_EXPIRY } from "@/lib/auth";
import { sendEmail, renderHtmlEmail } from "@/lib/nodemailer";

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
  }

  // Whitelist check (optional, but good for demo)
  const allowedEmails = process.env.ALLOWED_EMAILS?.split(",") || [];
  if (allowedEmails.length > 0 && !allowedEmails.includes(email)) {
    return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
  }

  try {
    // 1. Create a short-lived Magic Link token
    const token = await createToken({ email }, MAGIC_LINK_EXPIRY);
    
    // 2. Generate the Magic Link URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const magicLink = `${baseUrl}/api/auth/callback?token=${token}`;

    // 3. Send the email using Nodemailer
    const subject = "Sign in to Blue Gray Cat";
    const htmlBody = `
      <div style="text-align: center;">
        <h2 style="color: #111827; margin-bottom: 24px;">Welcome Back</h2>
        <p style="color: #4b5563; margin-bottom: 32px;">
          Click the button below to securely sign in to your <strong>Blue Gray Cat</strong> dashboard.
        </p>
        <a href="${magicLink}" 
           style="display: inline-block; padding: 16px 32px; background-color: #000000; color: #ffffff; text-decoration: none; border-radius: 12px; font-weight: 700; transition: background-color 0.2s;">
          Initialize Session
        </a>
        <p style="margin-top: 32px; font-size: 12px; color: #9ca3af;">
          This link will expire in 15 minutes. If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    `;

    const emailContent = renderHtmlEmail(subject, htmlBody);
    await sendEmail({
      to: email,
      subject,
      text: `Sign in to Blue Gray Cat: ${magicLink}`,
      html: emailContent,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Magic Link error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
