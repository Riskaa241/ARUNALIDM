import { AppSidebar } from "@/components/app-sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="px-4 md:px-0 md:pr-2 w-full">
        <div className="md:pt-4">
          <SidebarTrigger />
        </div>
        <div className="pt-10">{children}</div>
      </main>
    </SidebarProvider>
  );
}
