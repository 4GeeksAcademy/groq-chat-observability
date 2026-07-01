import type { ChatApiError, ChatApiResponse, ChatMessagePayload } from "@/lib/types"

/** Sole browser HTTP endpoint — never call Groq or other external APIs from the client. */
const CHAT_API_PATH = "/api/chat"

export async function postChatMessage(
  messages: ChatMessagePayload[],
): Promise<ChatApiResponse> {
  const response = await fetch(CHAT_API_PATH, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages }),
  })

  const data = (await response.json()) as ChatApiResponse | ChatApiError

  if (!response.ok) {
    const apiError = data as ChatApiError
    throw new Error(apiError.error || "The chat request failed. Please try again.")
  }

  return data as ChatApiResponse
}
