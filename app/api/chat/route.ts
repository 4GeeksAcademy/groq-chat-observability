import { NextResponse } from "next/server"
import type { ChatApiError, ChatApiResponse, ChatMessagePayload } from "@/lib/types"

// Browser → /api/chat → server-side Groq call (this route is the only Groq integration point).
const GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions"
const GROQ_MODEL = "llama-3.1-8b-instant"

type GroqChatResponse = {
  model?: string
  choices?: Array<{
    message?: {
      role?: string
      content?: string
    }
  }>
  usage?: {
    prompt_tokens?: number
    completion_tokens?: number
    total_tokens?: number
  }
  error?: {
    message?: string
  }
}

function isChatMessage(value: unknown): value is ChatMessagePayload {
  if (!value || typeof value !== "object") return false
  const message = value as Record<string, unknown>
  return (
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string" &&
    message.content.trim().length > 0
  )
}

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY

  if (!apiKey) {
    return NextResponse.json<ChatApiError>(
      { error: "Server configuration error: GROQ_API_KEY is not set." },
      { status: 500 },
    )
  }

  let body: unknown

  try {
    body = await request.json()
  } catch {
    return NextResponse.json<ChatApiError>(
      { error: "Invalid request body. Expected JSON." },
      { status: 400 },
    )
  }

  const messages = (body as { messages?: unknown }).messages

  if (!Array.isArray(messages) || messages.length === 0 || !messages.every(isChatMessage)) {
    return NextResponse.json<ChatApiError>(
      { error: "Invalid messages. Provide a non-empty array of user and assistant turns." },
      { status: 400 },
    )
  }

  const startTime = Date.now()

  let groqResponse: Response

  try {
    groqResponse = await fetch(GROQ_CHAT_COMPLETIONS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: messages.map(({ role, content }) => ({ role, content })),
      }),
    })
  } catch {
    return NextResponse.json<ChatApiError>(
      { error: "Unable to reach the Groq API. Check your network connection and try again." },
      { status: 502 },
    )
  }

  const responseTimeMs = Date.now() - startTime

  let groqData: GroqChatResponse

  try {
    groqData = (await groqResponse.json()) as GroqChatResponse
  } catch {
    return NextResponse.json<ChatApiError>(
      { error: "Received an invalid response from the Groq API." },
      { status: 502 },
    )
  }

  if (!groqResponse.ok) {
    const groqMessage = groqData.error?.message ?? "The Groq API returned an error."
    return NextResponse.json<ChatApiError>({ error: groqMessage }, { status: groqResponse.status })
  }

  const assistantContent = groqData.choices?.[0]?.message?.content

  if (!assistantContent) {
    return NextResponse.json<ChatApiError>(
      { error: "The Groq API response did not include assistant content." },
      { status: 502 },
    )
  }

  const promptTokens = groqData.usage?.prompt_tokens ?? 0
  const completionTokens = groqData.usage?.completion_tokens ?? 0
  const totalTokens = groqData.usage?.total_tokens ?? promptTokens + completionTokens

  return NextResponse.json<ChatApiResponse>({
    message: {
      role: "assistant",
      content: assistantContent,
    },
    usage: {
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      total_tokens: totalTokens,
    },
    model: groqData.model ?? GROQ_MODEL,
    responseTimeMs,
  })
}
