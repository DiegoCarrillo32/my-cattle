import { getSupabase } from "@/lib/supabase/client";
import { demoDb } from "@/lib/demo/store";
import type { Animal, Sex } from "@/lib/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
function fromRow(r: any): Animal {
  return {
    id: r.id,
    tag: r.tag,
    sex: r.sex,
    entryDate: r.entry_date,
    entryWeight: Number(r.entry_weight),
    currentWeight: r.current_weight === null ? null : Number(r.current_weight),
    origin: r.origin,
    status: r.status,
    farmId: r.farm_id,
    sireId: r.sire_id,
    damId: r.dam_id,
    sireBreed: r.sire_breed,
    damBreed: r.dam_breed,
    breedComposition: r.breed_composition,
  };
}

export async function listAnimals(): Promise<Animal[]> {
  const sb = getSupabase();
  if (!sb) return [...demoDb.animals];
  const { data, error } = await sb.from("animal").select("*").order("created_at");
  if (error) throw error;
  return data.map(fromRow);
}

export interface NewAnimalInput {
  tag: string;
  sex: Sex;
  entryDate: string;
  entryWeight: number;
  origin: "purchased" | "born";
  farmId: string;
  sireId?: string | null;
  damId?: string | null;
  sireBreed?: string | null;
  damBreed?: string | null;
  breedComposition?: Record<string, number> | null;
}

export async function createAnimal(input: NewAnimalInput): Promise<string> {
  const sb = getSupabase();
  if (!sb) {
    const id = demoDb.genId();
    demoDb.animals.push({
      id,
      tag: input.tag,
      sex: input.sex,
      entryDate: input.entryDate,
      entryWeight: input.entryWeight,
      currentWeight: input.entryWeight,
      origin: input.origin,
      status: "active",
      farmId: input.farmId,
      sireId: input.sireId ?? null,
      damId: input.damId ?? null,
      sireBreed: input.sireBreed ?? null,
      damBreed: input.damBreed ?? null,
      breedComposition: input.breedComposition ?? null,
    });
    return id;
  }
  const { data, error } = await sb
    .from("animal")
    .insert({
      tag: input.tag,
      sex: input.sex,
      entry_date: input.entryDate,
      entry_weight: input.entryWeight,
      current_weight: input.entryWeight,
      origin: input.origin,
      status: "active",
      farm_id: input.farmId,
      sire_id: input.sireId ?? null,
      dam_id: input.damId ?? null,
      sire_breed: input.sireBreed ?? null,
      dam_breed: input.damBreed ?? null,
      breed_composition: input.breedComposition ?? null,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}
