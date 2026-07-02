// Canonical domain types. All enum values are stable English keys (§2.5).

export type Sex = "male" | "female";
export type AnimalOrigin = "purchased" | "born";
export type AnimalStatus = "active" | "sold" | "dead";
export type TransactionType = "purchase" | "sale";
export type HealthEventType = "vaccine" | "deworming" | "other";
export type MatingMethod = "natural" | "artificial_insemination";
export type MatingResult = "pending" | "pregnant" | "failed";
export type ExpenseCategory = "feed" | "labor" | "veterinary" | "other";
export type EventType =
  | "transaction"
  | "health"
  | "movement"
  | "mating"
  | "birth"
  | "expense";

export interface Farm {
  id: string;
  name: string;
  location: string | null;
  role: string | null;
}

export interface Animal {
  id: string;
  tag: string;
  sex: Sex;
  entryDate: string;
  entryWeight: number;
  currentWeight: number | null;
  origin: AnimalOrigin;
  status: AnimalStatus;
  farmId: string;
  sireId: string | null;
  damId: string | null;
  sireBreed: string | null;
  damBreed: string | null;
  breedComposition: Record<string, number> | null;
}

export interface Transaction {
  id: string;
  animalId: string;
  type: TransactionType;
  date: string;
  price: number;
}

export interface HealthEvent {
  id: string;
  animalId: string;
  type: HealthEventType;
  product: string;
  date: string;
}

export interface Movement {
  id: string;
  animalId: string;
  fromFarmId: string;
  toFarmId: string;
  date: string;
}

export interface ExternalSire {
  name: string;
  breed: string;
}

export interface Mating {
  id: string;
  damId: string;
  sireId: string | null;
  externalSire: ExternalSire | null;
  method: MatingMethod;
  serviceDate: string;
  result: MatingResult;
}

export interface Birth {
  id: string;
  animalId: string;
  matingId: string | null;
  farmId: string;
  date: string;
}

export interface Expense {
  id: string;
  farmId: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
}

// Row of the central append-only `record` table, hydrated for the timeline.
export interface RecordEvent {
  date: string;
  type: EventType;
  animalId: string | null;
  farmId: string | null;
  // i18n summary key + params — rendered at display time, never stored text (§3.2)
  summaryKey: string;
  summaryParams: Record<string, string | number>;
}
