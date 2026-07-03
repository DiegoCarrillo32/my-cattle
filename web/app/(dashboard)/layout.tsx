"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MobileTabBar, Sidebar } from "@/components/shell";
import { useSession } from "@/lib/session";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { ready, signedIn } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (ready && !signedIn) router.replace("/login");
  }, [ready, signedIn, router]);

  if (!ready || !signedIn) return null;

  return (
    <div className="cms-app">
      <Sidebar />
      {children}
      <MobileTabBar />
    </div>
  );
}
