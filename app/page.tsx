import CopperHome from "@/components/home/copper-home"
import { readHomeProducts } from "@/lib/woo/home-products"

export default async function HomePage() {
  return <CopperHome products={await readHomeProducts()} />
}
