import { noIndex } from "@/lib/indexing"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import SiteHeader from "@/components/home/site-header"
import { supportLinks, supportPages } from "@/lib/support-content"
import HelpQuestions from "../help-questions"
import styles from "../support.module.css"

export const dynamicParams = false
export function generateStaticParams() { return Object.keys(supportPages).map(slug => ({ slug })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug
  const page = supportPages[slug]
  return page ? { title: page.seoTitle ?? page.title, description: page.description ?? page.intro, alternates: { canonical: `/pages/${slug}` } } : { robots: noIndex }
}

export default async function SupportPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const page = supportPages[slug]
  if (!page) notFound()
  const showSource = ["what-is-magnetic-therapy", "magnetic-therapy-guide", "disclaimer"].includes(slug)
  return <><SiteHeader/><main className={styles.page}>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/pages/faq">Help & information</Link><span>/</span><span>{page.title}</span></nav>
    <header className={styles.heading}><p>{page.eyebrow}</p><h1>{page.title}</h1><div>{page.intro}</div></header>
    <div className={styles.layout}>
      <aside className={styles.sidebar}><nav aria-label="Help pages"><h2>Help & information</h2>{supportLinks.map(([key, label]) => <Link key={key} href={`/pages/${key}`} aria-current={key === slug ? "page" : undefined}>{label}</Link>)}</nav><div className={styles.sidebarContact}><p>Need a hand?</p><a href="mailto:service@vitacrux.com">Email our team ↗</a></div></aside>
      <article className={styles.content}>
        {page.draft && <div className={styles.draft}><strong>Local preview — policy draft</strong><p>Outstanding policy details are marked below for store-owner review before public launch.</p></div>}
        {page.kind === "contact" && <div className={styles.contactCards}><a href="mailto:service@vitacrux.com"><span>EMAIL US</span><strong>service@vitacrux.com</strong><small>For orders, products, and general questions ↗</small></a><a href="tel:+16503805196"><span>CALL US</span><strong>+1 (650) 380-5196</strong><small>Speak with customer support ↗</small></a></div>}
        {page.kind === "care" && <div className={styles.tips}>{[{ icon: "01", title: "Wipe gently", text: "A soft, dry cloth after wear." }, { icon: "02", title: "Keep it dry", text: "Remove before swimming or bathing." }, { icon: "03", title: "Store separately", text: "A clean pouch, away from moisture." }].map(tip => <div key={tip.icon}><span>{tip.icon}</span><h2>{tip.title}</h2><p>{tip.text}</p></div>)}</div>}
        {page.kind === "sizing" && <div className={styles.sizing}><Image src="/woo-home/sizing-tool.png" width={112} height={112} alt="Bracelet link adjustment tool"/><div><h2>A little adjustment. A better fit.</h2><p>Check the pin direction and tool compatibility for your bracelet before you begin.</p></div></div>}
        {page.kind === "about" && <div className={styles.brandPanel}><span>VITA<span>CRUX</span></span><p>Warm metal. Individual character. Everyday faith.</p><Link href="/collections">Explore the collection ↗</Link></div>}
        {page.sections.length > 2 && <nav className={styles.onPage} aria-label="On this page"><span>ON THIS PAGE</span>{page.sections.map(section => <a key={section.id} href={`#${section.id}`}>{section.title}</a>)}</nav>}
        {page.kind === "faq" && <HelpQuestions/>}
        {page.kind === "sitemap" && <div className={styles.siteMap}><section><h2>Shop</h2>{[["/", "Home"], ["/collections", "All collections"], ["/collections/men", "Men"], ["/collections/women", "Women"], ["/collections/copper-magnetic-bracelets", "Magnetic bracelets"], ["/collections/rosaries", "Rosaries"], ["/collections/faith-collection", "Faith collection"], ["/pages/how-to-pray-the-rosary", "How to pray the Rosary"], ["/blog", "Journal"]].map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</section><section><h2>Help & information</h2>{supportLinks.map(([key, label]) => <Link href={`/pages/${key}`} key={key}>{label}</Link>)}</section></div>}
        <div className={styles.prose}>{page.sections.map(section => <section id={section.id} key={section.id}><h2>{section.title}</h2><p>{section.text}</p>{section.more?.map(text => <p key={text}>{text}</p>)}{section.bullets && <ul>{section.bullets.map(text => <li key={text}>{text}</li>)}</ul>}{section.links && <p className={styles.sectionLinks}>{section.links.map(link => <Link key={link.href} href={link.href}>{link.label} →</Link>)}</p>}</section>)}</div>
        {showSource && <p className={styles.source}>Further reading: <a href="https://www.nccih.nih.gov/health/magnets-for-pain-what-you-need-to-know" target="_blank" rel="noopener noreferrer">NCCIH — Magnets for Pain: What You Need To Know ↗</a></p>}
        {page.action && <div className={styles.action}><h2>Let’s talk.</h2><p>Include the relevant product or order details so we can help.</p><a href={`mailto:service@vitacrux.com?subject=${encodeURIComponent(page.action.subject)}`}>{page.action.label} ↗</a><small>Opens your email application.</small></div>}
        <div className={styles.related}><Link href="/pages/care-instructions">Care for your jewelry ↗</Link><Link href="/pages/resize-bracelet">Find your fit ↗</Link><Link href="/pages/contact-us">Contact our team ↗</Link></div>
      </article>
    </div>
  </main></>
}
