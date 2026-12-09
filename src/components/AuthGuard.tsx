"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router=useRouter(), pathname=usePathname(); const [checked,setChecked]=useState(false);
  useEffect(()=>{let active=true;fetch('/api/auth/session',{cache:'no-store',credentials:'same-origin'}).then(async r=>({ok:r.ok,data:r.ok?await r.json():null})).then(({ok,data})=>{if(!active)return;if(!ok){router.replace('/login');return;}if(data.role==='user' && (pathname==='/dashboard'||pathname==='/reports')){router.replace('/billing');return;}setChecked(true);}).catch(()=>{if(active)router.replace('/login')});return()=>{active=false}},[pathname,router]);
  if(!checked)return <div className="p-8 text-center">Checking your session…</div>;return <>{children}</>;
}
