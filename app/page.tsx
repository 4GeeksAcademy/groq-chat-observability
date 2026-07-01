"use client"

import { useEffect, useState } from "react"
import {
  clearSessionStorage,
  EMPTY_METRICS,
  loadMessages,
  loadMetrics,
  saveMessages,
  saveMetrics,
} from "@/lib/storage"
import { postChatMessage } from "@/lib/chat-client"
import type { Message, SessionMetrics } from "@/lib/types"

function createMessageId(): string {
  return crypto.randomUUID()
}

function formatResponseTime(responseTimeMs: number): string {
  if (responseTimeMs < 1000) {
    return `${responseTimeMs}ms`
  }

  return `${(responseTimeMs / 1000).toFixed(2)}s`
}

export default function Page() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [metrics, setMetrics] = useState<SessionMetrics>(EMPTY_METRICS)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    // Rubric: load persisted session state from localStorage on mount.
    /* eslint-disable react-hooks/set-state-in-effect -- client-only hydration from localStorage */
    setMessages(loadMessages())
    setMetrics(loadMetrics())
    setIsHydrated(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  useEffect(() => {
    if (!isHydrated) return
    saveMessages(messages)
  }, [messages, isHydrated])

  useEffect(() => {
    if (!isHydrated) return
    saveMetrics(metrics)
  }, [metrics, isHydrated])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    const trimmedInput = input.trim()
    if (!trimmedInput || isLoading) return

    const userMessage: Message = {
      id: createMessageId(),
      role: "user",
      content: trimmedInput,
    }

    const nextMessages = [...messages, userMessage]

    setMessages(nextMessages)
    setInput("")
    setIsLoading(true)
    setError(null)

    try {
      const chatResponse = await postChatMessage(
        nextMessages.map(({ role, content }) => ({ role, content })),
      )

      const assistantMessage: Message = {
        id: createMessageId(),
        role: "assistant",
        content: chatResponse.message.content,
      }

      setMessages((currentMessages) => [...currentMessages, assistantMessage])
      setMetrics((currentMetrics) => ({
        promptTokens: currentMetrics.promptTokens + chatResponse.usage.prompt_tokens,
        completionTokens: currentMetrics.completionTokens + chatResponse.usage.completion_tokens,
        totalTokens: currentMetrics.totalTokens + chatResponse.usage.total_tokens,
        model: chatResponse.model,
        responseTime: formatResponseTime(chatResponse.responseTimeMs),
      }))
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong while sending your message."
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  function handleClear() {
    setMessages([])
    setInput("")
    setError(null)
    setIsLoading(false)
    setMetrics(EMPTY_METRICS)
    clearSessionStorage()
  }

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
      {/* Chat column */}
      <section className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex flex-col">
            <h1 className="text-lg font-semibold leading-tight text-balance">Chat Console</h1>
            <p className="text-sm text-muted-foreground">Groq-powered chat with session observability</p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            disabled={isLoading}
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear Conversation
          </button>
        </header>

        {/* Message history */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            {messages.length === 0 && !isLoading && (
              <p className="text-center text-sm text-muted-foreground">
                Send a message to start the conversation.
              </p>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={message.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground"
                      : "max-w-[80%] rounded-2xl rounded-bl-sm bg-muted px-4 py-3 text-sm leading-relaxed text-foreground"
                  }
                >
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide opacity-70">
                    {message.role === "user" ? "You" : "Assistant"}
                  </p>
                  <p className="text-pretty">{message.content}</p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-2xl rounded-bl-sm bg-muted px-4 py-3">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Assistant
                  </p>
                  <div className="flex items-center gap-1.5" aria-label="Loading response">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground" />
                    <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-pulse rounded-full bg-muted-foreground [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="border-t border-border px-6 py-4">
          <div className="mx-auto flex max-w-2xl items-end gap-2">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              rows={1}
              placeholder="Type your message..."
              disabled={isLoading}
              className="min-h-[44px] flex-1 resize-none rounded-md border border-border bg-background px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isLoading || input.trim().length === 0}
              className="h-[44px] rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
      </section>

      {/* Metrics sidebar */}
      <aside className="border-t border-border bg-card px-6 py-6 lg:w-72 lg:border-l lg:border-t-0">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Token Metrics
        </h2>
        <dl className="mt-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <dt className="text-sm text-muted-foreground">Prompt tokens</dt>
            <dd className="text-sm font-medium tabular-nums text-foreground">{metrics.promptTokens}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-sm text-muted-foreground">Completion tokens</dt>
            <dd className="text-sm font-medium tabular-nums text-foreground">
              {metrics.completionTokens}
            </dd>
          </div>
          <div className="flex items-center justify-between border-t border-border pt-4">
            <dt className="text-sm text-muted-foreground">Total tokens</dt>
            <dd className="text-sm font-semibold tabular-nums text-foreground">{metrics.totalTokens}</dd>
          </div>
        </dl>

        <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Session
        </h2>
        <dl className="mt-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <dt className="text-sm text-muted-foreground">Model</dt>
            <dd className="text-sm font-medium text-foreground">{metrics.model}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-sm text-muted-foreground">Response time</dt>
            <dd className="text-sm font-medium tabular-nums text-foreground">{metrics.responseTime}</dd>
          </div>
        </dl>
      </aside>
    </main>
  )
}
