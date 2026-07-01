export type Role = "user" | "assistant"

export type Message = {
  id: string
  role: Role
  content: string
}

export type ChatMessagePayload = {
  role: Role
  content: string
}

export type SessionMetrics = {
  promptTokens: number
  completionTokens: number
  totalTokens: number
  model: string
  responseTime: string
}

export type ChatApiResponse = {
  message: ChatMessagePayload
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
  model: string
  responseTimeMs: number
}

export type ChatApiError = {
  error: string
}
