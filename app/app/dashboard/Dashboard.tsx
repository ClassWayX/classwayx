"use client";

import { useState } from "react";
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
import McpServersSection from "@/app/dashboard/_components/McpServersSection";
import ClustersSection from "@/app/dashboard/_components/ClustersSection";
import StudentsSection from "@/app/dashboard/_components/StudentsSection";
import TransactionsSection from "@/app/dashboard/_components/TransactionsSection";
import GroupsSection from "@/app/dashboard/_components/GroupsSection";
import type {UserProfile} from "@/utils/requireUserProfile";

const groups = [
  {
    title: "面板",
    items: [
      { label: "MCP 服务器", icon: Server, component: McpServersSection },
      { label: "数据集", icon: Database, component: ClustersSection },
    ],
  },
  {
    title: "原始数据",
    items: [
      { label: "学生", icon: GraduationCap, component: StudentsSection },
      { label: "积分流水", icon: ListOrdered, component: TransactionsSection },
      { label: "小组", icon: Users, component: GroupsSection },
    ],
  },
];

export default function Dashboard({userProfile}: { userProfile: UserProfile }) {
  return (
    <SidebarProvider className="h-dvh">
      <DashboardContent userProfile={userProfile} />
    </SidebarProvider>
  );
}

function DashboardContent({userProfile}: { userProfile: UserProfile }) {
  const { isMobile, open, openMobile, setOpenMobile } = useSidebar();
  const expanded = isMobile ? openMobile : open;
  const [activeItem, setActiveItem] = useState(groups[0].items[0]);
  const ActiveSection = activeItem.component;

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="px-4 py-4 group-data-[collapsible=icon]:hidden">
          <h1 className="text-xl font-semibold sm:text-2xl">{userProfile.name} 的班级</h1>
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
                          type="button"
                          isActive={activeItem === item}
                          aria-current={activeItem === item ? "true" : undefined}
                          title={expanded ? undefined : item.label}
                          onClick={() => {
                            setActiveItem(item);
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
      <SidebarInset aria-label={activeItem.label} className="min-w-0 overflow-auto">
        <SidebarTrigger
          className="m-2 shrink-0 h-8 w-8"
          aria-label={expanded ? "收起侧栏" : "展开侧栏"}
          title={expanded ? "收起侧栏" : "展开侧栏"}
          aria-expanded={expanded}
        />
        <div className="px-6 pb-4 pt-2">
          <ActiveSection />
        </div>
      </SidebarInset>
    </>
  );
}
