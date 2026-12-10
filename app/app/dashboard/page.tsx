import { requireUserProfile } from "@/utils/requireUserProfile";
import Dashboard from "./Dashboard";

export default async function DashboardPage() {
  const userProfile = await requireUserProfile("/dashboard");
  return <Dashboard userProfile={userProfile} />;
}
