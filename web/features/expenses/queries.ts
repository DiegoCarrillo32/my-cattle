import { getSupabase } from "@/lib/supabase/client";
import { demoDb } from "@/lib/demo/store";
import type { Expense, ExpenseCategory } from "@/lib/types";

export async function listExpenses(): Promise<Expense[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb.expenses];
  const { data, error } = await sb.from("expense").select("id, farm_id, category, amount, date");
  if (error) throw error;
  return data.map((r) => ({
    id: r.id,
    farmId: r.farm_id,
    category: r.category,
    amount: Number(r.amount),
    date: r.date,
  }));
}

export async function createExpense(input: {
  farmId: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb.expenses.push({ id: demoDb.genId(), ...input });
    return;
  }
  const { error } = await sb.from("expense").insert({
    farm_id: input.farmId,
    category: input.category,
    amount: input.amount,
    date: input.date,
  });
  if (error) throw error;
}
