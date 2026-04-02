import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

type ChatPayload = {
  content?: string
  thread_id?: string
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as ChatPayload
  const content = body.content?.trim()
  const thread_id = body.thread_id

  if (!content) {
    return NextResponse.json(
      { error: "Content is required to process the chat request." },
      { status: 400 }
    )
  }
  
  const aiServiceUrl = (process.env.AI_SERVICE_URL ?? "http://localhost:8002").replace(/\/$/, "")

  try {
    const response = await fetch(`${aiServiceUrl}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        content,
        thread_id: thread_id || "session_default" 
      }),
      // @ts-expect-error - Required for Node.js 18+ streaming duplex support
      duplex: "half",
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return NextResponse.json(
        { error: errorData.detail || "AI Service failed to respond." },
        { status: response.status }
      )
    }

    // Forward the streaming response directly to the client
    return new Response(response.body, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    })
  } catch (error) {
    console.error("Chat API Error:", error)
    return NextResponse.json(
      { error: "Internal server error connecting to AI Service." },
      { status: 500 }
    )
  }
}
