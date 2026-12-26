"use client";

import Link from "next/link";
import { useSelectedLayoutSegment} from "next/navigation";
import { useId } from "react";
import { motion } from "motion/react";
import {Brain, Database, GraduationCap, ListOrdered, LucideIcon, Server, Share2, Users} from "lucide-react";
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

type Groups = {
  title: string,
  items: {
    label: string,
    icon: LucideIcon,
    segment: string,
    show: boolean,
  }[],
  show: boolean,
}[]

export default function Dashboard(props: {
  children: React.ReactNode, isReadOnly: boolean
}) {
  return (
    <SidebarProvider className="h-dvh">
      <DashboardContent {...props} />
    </SidebarProvider>
  );
}

function DashboardContent({ children, isReadOnly }: {
  children: React.ReactNode, isReadOnly: boolean,
}) {
  const groups: Groups =  [
    {
      title: "面板",
      items: [
        { label: "数据集", icon: Database, segment: "clusters", show: true },
        { label: "MCP 服务器", icon: Server, segment: "mcp-servers", show: !isReadOnly },
      ],
      show: true
    },
    {
      title: "原始数据",
      items: [
        { label: "学生", icon: GraduationCap, segment: "students", show: true },
        { label: "积分流水", icon: ListOrdered, segment: "transactions", show: true },
        { label: "小组", icon: Users, segment: "groups", show: true },
      ],
      show: true
    },
    {
      title: "管理",
      items: [
        {
          label: "记忆",
          icon: Brain,
          segment: "memory",
          show: !isReadOnly,
        },
        { label: "数据分享", icon: Share2, segment: "share", show: true },
      ],
      show: !isReadOnly
    }
  ];

  const { isMobile, open, openMobile, setOpenMobile } = useSidebar();
  const expanded = isMobile ? openMobile : open;
  const segment = useSelectedLayoutSegment();
  const activeItem = groups.flatMap(group => group.items).find(item => item.segment === segment);
  const activeLayoutId = useId();

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader
          aria-hidden={!isMobile && !expanded}
          className="max-h-16 shrink-0 overflow-hidden px-4 py-4 motion-safe:transition-[max-height,padding,opacity] motion-safe:duration-200 group-data-[collapsible=icon]:max-h-0 group-data-[collapsible=icon]:py-0 group-data-[collapsible=icon]:opacity-0"
        >
          <h1 className="whitespace-nowrap text-xl font-semibold sm:text-2xl">班级管理</h1>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="控制台导航" className="isolate">
            {groups
              .filter(item => item.show)
              .map(({ title, items }) => (
              <SidebarGroup key={title}>
                <SidebarGroupLabel render={<h2 />}>{title}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {items
                      .filter(item => item.show)
                      .map((item) => (
                      <SidebarMenuItem key={item.label}>
                        <SidebarMenuButton
                          render={<Link href={`./${item.segment}`} />}
                          isActive={activeItem === item}
                          aria-current={activeItem === item ? "page" : undefined}
                          title={expanded ? undefined : item.label}
                          className="relative data-active:overflow-visible data-active:bg-transparent data-active:hover:bg-transparent"
                          onClick={() => {
                            if (isMobile) setOpenMobile(false);
                          }}
                        >
                          {activeItem === item && (
                            <motion.span
                              aria-hidden="true"
                              layoutId={activeLayoutId}
                              layoutDependency={segment}
                              initial={false}
                              transition={{ type: "spring", visualDuration: 0.2, bounce: 0 }}
                              className="pointer-events-none absolute inset-0 -z-10 bg-sidebar-accent"
                            />
                          )}
                          <item.icon aria-hidden="true" />
                          <span className="min-w-0 transition-opacity duration-200 group-data-[collapsible=icon]:opacity-0">{item.label}</span>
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
