"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { Database, GraduationCap, ListOrdered, Server, Users } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const groups = [
  {
    title: "面板",
    items: [
      { label: "数据集", icon: Database, segment: "clusters" },
      { label: "MCP 服务器", icon: Server, segment: "mcp-servers" },
    ],
  },
  {
    title: "原始数据",
    items: [
      { label: "学生", icon: GraduationCap, segment: "students" },
      { label: "积分流水", icon: ListOrdered, segment: "transactions" },
      { label: "小组", icon: Users, segment: "groups" },
    ],
  },
];

export default function Dashboard({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="h-dvh">
      <DashboardContent>{children}</DashboardContent>
    </SidebarProvider>
  );
}

function DashboardContent({ children }: { children: React.ReactNode }) {
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar();
  const expanded = isMobile ? openMobile : open;
  const segment = useSelectedLayoutSegment();
  const activeItem = groups.flatMap(group => group.items).find(item => item.segment === segment);

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="px-4 py-4 group-data-[collapsible=icon]:hidden">
          <h1 className="text-xl font-semibold sm:text-2xl">班级管理</h1>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="控制台导航">
            {groups.map(({ title, items }) => (
              <SidebarGroup key={title}>
                <SidebarGroupLabel render={<h2 />}>{title}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {items.map((item) => (
                      <SidebarMenuItem key={item.label}>
                        <SidebarMenuButton
                          render={<Link href={`/dashboard/${item.segment}`} />}
                          isActive={activeItem === item}
                          aria-current={activeItem === item ? "page" : undefined}
                          title={expanded ? undefined : item.label}
                          onClick={() => {
                            if (isMobile) setOpenMobile(false);
                          }}
                        >
                          <item.icon aria-hidden="true" />
                          <span className="group-data-[collapsible=icon]:sr-only">{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </nav>
        </SidebarContent>
      </Sidebar>
      <SidebarInset aria-label={activeItem?.label} className="min-w-0 overflow-auto">
        <SidebarTrigger
          className="m-2 shrink-0 h-8 w-8"
          aria-label={expanded ? "收起侧栏" : "展开侧栏"}
          title={expanded ? "收起侧栏" : "展开侧栏"}
          aria-expanded={expanded}
        />
        <div className={cn(
          "px-4 pt-2 sm:px-6",
          segment === "clusters" ? "@container flex min-h-0 flex-1 flex-col" : "pb-4",
        )}>
          {children}
        </div>
      </SidebarInset>
    </>
  );
}
