// In-memory demo dataset used when Supabase is not configured.
// Free text (farm names, products, tags) is user-entered data and stays as-is;
// every enum value is a canonical English key (§2.5).

import type {
  Animal, Birth, Expense, Farm, HealthEvent, Mating, Movement, Transaction,
} from "@/lib/types";

const genId = () => "d-" + Math.random().toString(36).slice(2, 10);

export const demoAccount = { name: "Grupo Ganadero El Progreso" };
export const demoUser = { name: "Marisol Ferreyra", role: "Administradora" };

export const farms: Farm[] = [
  { id: "farm-1", name: "Rancho La Esperanza", location: "Corrientes", role: "Engorde / Recría" },
  { id: "farm-2", name: "Estancia Santa Clara", location: "Entre Ríos", role: "Cría / Reproducción" },
];

export const animals: Animal[] = [
  { id: "A-2001", tag: "T-500", sex: "male", entryDate: "2024-02-10", entryWeight: 260, currentWeight: 720, origin: "purchased", status: "active", farmId: "farm-2", sireId: null, damId: null, sireBreed: "Angus", damBreed: "Angus", breedComposition: { Angus: 100 } },
  { id: "A-1001", tag: "AR-1042", sex: "male", entryDate: "2025-11-02", entryWeight: 210, currentWeight: 380, origin: "purchased", status: "active", farmId: "farm-1", sireId: null, damId: null, sireBreed: "Angus", damBreed: "Brahman", breedComposition: { Angus: 50, Brahman: 50 } },
  { id: "A-1002", tag: "AR-0871", sex: "female", entryDate: "2025-09-15", entryWeight: 190, currentWeight: 410, origin: "purchased", status: "active", farmId: "farm-2", sireId: null, damId: null, sireBreed: "Brahman", damBreed: "Brahman", breedComposition: { Brahman: 100 } },
  { id: "A-1003", tag: "AR-0654", sex: "male", entryDate: "2025-06-01", entryWeight: 220, currentWeight: 460, origin: "purchased", status: "sold", farmId: "farm-1", sireId: null, damId: null, sireBreed: "Nelore", damBreed: "Nelore", breedComposition: { Nelore: 100 } },
  { id: "A-1004", tag: "AR-1201", sex: "female", entryDate: "2026-01-10", entryWeight: 32, currentWeight: 95, origin: "born", status: "active", farmId: "farm-2", sireId: "A-2001", damId: "A-1002", sireBreed: null, damBreed: null, breedComposition: { Angus: 50, Brahman: 50 } },
  { id: "A-1005", tag: "AR-1256", sex: "male", entryDate: "2026-04-28", entryWeight: 34, currentWeight: 68, origin: "born", status: "active", farmId: "farm-2", sireId: null, damId: "A-1002", sireBreed: "Braford (IA)", damBreed: null, breedComposition: { Braford: 50, Brahman: 50 } },
  { id: "A-1006", tag: "AR-0932", sex: "female", entryDate: "2025-08-20", entryWeight: 205, currentWeight: 395, origin: "purchased", status: "active", farmId: "farm-1", sireId: null, damId: null, sireBreed: "Braford", damBreed: "Braford", breedComposition: { Braford: 100 } },
  { id: "A-1007", tag: "AR-0512", sex: "male", entryDate: "2025-05-14", entryWeight: 230, currentWeight: 340, origin: "purchased", status: "dead", farmId: "farm-1", sireId: null, damId: null, sireBreed: "Angus", damBreed: "Angus", breedComposition: { Angus: 100 } },
  { id: "A-1008", tag: "AR-0788", sex: "female", entryDate: "2025-07-02", entryWeight: 200, currentWeight: 420, origin: "purchased", status: "active", farmId: "farm-2", sireId: null, damId: null, sireBreed: "Nelore", damBreed: "Nelore", breedComposition: { Nelore: 100 } },
  { id: "A-1009", tag: "AR-1178", sex: "male", entryDate: "2026-02-14", entryWeight: 30, currentWeight: 88, origin: "born", status: "active", farmId: "farm-2", sireId: "A-2001", damId: "A-1008", sireBreed: null, damBreed: null, breedComposition: { Angus: 50, Nelore: 50 } },
  { id: "A-1010", tag: "AR-0999", sex: "female", entryDate: "2025-10-05", entryWeight: 215, currentWeight: 405, origin: "purchased", status: "active", farmId: "farm-1", sireId: null, damId: null, sireBreed: "Brangus", damBreed: "Brangus", breedComposition: { Brangus: 100 } },
  { id: "A-1011", tag: "AR-0345", sex: "male", entryDate: "2025-12-18", entryWeight: 240, currentWeight: 410, origin: "purchased", status: "active", farmId: "farm-1", sireId: null, damId: null, sireBreed: "Brahman", damBreed: "Brahman", breedComposition: { Brahman: 100 } },
  { id: "A-1012", tag: "AR-0410", sex: "male", entryDate: "2025-08-01", entryWeight: 225, currentWeight: 480, origin: "purchased", status: "sold", farmId: "farm-1", sireId: null, damId: null, sireBreed: "Angus", damBreed: "Angus", breedComposition: { Angus: 100 } },
  { id: "A-1013", tag: "AR-0455", sex: "male", entryDate: "2025-09-01", entryWeight: 230, currentWeight: 470, origin: "purchased", status: "sold", farmId: "farm-1", sireId: null, damId: null, sireBreed: "Brangus", damBreed: "Brangus", breedComposition: { Brangus: 100 } },
];

export const transactions: Transaction[] = [
  { id: "TX-01", animalId: "A-2001", type: "purchase", date: "2024-02-10", price: 980000 },
  { id: "TX-02", animalId: "A-1001", type: "purchase", date: "2025-11-02", price: 410000 },
  { id: "TX-03", animalId: "A-1002", type: "purchase", date: "2025-09-15", price: 360000 },
  { id: "TX-04", animalId: "A-1003", type: "purchase", date: "2025-06-01", price: 430000 },
  { id: "TX-05", animalId: "A-1003", type: "sale", date: "2026-05-18", price: 890000 },
  { id: "TX-06", animalId: "A-1006", type: "purchase", date: "2025-08-20", price: 400000 },
  { id: "TX-07", animalId: "A-1007", type: "purchase", date: "2025-05-14", price: 380000 },
  { id: "TX-08", animalId: "A-1008", type: "purchase", date: "2025-07-02", price: 395000 },
  { id: "TX-09", animalId: "A-1010", type: "purchase", date: "2025-10-05", price: 415000 },
  { id: "TX-10", animalId: "A-1011", type: "purchase", date: "2025-12-18", price: 420000 },
  { id: "TX-11", animalId: "A-1012", type: "purchase", date: "2025-08-01", price: 400000 },
  { id: "TX-12", animalId: "A-1012", type: "sale", date: "2026-02-20", price: 820000 },
  { id: "TX-13", animalId: "A-1013", type: "purchase", date: "2025-09-01", price: 420000 },
  { id: "TX-14", animalId: "A-1013", type: "sale", date: "2026-04-10", price: 860000 },
];

export const healthEvents: HealthEvent[] = [
  { id: "HE-01", animalId: "A-1001", type: "vaccine", product: "Aftosa", date: "2025-11-05" },
  { id: "HE-02", animalId: "A-1001", type: "deworming", product: "Ivermectina 1%", date: "2026-02-01" },
  { id: "HE-03", animalId: "A-1002", type: "vaccine", product: "Brucelosis", date: "2025-09-20" },
  { id: "HE-04", animalId: "A-1006", type: "vaccine", product: "Clostridial 8 vías", date: "2025-08-25" },
  { id: "HE-05", animalId: "A-1008", type: "vaccine", product: "Aftosa", date: "2025-07-10" },
  { id: "HE-06", animalId: "A-1010", type: "deworming", product: "Ivermectina 1%", date: "2026-03-02" },
  { id: "HE-07", animalId: "A-1011", type: "vaccine", product: "Clostridial 8 vías", date: "2026-01-05" },
  { id: "HE-08", animalId: "A-1004", type: "vaccine", product: "Aftosa (refuerzo)", date: "2026-04-15" },
  { id: "HE-09", animalId: "A-1009", type: "other", product: "Cura de ombligo", date: "2026-02-16" },
];

export const movements: Movement[] = [
  { id: "MV-01", animalId: "A-1006", fromFarmId: "farm-2", toFarmId: "farm-1", date: "2025-08-22" },
  { id: "MV-02", animalId: "A-1011", fromFarmId: "farm-2", toFarmId: "farm-1", date: "2025-12-20" },
];

export const matings: Mating[] = [
  { id: "M-01", damId: "A-1002", sireId: "A-2001", externalSire: null, method: "natural", serviceDate: "2025-04-02", result: "pregnant" },
  { id: "M-02", damId: "A-1002", sireId: null, externalSire: { name: "Braford BR-224", breed: "Braford" }, method: "artificial_insemination", serviceDate: "2025-07-20", result: "pregnant" },
  { id: "M-03", damId: "A-1008", sireId: "A-2001", externalSire: null, method: "natural", serviceDate: "2025-05-10", result: "pregnant" },
  { id: "M-04", damId: "A-1010", sireId: null, externalSire: { name: "Angus AN-118", breed: "Angus" }, method: "artificial_insemination", serviceDate: "2026-05-01", result: "pending" },
  { id: "M-05", damId: "A-1006", sireId: null, externalSire: { name: "Nelore NL-310", breed: "Nelore" }, method: "artificial_insemination", serviceDate: "2026-03-15", result: "failed" },
];

export const births: Birth[] = [
  { id: "B-01", animalId: "A-1004", matingId: "M-01", farmId: "farm-2", date: "2026-01-10" },
  { id: "B-02", animalId: "A-1005", matingId: "M-02", farmId: "farm-2", date: "2026-04-28" },
  { id: "B-03", animalId: "A-1009", matingId: "M-03", farmId: "farm-2", date: "2026-02-14" },
];

export const expenses: Expense[] = [
  { id: "EX-01", farmId: "farm-1", category: "feed", amount: 145000, date: "2026-06-03" },
  { id: "EX-02", farmId: "farm-1", category: "labor", amount: 210000, date: "2026-06-01" },
  { id: "EX-03", farmId: "farm-2", category: "veterinary", amount: 68000, date: "2026-05-28" },
  { id: "EX-04", farmId: "farm-2", category: "feed", amount: 132000, date: "2026-05-15" },
  { id: "EX-05", farmId: "farm-1", category: "other", amount: 34000, date: "2026-05-10" },
  { id: "EX-06", farmId: "farm-1", category: "feed", amount: 138000, date: "2026-04-03" },
  { id: "EX-07", farmId: "farm-2", category: "labor", amount: 198000, date: "2026-04-01" },
  { id: "EX-08", farmId: "farm-1", category: "veterinary", amount: 42000, date: "2026-03-22" },
  { id: "EX-09", farmId: "farm-2", category: "feed", amount: 121000, date: "2026-03-12" },
  { id: "EX-10", farmId: "farm-1", category: "feed", amount: 129000, date: "2026-02-05" },
  { id: "EX-11", farmId: "farm-2", category: "veterinary", amount: 51000, date: "2026-02-01" },
  { id: "EX-12", farmId: "farm-1", category: "feed", amount: 118000, date: "2026-01-08" },
];

export const demoDb = {
  farms, animals, transactions, healthEvents, movements, matings, births, expenses, genId,
};
