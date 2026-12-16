"use client"

import { useEffect, useRef } from "react"

type Turnstile = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}
declare global { interface Window { turnstile?: Turnstile } }

const scriptSrc = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
let scriptPromise: Promise<void> | null = null
function loadScript() {
  if (window.turnstile) return Promise.resolve()
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = scriptSrc; script.async = true; script.defer = true
    script.onload = () => resolve()
    script.onerror = () => { scriptPromise = null; reject(new Error("Turnstile failed to load")) }
    document.head.appendChild(script)
  })
  return scriptPromise
}

/** Cloudflare Turnstile widget. Reports the token (or "" when it expires or fails); bump resetSignal to get a fresh token. */
export default function TurnstileWidget({ siteKey, action, onToken, resetSignal, className }: { siteKey: string; action: string; onToken: (token: string) => void; resetSignal: number; className?: string }) {
  const container = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)
  const tokenCallback = useRef(onToken)
  useEffect(() => { tokenCallback.current = onToken })

  useEffect(() => {
    let cancelled = false
    loadScript().then(() => {
      if (cancelled || !container.current || !window.turnstile) return
      widgetId.current = window.turnstile.render(container.current, {
        sitekey: siteKey, action, size: "flexible", theme: "light",
        callback: (token: string) => tokenCallback.current(token),
        "expired-callback": () => tokenCallback.current(""),
        "error-callback": () => { tokenCallback.current("") },
      })
    }).catch(() => tokenCallback.current(""))
    return () => {
      cancelled = true
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current)
      widgetId.current = null
    }
  }, [siteKey, action])

  useEffect(() => {
    if (resetSignal > 0 && widgetId.current && window.turnstile) { tokenCallback.current(""); window.turnstile.reset(widgetId.current) }
  }, [resetSignal])

  return <div ref={container} className={className}/>
}
