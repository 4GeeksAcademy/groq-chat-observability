import type { Message, SessionMetrics } from "./types"

export const MESSAGES_STORAGE_KEY = "groq-chat-messages"
export const METRICS_STORAGE_KEY = "groq-chat-metrics"

export const EMPTY_METRICS: SessionMetrics = {
  promptTokens: 0,
  completionTokens: 0,
  totalTokens: 0,
  model: "—",
  responseTime: "—",
}

function isValidMessage(value: unknown): value is Message {
  if (!value || typeof value !== "object") return false
  const message = value as Record<string, unknown>
  return (
    typeof message.id === "string" &&
    (message.role === "user" || message.role === "assistant") &&
    typeof message.content === "string"
  )
}

function isValidMetrics(value: unknown): value is SessionMetrics {
  if (!value || typeof value !== "object") return false
  const metrics = value as Record<string, unknown>
  return (
    typeof metrics.promptTokens === "number" &&
    typeof metrics.completionTokens === "number" &&
    typeof metrics.totalTokens === "number" &&
    typeof metrics.model === "string" &&
    typeof metrics.responseTime === "string"
  )
}

export function loadMessages(): Message[] {
  if (typeof window === "undefined") return []

  try {
    const raw = window.localStorage.getItem(MESSAGES_STORAGE_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isValidMessage)) return []

    return parsed
  } catch {
    return []
  }
}

export function saveMessages(messages: Message[]): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages))
}

export function loadMetrics(): SessionMetrics {
  if (typeof window === "undefined") return EMPTY_METRICS

  try {
    const raw = window.localStorage.getItem(METRICS_STORAGE_KEY)
    if (!raw) return EMPTY_METRICS

    const parsed: unknown = JSON.parse(raw)
    if (!isValidMetrics(parsed)) return EMPTY_METRICS

    return parsed
  } catch {
    return EMPTY_METRICS
  }
}

export function saveMetrics(metrics: SessionMetrics): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(METRICS_STORAGE_KEY, JSON.stringify(metrics))
}

export function clearSessionStorage(): void {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(MESSAGES_STORAGE_KEY)
  window.localStorage.removeItem(METRICS_STORAGE_KEY)
}
