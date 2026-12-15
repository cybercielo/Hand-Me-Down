"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const CATEGORIES = ["Tees", "Hoodies", "Jackets", "Jeans", "Dresses", "Other"];
const SIZES = ["XS", "S", "M", "L", "XL"];
const CONDITIONS = ["New with tags", "Like new", "Good", "Worn"];

export default function SellPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [size, setSize] = useState("M");
  const [condition, setCondition] = useState("Good");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setChecking(false);
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage("");

    const dollars = Number(price);
    if (!title.trim()) return setMessage("Please add a title.");
    if (!Number.isFinite(dollars) || dollars < 1 || dollars > 9999)
      return setMessage("Price must be between $1 and $9,999.");
    if (file && !file.type.startsWith("image/"))
      return setMessage("The photo must be an image file.");
    if (file && file.size > 5 * 1024 * 1024)
      return setMessage("The photo must be under 5 MB.");

    setBusy(true);

    let imagePath: string | null = null;
    if (file) {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      imagePath = `${userId}/${crypto.randomUUID()}.${ext || "jpg"}`;
      const { error: uploadError } = await supabase.storage
        .from("listing-photos")
        .upload(imagePath, file, { contentType: file.type });
      if (uploadError) {
        setBusy(false);
        return setMessage("Photo upload failed: " + uploadError.message);
      }
    }

    const { error } = await supabase.from("listings").insert({
      title: title.trim(),
      description: description.trim() || null,
      price_cents: Math.round(dollars * 100),
      category,
      size,
      condition,
      image_path: imagePath,
    });

    setBusy(false);
    if (error) return setMessage("Couldn't save your listing: " + error.message);

    setDone(true);
    setTitle("");
    setPrice("");
    setDescription("");
    setFile(null);
  }

  if (checking) return <main className="p-8">Loading…</main>;

  if (!userId)
    return (
      <main className="mx-auto max-w-md space-y-4 p-8">
        <h1 className="text-2xl font-bold">Sell an item</h1>
        <p>You need to be logged in to sell.</p>
        <Link href="/login" className="underline">Go to log in</Link>
      </main>
    );

  const field = "w-full rounded border p-2 text-black";

  return (
    <main className="mx-auto max-w-md space-y-4 p-8">
      <h1 className="text-2xl font-bold">Sell an item</h1>

      {done && (
        <p className="rounded border p-3">
          Listed! <Link href="/" className="underline">See it in the feed</Link> or add another below.
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <input className={field} placeholder="Title" maxLength={60}
          value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className={field} type="number" min="1" max="9999" step="1" placeholder="Price (USD)"
          value={price} onChange={(e) => setPrice(e.target.value)} />
        <select className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <div className="flex gap-2">
          <select className={field} value={size} onChange={(e) => setSize(e.target.value)}>
            {SIZES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className={field} value={condition} onChange={(e) => setCondition(e.target.value)}>
            {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <textarea className={field} rows={3} maxLength={300} placeholder="Description (fit, flaws, measurements)"
          value={description} onChange={(e) => setDescription(e.target.value)} />
        <div>
          <label className="mb-1 block text-sm">Photo (optional, under 5 MB)</label>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </div>
        <button disabled={busy} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
          {busy ? "Posting…" : "Post listing"}
        </button>
      </form>

      {message && <p className="text-sm text-red-500">{message}</p>}
    </main>
  );
}