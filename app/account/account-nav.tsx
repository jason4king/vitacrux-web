import Link from "next/link"
import styles from "./account.module.css"

const links = [
  ["Overview", "/account"],
  ["Order history", "/account/orders"],
  ["Addresses", "/account/addresses"],
  ["Account details", "/account/details"],
  ["My cart", "/cart"],
] as const

export default function AccountNav({ active }: { active: (typeof links)[number][1] }) {
  return <nav className={styles.accountNav} aria-label="Account sections">
    {links.map(([label, href]) => <Link key={href} href={href} aria-current={active === href ? "page" : undefined}>{label}</Link>)}
  </nav>
}
