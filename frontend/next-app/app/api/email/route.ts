import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sendEmail, renderHtmlEmail } from "@/lib/nodemailer"
import { marked } from "marked"

type EmailPayload = {
  prompt: string
  recipient?: string
  subject?: string
  body?: string
  feedback?: string
  approved?: boolean
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as EmailPayload
  const { prompt, recipient, subject, body: emailBody, feedback, approved } = body

  const aiServiceUrl = process.env.AI_SERVICE_URL ?? "http://localhost:8000"

  let aiResponse: Response
  try {
    aiResponse = await fetch(`${aiServiceUrl.replace(/\/$/, "")}/email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, recipient, subject, body: emailBody, feedback, approved }),
    })
  } catch (err) {
    console.error("AI Service connection error:", err)
    return NextResponse.json(
      { error: "AI service is unreachable. Make sure it is running." },
      { status: 503 }
    )
  }

  const aiData = await aiResponse
    .json()
    .catch(() => ({ error: "Invalid response from AI service." }))

  if (!aiResponse.ok) {
    return NextResponse.json(
      { error: aiData.detail ?? "Email workflow failed." },
      { status: aiResponse.status }
    )
  }

  // Actual Email Sending if Approved
  if (approved && recipient && aiData.subject && aiData.body) {
    // 1. Parse markdown to HTML
    const htmlContent = await marked.parse(aiData.body)
    
    // 2. Wrap in premium template
    const finalHtml = renderHtmlEmail(aiData.subject, htmlContent)

    const smtpResult = await sendEmail({
      to: recipient,
      subject: aiData.subject,
      text: aiData.body,
      html: finalHtml,
    })

    if (!smtpResult.success) {
      return NextResponse.json(
        { 
          error: `Email was generated but failed to send: ${smtpResult.error}`,
          trace: aiData.trace,
          status: "failed_smtp"
        },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
        ...aiData,
        smtp_id: smtpResult.messageId
    })
  }

  return NextResponse.json(aiData)
}
