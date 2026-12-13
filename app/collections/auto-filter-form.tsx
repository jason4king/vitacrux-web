"use client"

import { useEffect, useRef, useTransition } from "react"
import type { FormEvent, ReactNode } from "react"
import { useRouter } from "next/navigation"

export default function AutoFilterForm({ action, names, className, children }: { action: string; names: string[]; className?: string; children: ReactNode }) {
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [pending, startTransition] = useTransition()
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  function apply(form: HTMLFormElement) {
    if (timer.current) clearTimeout(timer.current)
    if (!form.checkValidity()) return
    const query = new URLSearchParams(window.location.search)
    const data = new FormData(form)
    names.forEach(name => {
      query.delete(name)
      data.getAll(name).forEach(value => {
        if (typeof value === "string" && value.trim() && !(name === "sort" && value === "featured")) query.append(name, value.trim())
      })
    })
    // New filters always start at the first page and preserve the other form's state.
    query.delete("page")
    const href = action + (query.size ? `?${query}` : "")
    startTransition(() => router.replace(href, { scroll: false }))
  }

  function change(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget
    const target = event.target
    if (timer.current) clearTimeout(timer.current)
    if (target instanceof HTMLInputElement && target.type === "number") {
      timer.current = setTimeout(() => apply(form), 500)
    } else apply(form)
  }

  return <form action={action} className={className} aria-busy={pending} onChange={change} onSubmit={event => { event.preventDefault(); apply(event.currentTarget) }}>
    {children}
    <span role="status" aria-live="polite" style={{ position: "absolute", width: 1, height: 1, padding: 0, overflow: "hidden", clipPath: "inset(50%)" }}>{pending ? "Updating products…" : ""}</span>
  </form>
}
