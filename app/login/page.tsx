"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    setMessage(error ? error.message : "Account created! Check your email if it asks you to confirm.");
  }

  async function logIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setMessage(error ? error.message : "Logged in!");
  }

  async function logOut() {
    await supabase.auth.signOut();
    setMessage("Logged out.");
  }

  return (
    <main className="mx-auto max-w-sm p-8 space-y-4">
      <h1 className="text-2xl font-bold">Hand-Me-Down</h1>
      {userEmail ? (
        <>
          <p>Signed in as {userEmail}</p>
          <button onClick={logOut} className="rounded border px-4 py-2">Log out</button>
        </>
      ) : (
        <>
          <input className="w-full rounded border p-2 text-black" type="email" placeholder="Email"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="w-full rounded border p-2 text-black" type="password" placeholder="Password"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="flex gap-2">
            <button onClick={logIn} className="rounded bg-black px-4 py-2 text-white">Log in</button>
            <button onClick={signUp} className="rounded border px-4 py-2">Sign up</button>
          </div>
        </>
      )}
      {message && <p className="text-sm">{message}</p>}
    </main>
  );
}