import type { Metadata } from "next"
import Link from "next/link"
import SiteHeader from "@/components/home/site-header"
import ProductListImage from "@/components/product-list-image"
import { readCollections } from "@/lib/woo/collections"
import { catalogPricePresentation } from "@/lib/woo/catalog"
import { productListImages } from "@/lib/woo/list-images"
import { spotlightFirst } from "@/lib/woo/spotlight"
import { jsonLdScript } from "@/lib/product-structured-data"
import { siteUrl } from "@/lib/site-url"
import RosaryDiagram from "./rosary-diagram"
import PrintButton from "./print-button"
import styles from "./rosary.module.css"

// Evergreen faith guide, written to be useful and linkable. The diagram is original
// (rosary-diagram.tsx) and the prayers are the traditional public-domain English texts.

const PATH = "/pages/how-to-pray-the-rosary"
const TITLE = "How to Pray the Rosary: Step-by-Step Guide"
const DESCRIPTION = "A simple, step-by-step guide to praying the Catholic Rosary, with a labeled rosary diagram, every prayer in full, and the Joyful, Sorrowful, Glorious and Luminous Mysteries by day of the week."
const UPDATED = "2026-12-19"

export const revalidate = 3600
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: `${TITLE} | Vitacrux`, description: DESCRIPTION, type: "article", url: PATH, siteName: "Vitacrux" },
}

const prayers = {
  sign: { name: "Sign of the Cross", text: ["In the name of the Father, and of the Son, and of the Holy Spirit. Amen."] },
  creed: { name: "Apostles’ Creed", text: ["I believe in God, the Father Almighty, Creator of heaven and earth; and in Jesus Christ, His only Son, our Lord; who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died, and was buried. He descended into hell; the third day He rose again from the dead; He ascended into heaven, and sits at the right hand of God, the Father Almighty; from thence He shall come to judge the living and the dead.", "I believe in the Holy Spirit, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen."] },
  ourFather: { name: "Our Father", text: ["Our Father, who art in heaven, hallowed be Thy name; Thy kingdom come; Thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen."] },
  hailMary: { name: "Hail Mary", text: ["Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen."] },
  gloryBe: { name: "Glory Be", text: ["Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen."] },
  fatima: { name: "Fatima Prayer", text: ["O my Jesus, forgive us our sins, save us from the fires of hell; lead all souls to Heaven, especially those in most need of Thy mercy."] },
  holyQueen: { name: "Hail, Holy Queen", text: ["Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.", "℣. Pray for us, O holy Mother of God.", "℟. That we may be made worthy of the promises of Christ."] },
  closing: { name: "Closing Prayer", text: ["Let us pray. O God, whose only-begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life; grant, we beseech Thee, that while meditating on these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen."] },
}
type PrayerKey = keyof typeof prayers

const steps: { title: string; text: string; prayers: PrayerKey[] }[] = [
  { title: "Hold the crucifix", text: "Make the Sign of the Cross, then pray the Apostles’ Creed.", prayers: ["sign", "creed"] },
  { title: "First large bead", text: "Pray the Our Father.", prayers: ["ourFather"] },
  { title: "Three small beads", text: "Pray a Hail Mary on each bead — traditionally for an increase in faith, hope and charity.", prayers: ["hailMary"] },
  { title: "On the chain", text: "Pray the Glory Be.", prayers: ["gloryBe"] },
  { title: "Next large bead", text: "Announce the first mystery (see the table below), then pray the Our Father.", prayers: ["ourFather"] },
  { title: "Ten small beads — one decade", text: "Pray a Hail Mary on each of the ten beads while you reflect on the mystery.", prayers: ["hailMary"] },
  { title: "After each decade", text: "Pray the Glory Be and, if you wish, the Fatima Prayer. On the next large bead, announce the next mystery and pray the Our Father. Repeat steps 6 and 7 until you have prayed all five decades.", prayers: ["gloryBe", "fatima"] },
  { title: "To close, at the centerpiece", text: "Pray the Hail, Holy Queen and the closing prayer, then end with the Sign of the Cross.", prayers: ["holyQueen", "closing", "sign"] },
]

const mysteries = [
  { name: "Joyful Mysteries", days: "Monday & Saturday", items: ["The Annunciation", "The Visitation", "The Nativity of Jesus", "The Presentation in the Temple", "The Finding of Jesus in the Temple"] },
  { name: "Sorrowful Mysteries", days: "Tuesday & Friday", items: ["The Agony in the Garden", "The Scourging at the Pillar", "The Crowning with Thorns", "The Carrying of the Cross", "The Crucifixion and Death of Jesus"] },
  { name: "Glorious Mysteries", days: "Wednesday & Sunday", items: ["The Resurrection", "The Ascension", "The Descent of the Holy Spirit", "The Assumption of Mary", "The Coronation of Mary as Queen of Heaven and Earth"] },
  { name: "Luminous Mysteries", days: "Thursday", items: ["The Baptism of Jesus in the Jordan", "The Wedding at Cana", "The Proclamation of the Kingdom of God", "The Transfiguration", "The Institution of the Eucharist"] },
]

const faqs = [
  { q: "How long does it take to pray the Rosary?", a: "Praying all five decades usually takes about 15 to 20 minutes. If you are short on time, you can pray a single decade — one Our Father, ten Hail Marys and a Glory Be." },
  { q: "Which mysteries should I pray today?", a: "Many Catholics follow the weekly pattern in the table above: Joyful on Monday and Saturday, Sorrowful on Tuesday and Friday, Glorious on Wednesday and Sunday, and Luminous on Thursday. You are always free to choose the mysteries that speak to you." },
  { q: "Do I need a rosary to pray the Rosary?", a: "No. The beads simply help you keep count so you can focus on prayer. You can count on your fingers, although many people find that holding a rosary helps them stay present." },
  { q: "What is a decade?", a: "A decade is one set of ten Hail Marys, begun with an Our Father and ended with a Glory Be. A standard rosary has five decades." },
]

export default async function RosaryGuidePage() {
  const collections = await readCollections().catch(() => null)
  const rosaries = spotlightFirst(collections?.find(collection => collection.slug === "rosaries")?.products.nodes ?? []).filter(product => product.slug).slice(0, 3)
  const url = new URL(PATH, siteUrl).href
  const structured = [
    { "@context": "https://schema.org", "@type": "Article", headline: TITLE, description: DESCRIPTION, url, mainEntityOfPage: url, datePublished: UPDATED, dateModified: UPDATED, author: { "@type": "Organization", name: "Vitacrux", url: siteUrl.href }, publisher: { "@type": "Organization", name: "Vitacrux", url: siteUrl.href } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(item => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: siteUrl.href }, { "@type": "ListItem", position: 2, name: "Rosaries", item: new URL("/collections/rosaries", siteUrl).href }, { "@type": "ListItem", position: 3, name: "How to Pray the Rosary", item: url }] },
  ]
  return <><SiteHeader/><main className={styles.page}>
    {/* The site header and footer are not part of the printed guide. */}
    <style media="print">{"header, footer { display: none !important; }"}</style>
    {structured.map((data, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }}/>)}
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/collections/rosaries">Rosaries</Link><span>/</span><span aria-current="page">How to pray the Rosary</span></nav>
    <header className={styles.heading}>
      <p className={styles.eyebrow}>A FAITH GUIDE FROM VITACRUX</p>
      <h1>How to Pray the <em>Rosary</em></h1>
      <p>The Rosary is a prayer of the heart: a quiet walk through the life of Jesus, bead by bead. This guide shows where each prayer goes, gives every prayer in full, and lists the mysteries for each day of the week.</p>
      <PrintButton className={styles.print}/>
    </header>

    <section className={styles.overview} aria-labelledby="steps-title">
      <figure className={styles.diagram}><RosaryDiagram/><figcaption>Follow the numbers: start at the crucifix and move up the pendant, then around the loop.</figcaption></figure>
      <div>
        <h2 id="steps-title">The Rosary, step by step</h2>
        <ol className={styles.steps}>{steps.map((step, index) => <li key={step.title}><span className={styles.stepNumber}>{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p><p className={styles.prayerLinks}>{step.prayers.map(key => <a key={key} href={`#prayer-${key}`}>{prayers[key].name}</a>)}</p></div></li>)}</ol>
      </div>
    </section>

    <section className={styles.mysteries} aria-labelledby="mysteries-title">
      <h2 id="mysteries-title">The mysteries of the Rosary</h2>
      <p>Each decade is prayed while reflecting on one mystery — an event in the life of Jesus or Mary. There are four sets of five mysteries.</p>
      <div className={styles.mysteryGrid}>{mysteries.map(set => <article key={set.name}><h3>{set.name}</h3><p className={styles.days}>{set.days}</p><ol>{set.items.map(item => <li key={item}>{item}</li>)}</ol></article>)}</div>
    </section>

    <section className={styles.prayers} aria-labelledby="prayers-title">
      <h2 id="prayers-title">The prayers of the Rosary</h2>
      <div className={styles.prayerGrid}>{(Object.keys(prayers) as PrayerKey[]).map(key => <article key={key} id={`prayer-${key}`}><h3>{prayers[key].name}</h3>{prayers[key].text.map(line => <p key={line}>{line}</p>)}</article>)}</div>
    </section>

    <section className={styles.faq} aria-labelledby="faq-title">
      <h2 id="faq-title">Common questions</h2>
      {faqs.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}
    </section>

    {rosaries.length > 0 && <section className={styles.shop} aria-labelledby="shop-title">
      <p className={styles.eyebrow}>PRAY WITH A ROSARY YOU’LL CARRY EVERY DAY</p>
      <h2 id="shop-title">Vitacrux rosaries</h2>
      <div className={styles.shopGrid}>{rosaries.map(product => {
        const { primary, secondary } = productListImages(product), price = catalogPricePresentation(product)
        return <Link key={product.databaseId} href={`/products/${product.slug}`} className={styles.card}><span className={styles.visual}>{primary && <ProductListImage src={primary} secondarySrc={secondary} alt={product.image?.altText || product.name || "Rosary"} sizes="(max-width:700px) 90vw,30vw"/>}</span><h3>{product.name}</h3><p>{price.from && <small>From </small>}<strong>{price.current}</strong>{price.original && <del>{price.original}</del>}</p></Link>
      })}</div>
      <Link href="/collections/rosaries" className={styles.shopAll}>Shop all rosaries →</Link>
    </section>}
  </main></>
}
