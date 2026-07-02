import { getSupabase } from "@/lib/supabase/client";
import { demoDb } from "@/lib/demo/store";
import type { HealthEvent, HealthEventType } from "@/lib/types";

export async function listHealthEvents(): Promise<HealthEvent[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb.healthEvents];
  const { data, error } = await sb.from("health_event").select("id, animal_id, type, product, date");
  if (error) throw error;
  return data.map((r) => ({ id: r.id, animalId: r.animal_id, type: r.type, product: r.product, date: r.date }));
}

export async function createHealthEvent(input: {
  animalId: string;
  type: HealthEventType;
  product: string;
  date: string;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb.healthEvents.push({ id: demoDb.genId(), ...input });
    return;
  }
  const { error } = await sb.from("health_event").insert({
    animal_id: input.animalId,
    type: input.type,
    product: input.product,
    date: input.date,
  });
  if (error) throw error;
}
