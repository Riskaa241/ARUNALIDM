"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { Gamepad, Home, ImageIcon, School, Users } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";

const items = [
  {
    title: "Dashboard",
    url: "/app/dashboard",
    icon: Home,
  },
  {
    title: "User",
    url: "/app/user",
    icon: Users,
  },
  {
    title: "School",
    url: "/app/school",
    icon: School,
  },
  {
    title: "Text to Visual",
    url: "/app/text-to-visual",
    icon: ImageIcon,
  },
  {
    title: "Game Education",
    url: "/app/game-education",
    icon: Gamepad,
  },
];

function SidebarLogo() {
  const { state } = useSidebar();
  return (
    <div
      className={cn(
        "flex items-center gap-2 h-16",
        state === "expanded" && "px-2"
      )}
    >
      <div className="flex items-center justify-center rounded-full overflow-hidden bg-background">
        <Image
          src="/logo.png"
          alt="Logo"
          width={60}
          height={60}
          className={cn(state === "expanded" && "p-2")}
        />
      </div>
      {state === "expanded" && (
        <span className="text-2xl font-bold text-blue-700">ARUNA</span>
      )}
    </div>
  );
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar variant="floating" collapsible="icon">
      <SidebarHeader>
        <SidebarLogo />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Admin</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.url)}
                  >
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
