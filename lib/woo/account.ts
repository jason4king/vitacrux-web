import "server-only"
import { cookies } from "next/headers"
export const accountCookie = "vitacrux_customer"
export type Customer = { id: number; email: string; name: string; firstName?: string; lastName?: string; registered?: string }
export type CustomerAddress = { firstName: string; lastName: string; company: string; address1: string; address2: string; city: string; state: string; postcode: string; country: string; phone: string; name: string; hasAddress: boolean }
export type CustomerOrder = { id: number; number: string; status: string; date: string; total: string; currency: string; items: { name: string; quantity: number; image?: string | null }[] }
export type OrderTracking = { carrier: string; number: string; url: string; shippedDate: string }
export type CustomerOrderDetail = Omit<CustomerOrder, "items"> & { items: { name: string; quantity: number; image?: string | null }[]; tracking: OrderTracking | null }
export type AccountOrders = { orders: CustomerOrder[]; orderCount: number; page: number; pages: number }
export type AccountOverview = { user: Customer; orderCount: number; orders: CustomerOrder[]; addresses: { billing: CustomerAddress; shipping: CustomerAddress } }
export class AccountError extends Error { constructor(message: string, public status: number) { super(message) } }
export async function accountRequest(action: string, body: Record<string, unknown>, client = "local") {
  const endpoint = new URL(process.env.WOO_GRAPHQL_ENDPOINT ?? "")
  const key = process.env.WOO_ACCOUNT_BRIDGE_KEY
  if (!key || key.length < 64 || !["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname) || !["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new AccountError("Account service is not configured.", 503)
  endpoint.pathname = `/wp-json/vitacrux-local/v1/account/${action}`
  const response = await fetch(endpoint, { method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000), headers: { "Content-Type": "application/json", "X-Vitacrux-Key": key, "X-Vitacrux-Client": client }, body: JSON.stringify(body) })
  const data = await response.json()
  if (!response.ok) throw new AccountError(typeof data.message === "string" ? data.message : "Account request failed.", response.status)
  return data as { user?: Customer; session?: string; expires?: number; ok?: boolean; orderCount?: number; orders?: CustomerOrder[]; page?: number; pages?: number; order?: CustomerOrderDetail; addresses?: AccountOverview["addresses"] }
}
export async function currentCustomerOrder(orderId: number): Promise<CustomerOrderDetail | null> {
  const session = (await cookies()).get(accountCookie)?.value
  if (!session) return null
  try {
    return (await accountRequest("order-detail", { session, orderId })).order ?? null
  } catch (error) {
    if (error instanceof AccountError && error.status === 404) return null
    throw error
  }
}
export async function currentAccountOverview(): Promise<AccountOverview | null> {
  const session = (await cookies()).get(accountCookie)?.value
  if (!session) return null
  try {
    const data = await accountRequest("overview", { session })
    if (!data.user || !data.addresses || !Array.isArray(data.orders)) return null
    return { user: data.user, addresses: data.addresses, orders: data.orders, orderCount: data.orderCount ?? data.orders.length }
  } catch (error) {
    if (error instanceof AccountError && error.status === 401) return null
    throw error
  }
}
/** One page (10 orders, newest first) of the signed-in customer's order history. */
export async function currentAccountOrders(page: number): Promise<AccountOrders | null> {
  const session = (await cookies()).get(accountCookie)?.value
  if (!session) return null
  try {
    const data = await accountRequest("orders", { session, page })
    if (!Array.isArray(data.orders)) return null
    return { orders: data.orders, orderCount: data.orderCount ?? data.orders.length, page: data.page ?? page, pages: data.pages ?? 1 }
  } catch (error) {
    if (error instanceof AccountError && error.status === 401) return null
    throw error
  }
}
export async function currentCustomer() {
  const session = (await cookies()).get(accountCookie)?.value
  if (!session) return null
  try { return (await accountRequest("session", { session })).user ?? null } catch (error) {
    if (error instanceof AccountError && error.status === 401) return null
    throw error
  }
}
