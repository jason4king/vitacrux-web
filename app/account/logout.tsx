"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function AccountLogout({ className }: { className?: string }) {
  const [busy,setBusy]=useState(false); const router=useRouter()
  return <button type="button" className={className} disabled={busy} onClick={async()=>{setBusy(true);try{await fetch("/api/account/logout",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"})}finally{router.replace("/account/login");router.refresh()}}}>{busy?"Signing out…":"Sign out"}</button>
}
