import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

type BmiPayload = {
  weight_kg?: number
  height_cm?: number
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as BmiPayload
  const { weight_kg, height_cm } = body

  if (!weight_kg || !height_cm || weight_kg <= 0 || height_cm <= 0) {
    return NextResponse.json(
      { error: "Valid weight_kg and height_cm are required." },
      { status: 400 }
    )
  }

  const aiServiceUrl = process.env.AI_SERVICE_URL ?? "http://localhost:8000"

  let response: Response
  try {
    response = await fetch(`${aiServiceUrl.replace(/\/$/, "")}/bmi`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weight_kg, height_cm }),
    })
  } catch {
    return NextResponse.json(
      { error: "AI service is unreachable. Make sure it is running." },
      { status: 503 }
    )
  }

  const data = await response
    .json()
    .catch(() => ({ error: "Invalid response from AI service." }))

  if (!response.ok) {
    return NextResponse.json(
      { error: data.detail ?? "BMI calculation failed." },
      { status: response.status }
    )
  }

  return NextResponse.json(data)
}
