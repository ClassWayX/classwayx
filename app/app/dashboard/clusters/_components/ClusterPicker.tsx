"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { buildClusterTree, formatClusterPath, parseClusterName } from "../_utils/clusterTree";
import { ClusterPickerOption, ClusterPickerTree } from "./ClusterPickerTree";

type ClusterPickerProps = {
  clusters: { id: string; name: string }[];
  currentName?: string;
};

export function ClusterPicker({ clusters, currentName }: ClusterPickerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const { options, tree } = useMemo(() => {
    const options = clusters.map((cluster) => ({
      ...cluster,
      ...parseClusterName(cluster.name),
    }));
    return {
      options,
      tree: buildClusterTree(options),
    };
  }, [clusters]);
  const searchText = search.trim().toLowerCase();
  const matches = searchText
    ? options.filter((option) => {
        const names = [
          option.name,
          [...option.folders, option.label].join("/"),
          formatClusterPath(option),
        ];
        return names.some((name) => name.toLowerCase().includes(searchText));
      })
    : [];
  const currentLabel = currentName ? formatClusterPath(parseClusterName(currentName)) : "选择数据集";

  function switchCluster(clusterId: string) {
    router.push("?" + new URLSearchParams({ clusterId }));
  }

  return (
    <Sheet onOpenChange={() => setSearch("")}>
      <SheetTrigger render={<Button variant="outline" className="max-w-full" />}>
        <span className="truncate">{currentLabel}</span>
        <Ellipsis data-icon="inline-end" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>切换数据集</SheetTitle>
        </SheetHeader>
        <div className="flex min-h-0 flex-col gap-3 px-4 pb-4">
          <Input
            type="search"
            aria-label="搜索数据集"
            placeholder="搜索数据集"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="overflow-auto">
            <div hidden={searchText !== ""}>
              <ClusterPickerTree tree={tree} onSelect={switchCluster} />
            </div>

            {searchText && (
              <div className="flex flex-col">
                {matches.map((cluster) => (
                  <ClusterPickerOption
                    key={cluster.id}
                    id={cluster.id}
                    label={formatClusterPath(cluster)}
                    onSelect={switchCluster}
                  />
                ))}
                {!matches.length && <p>没有匹配的数据集</p>}
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
