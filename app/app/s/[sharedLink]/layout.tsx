import Dashboard from "@/app/dashboard/Dashboard";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <Dashboard isReadOnly={true}>{children}</Dashboard>;
}
