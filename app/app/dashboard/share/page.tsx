import { notFound } from "next/navigation";
import { DataSharePreview } from "./_components/DataSharePreview";

export default function SharePage() {
  if (process.env.NODE_ENV !== "development") return notFound();

  return <DataSharePreview />;
}
