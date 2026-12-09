"use client";
import { useEffect, useState } from "react";
import { syncPendingBills } from "@/lib/sync";
export default function SyncStatus() {
  const [online,setOnline]=useState(true); const [message,setMessage]=useState("Ready");
  useEffect(()=>{
    const update=()=>setOnline(navigator.onLine);
    const onOnline=async()=>{setOnline(true);setMessage("Syncing…");try{const r=await syncPendingBills();setMessage(`Synced ${r.synced} bill(s)`);}catch{setMessage("Sync failed; will retry.");}};
    const onOffline=()=>{setOnline(false);setMessage("Offline. Bills will sync later.");};
    update(); window.addEventListener("online",onOnline);window.addEventListener("offline",onOffline);onOnline().catch(()=>setMessage("Sync failed; will retry."));
    return()=>{window.removeEventListener("online",onOnline);window.removeEventListener("offline",onOffline);};
  },[]);
  return <div className="text-xs text-slate-600"><span className={online?"text-green-700":"text-amber-700"}>● {online?"Online":"Offline"}</span> · {message}</div>;
}
