import { getSupabase } from "@/lib/supabase/client";
import { demoDb } from "@/lib/demo/store";
import type { Farm } from "@/lib/types";

export async function listFarms(): Promise<Farm[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb.farms];
  const { data, error } = await sb.from("farm").select("id, name, location, role").order("created_at");
  if (error) throw error;
  return data as Farm[];
}

export async function createFarm(input: { name: string; location: string; role: string }): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb.farms.push({ id: demoDb.genId(), name: input.name, location: input.location, role: input.role });
    return;
  }
  const { error } = await sb.from("farm").insert(input);
  if (error) throw error;
}
