"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type ClusterPickerProps = {
  clusters: { id: string; name: string }[];
  currentName?: string;
};

export function ClusterPicker({ clusters, currentName }: ClusterPickerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const searchText = search.trim().toLowerCase();
  const matches = clusters.filter((cluster) => cluster.name.toLowerCase().includes(searchText));

  function switchCluster(clusterId: string) {
    router.push("?" + new URLSearchParams({ clusterId }));
  }

  return (
    <Sheet onOpenChange={() => setSearch("")}>
      <SheetTrigger render={<Button variant="outline" className="max-w-full" />}>
        <span className="truncate">{currentName || "选择数据集"}</span>
        <Ellipsis data-icon="inline-end" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>切换数据集</SheetTitle>
        </SheetHeader>
        <div className="flex min-h-0 flex-col gap-3 px-4">
          <Input
            type="search"
            aria-label="搜索数据集"
            placeholder="搜索数据集"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="flex flex-col overflow-auto">
            {matches.map((cluster) => (
              <SheetClose
                key={cluster.id}
                render={<Button variant="ghost" className="justify-start" />}
                onClick={() => switchCluster(cluster.id)}
              >
                <span className="truncate">{cluster.name}</span>
              </SheetClose>
            ))}
            {!matches.length && <p>没有匹配的数据集</p>}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
