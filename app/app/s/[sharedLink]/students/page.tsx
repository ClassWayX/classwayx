import { notFound } from "next/navigation";
import { StudentsPageContent } from "@/app/dashboard/students/_components/StudentsPageContent";
import { studentSearchParamsSchema } from "@/app/dashboard/students/_utils/searchParams";
import { getOwnerOfSharedLinks } from "../_utils/getOwnerOfSharedLinks";

export default async function SharedStudentsPage({ params, searchParams }: PageProps<"/s/[sharedLink]/students">) {
  const { sharedLink } = await params;
  const owner = await getOwnerOfSharedLinks(sharedLink);
  if (!owner) notFound();

  const filters = studentSearchParamsSchema.parse(await searchParams);
  return <StudentsPageContent validatedUserId={owner.userId} filters={filters} />;
}
