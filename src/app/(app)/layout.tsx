import { Sidebar, MobileNav, TopBar } from "@/components/nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-bloom-pattern">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <TopBar />
        <main className="flex-1 pb-24 lg:pb-8">{children}</main>
        <MobileNav />
      </div>
    </div>
  );
}
