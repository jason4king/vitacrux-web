"use client"

import { useState } from "react"
import Link from "next/link"
import { supportFaqs } from "@/lib/support-content"
import styles from "./support.module.css"

export default function HelpQuestions() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All topics")
  const matches = supportFaqs.filter(item => (category === "All topics" || item.category === category) && `${item.question} ${item.answer}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <section aria-label="Frequently asked questions">
    <label className={styles.search}>Search our FAQs<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try tracking, sizing, or shipping…"/></label>
    <div className={styles.categories} aria-label="FAQ topics">{["All topics", "Orders", "Fit & care", "Account"].map(name => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}</div>
    <p className={styles.resultCount} role="status">{matches.length} {matches.length === 1 ? "answer" : "answers"}</p>
    <div className={styles.questions}>{matches.map(item => <details key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><div><p>{item.answer}</p>{item.href && <Link href={item.href}>{item.label} ↗</Link>}</div></details>)}</div>
    {!matches.length && <div className={styles.empty}><h2>No matching answers</h2><p>Try another word or contact our team for help.</p><button type="button" onClick={() => { setQuery(""); setCategory("All topics") }}>Show all questions</button></div>}
    <div className={styles.action}><h2>Still have a question?</h2><p>Our team can help with your order, product details, or bracelet fit.</p><Link href="/pages/contact-us">Contact Vitacrux ↗</Link></div>
  </section>
}
