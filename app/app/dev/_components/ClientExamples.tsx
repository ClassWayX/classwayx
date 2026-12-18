"use client";

import type { McpScope } from "@/app/generated/prisma/client";
import DashboardError from "@/app/dashboard/error";
import { ClusterPickerOption, ClusterPickerTree } from "@/app/dashboard/clusters/_components/ClusterPickerTree";
import { buildClusterTree, parseClusterName } from "@/app/dashboard/clusters/_utils/clusterTree";
import { McpServersView } from "@/app/dashboard/mcp-servers/_components/McpServersSection";
import { Sheet } from "@/components/ui/sheet";
import { clusters } from "../_utils/dashboardExamples";

const tree = buildClusterTree(clusters.map((cluster) => ({
  ...cluster,
  ...parseClusterName(cluster.name),
})));

export function ClusterPickerTreeExample() {
  return (
    <Sheet>
      <div className="max-w-sm border p-2">
        <ClusterPickerTree tree={tree} onSelect={() => {}} />
        <ClusterPickerOption id="demo" label="单独的数据集选项" onSelect={() => {}} />
      </div>
    </Sheet>
  );
}

export function DashboardErrorExample() {
  return <DashboardError retry={() => {}} />;
}

async function listExampleKeys() {
  return [{
    scope: "READ" as const,
    createdAt: new Date("2026-12-01T00:00:00Z"),
  }];
}

async function generateExampleKey(scope: McpScope) {
  return {
    key: "demo-api-key",
    record: {
      scope,
      createdAt: new Date("2026-12-18T00:00:00Z"),
    },
  };
}

export function McpServersExample() {
  return (
    <McpServersView
      listKeys={listExampleKeys}
      createKey={generateExampleKey}
      rotateKey={generateExampleKey}
    />
  );
}
