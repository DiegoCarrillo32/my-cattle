"use client";

// Session context. With Supabase configured this wraps Supabase Auth (the
// user's JWT feeds RLS); in demo mode a local flag simulates the session.

import React, { createContext, useContext, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { demoAccount, demoUser } from "@/lib/demo/store";

interface Session {
  ready: boolean;
  signedIn: boolean;
  account: { name: string };
  user: { name: string; role: string };
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => void;
}

const SessionContext = createContext<Session>({
  ready: false,
  signedIn: false,
  account: demoAccount,
  user: demoUser,
  signIn: async () => null,
  signOut: () => {},
});

const DEMO_FLAG = "cms-demo-session";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [user, setUser] = useState(demoUser);
  const [account, setAccount] = useState(demoAccount);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setSignedIn(window.localStorage.getItem(DEMO_FLAG) === "1");
      setReady(true);
      return;
    }

    const loadAccount = async () => {
      const { data } = await sb
        .from("account_member")
        .select("account:account(name)")
        .limit(1)
        .maybeSingle();
      const row = data as unknown as { account: { name: string } | null } | null;
      if (row?.account) setAccount({ name: row.account.name });
    };

    sb.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
      if (data.session?.user?.email) setUser({ name: data.session.user.email, role: "" });
      if (data.session) loadAccount();
      setReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
      setSignedIn(!!session);
      if (session?.user?.email) setUser({ name: session.user.email, role: "" });
      if (session) loadAccount();
      else setAccount(demoAccount);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string): Promise<string | null> => {
    const sb = getSupabase();
    if (!sb) {
      window.localStorage.setItem(DEMO_FLAG, "1");
      setSignedIn(true);
      return null;
    }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return error.message;
    return null;
  };

  const signOut = () => {
    const sb = getSupabase();
    if (sb) sb.auth.signOut();
    window.localStorage.removeItem(DEMO_FLAG);
    setSignedIn(false);
  };

  return (
    <SessionContext.Provider value={{ ready, signedIn, account, user, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => useContext(SessionContext);
