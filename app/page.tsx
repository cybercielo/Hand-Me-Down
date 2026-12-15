"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Listing = {
  id: string;
  title: string;
  price_cents: number;
  size: string;
  condition: string;
  category: string;
  image_path: string | null;
};

export default function Home() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("listings")
      .select("id,title,price_cents,size,condition,category,image_path")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setItems((data as Listing[]) ?? []);
        setLoading(false);
      });
  }, []);

  function photoUrl(path: string) {
    return supabase.storage.from("listing-photos").getPublicUrl(path).data.publicUrl;
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Hand-Me-Down</h1>
        <nav className="flex gap-4">
          <Link href="/sell" className="underline">Sell</Link>
          <Link href="/login" className="underline">Log in</Link>
        </nav>
      </header>

      {loading && <p>Loading…</p>}
      {!loading && items.length === 0 && <p>No listings yet. Be the first to sell something!</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {items.map((item) => (
          <div key={item.id} className="overflow-hidden rounded border">
            <div className="aspect-[5/6] bg-gray-200">
              {item.image_path && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl(item.image_path)} alt={item.title} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="p-3">
              <div className="flex justify-between">
                <span className="font-bold">${(item.price_cents / 100).toFixed(2)}</span>
                <span className="text-sm opacity-70">Size {item.size}</span>
              </div>
              <div className="truncate">{item.title}</div>
              <div className="text-sm opacity-70">{item.condition}</div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}