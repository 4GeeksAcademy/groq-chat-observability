"use client"

import { useState } from "react"

type Role = "user" | "assistant"

type Message = {
  id: string
  role: Role
  content: string
}

const SAMPLE_MESSAGES: Message[] = [
  {
    id: "1",
    role: "user",
    content: "What is the difference between server and client components in Next.js?",
  },
  {
    id: "2",
    role: "assistant",
    content:
      "Server Components render on the server and can access backend resources directly, keeping their code out of the client bundle. Client Components run in the browser and are required whenever you need state, effects, or event handlers. You compose them together, using Server Components by default and opting into Client Components only where interactivity is needed.",
  },
  {
    id: "3",
    role: "user",
    content: "Can a Server Component import a Client Component?",
  },
  {
    id: "4",
    role: "assistant",
    content:
      "Yes. A Server Component can import and render a Client Component, passing serializable props down to it. The reverse is not allowed: a Client Component cannot import a Server Component, though it can receive one as a child via the children prop.",
  },
]

export default function Page() {
  const [messages] = useState<Message[]>(SAMPLE_MESSAGES)
  const [input, setInput] = useState("")

  // UI-only placeholder flags. Toggle these to preview the loading/error states.
  const isLoading = false
  const error: string | null = null

  // Placeholder token metrics.
  const metrics = {
    promptTokens: 128,
    completionTokens: 256,
    totalTokens: 384,
    model: "placeholder-model-v1",
    responseTime: "1.24s",
  }

  function handleSubmit(event: React.FormEvent) {
    // UI-only: no network calls or state mutation wired up yet.
    event.preventDefault()
  }

  function handleClear() {
    // UI-only placeholder.
  }

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
      {/* Chat column */}
      <section className="flex min-h-screen flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex flex-col">
            <h1 className="text-lg font-semibold leading-tight text-balance">Chat Console</h1>
            <p className="text-sm text-muted-foreground">UI-only placeholder interface</p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Clear Conversation
          </button>
        </header>

        {/* Message history */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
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

            {/* Loading placeholder */}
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

            {/* Error placeholder */}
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
              className="min-h-[44px] flex-1 resize-none rounded-md border border-border bg-background px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
            />
            <button
              type="submit"
              className="h-[44px] rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Send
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
