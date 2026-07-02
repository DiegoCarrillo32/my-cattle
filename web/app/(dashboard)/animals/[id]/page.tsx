import { AnimalDetailScreen } from "@/features/animals/components";
export default function Page({ params }: { params: { id: string } }) {
  return <AnimalDetailScreen animalId={params.id} />;
}
