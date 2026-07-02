import { getSupabase } from "@/lib/supabase/client";
import { demoDb } from "@/lib/demo/store";
import type { Movement } from "@/lib/types";

export async function listMovements(): Promise<Movement[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb.movements];
  const { data, error } = await sb.from("movement").select("id, animal_id, from_farm_id, to_farm_id, date");
  if (error) throw error;
  return data.map((r) => ({
    id: r.id,
    animalId: r.animal_id,
    fromFarmId: r.from_farm_id,
    toFarmId: r.to_farm_id,
    date: r.date,
  }));
}

// Rule §6.1-4: a transfer is an INSERT into movement + an update of the
// animal's current farm_id — never just the latter.
export async function transferAnimal(input: {
  animalId: string;
  fromFarmId: string;
  toFarmId: string;
  date: string;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb.movements.push({ id: demoDb.genId(), ...input });
    const a = demoDb.animals.find((x) => x.id === input.animalId);
    if (a) a.farmId = input.toFarmId;
    return;
  }
  const { error } = await sb.from("movement").insert({
    animal_id: input.animalId,
    from_farm_id: input.fromFarmId,
    to_farm_id: input.toFarmId,
    date: input.date,
  });
  if (error) throw error;
  const { error: e2 } = await sb.from("animal").update({ farm_id: input.toFarmId }).eq("id", input.animalId);
  if (e2) throw e2;
}
