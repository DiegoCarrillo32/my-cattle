import { getSupabase } from "@/lib/supabase/client";
import { demoDb } from "@/lib/demo/store";
import type { Transaction, TransactionType } from "@/lib/types";

export async function listTransactions(): Promise<Transaction[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb.transactions];
  const { data, error } = await sb.from("transaction").select("id, animal_id, type, date, price");
  if (error) throw error;
  return data.map((r) => ({ id: r.id, animalId: r.animal_id, type: r.type, date: r.date, price: Number(r.price) }));
}

export async function createTransaction(input: {
  animalId: string;
  type: TransactionType;
  date: string;
  price: number;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb.transactions.push({ id: demoDb.genId(), ...input });
    if (input.type === "sale") {
      const a = demoDb.animals.find((x) => x.id === input.animalId);
      if (a) a.status = "sold";
    }
    return;
  }
  const { error } = await sb.from("transaction").insert({
    animal_id: input.animalId,
    type: input.type,
    date: input.date,
    price: input.price,
  });
  if (error) throw error;
  if (input.type === "sale") {
    const { error: e2 } = await sb.from("animal").update({ status: "sold" }).eq("id", input.animalId);
    if (e2) throw e2;
  }
}
