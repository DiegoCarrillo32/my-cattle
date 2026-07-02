import { getSupabase } from "@/lib/supabase/client";
import { demoDb } from "@/lib/demo/store";
import type { Birth, ExternalSire, Mating, MatingMethod, MatingResult } from "@/lib/types";

export async function listMatings(): Promise<Mating[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb.matings];
  const { data, error } = await sb
    .from("mating")
    .select("id, dam_id, sire_id, external_sire, method, service_date, result");
  if (error) throw error;
  return data.map((r) => ({
    id: r.id,
    damId: r.dam_id,
    sireId: r.sire_id,
    externalSire: r.external_sire,
    method: r.method,
    serviceDate: r.service_date,
    result: r.result,
  }));
}

export async function createMating(input: {
  damId: string;
  sireId: string | null;
  externalSire: ExternalSire | null;
  method: MatingMethod;
  serviceDate: string;
  result: MatingResult;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb.matings.push({ id: demoDb.genId(), ...input });
    return;
  }
  const { error } = await sb.from("mating").insert({
    dam_id: input.damId,
    sire_id: input.sireId,
    external_sire: input.externalSire,
    method: input.method,
    service_date: input.serviceDate,
    result: input.result,
  });
  if (error) throw error;
}

export async function listBirths(): Promise<Birth[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb.births];
  const { data, error } = await sb.from("birth").select("id, animal_id, mating_id, farm_id, date");
  if (error) throw error;
  return data.map((r) => ({
    id: r.id,
    animalId: r.animal_id,
    matingId: r.mating_id,
    farmId: r.farm_id,
    date: r.date,
  }));
}

export async function createBirth(input: {
  animalId: string;
  matingId: string | null;
  farmId: string;
  date: string;
}): Promise<void> {
  const sb = getSupabase();
  if (!sb) {
    demoDb.births.push({ id: demoDb.genId(), ...input });
    return;
  }
  const { error } = await sb.from("birth").insert({
    animal_id: input.animalId,
    mating_id: input.matingId,
    farm_id: input.farmId,
    date: input.date,
  });
  if (error) throw error;
}
