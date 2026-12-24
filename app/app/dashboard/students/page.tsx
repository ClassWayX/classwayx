import { StudentsPageContent } from "./_components/StudentsPageContent";
import { studentSearchParamsSchema } from "./_utils/searchParams";

export default async function StudentsPage({ searchParams }: PageProps<"/dashboard/students">) {
  const filters = studentSearchParamsSchema.parse(await searchParams);
  return <StudentsPageContent validatedUserId={null} filters={filters} />;
}
