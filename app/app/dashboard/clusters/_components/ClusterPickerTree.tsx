import { ChevronRight, File, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetClose } from "@/components/ui/sheet";
import type { ClusterTree } from "../_utils/clusterTree";

type ClusterPickerOptionProps = {
  id: string;
  label: string;
  onSelect: (id: string) => void;
  depth?: number;
};

function indentAtDepth(depth: number) {
  return `min(${0.625 + depth * 0.75}rem, 35%)`;
}

export function ClusterPickerOption({ id, label, onSelect, depth = 0 }: ClusterPickerOptionProps) {
  return (
    <SheetClose
      render={<Button variant="ghost" className="w-full min-w-0 justify-start" />}
      style={{ paddingInlineStart: indentAtDepth(depth) }}
      title={label}
      onClick={() => onSelect(id)}
    >
      <File aria-hidden="true" className="ml-5 text-muted-foreground" />
      <span className="truncate">{label}</span>
    </SheetClose>
  );
}

type ClusterPickerTreeProps = {
  tree: ClusterTree;
  onSelect: (id: string) => void;
  depth?: number;
};

export function ClusterPickerTree({ tree, onSelect, depth = 0 }: ClusterPickerTreeProps) {
  return (
    <ul>
      {Array.from(tree.folders, ([name, folder]) => (
        <li key={name}>
          <details className="disclosure-transition [&[open]>summary>svg:first-child]:rotate-90">
            <summary
              className="flex h-8 cursor-pointer list-none items-center gap-1.5 px-2.5 text-xs font-medium hover:bg-muted focus-visible:outline-1 focus-visible:outline-offset-[-1px] focus-visible:outline-ring [&::-webkit-details-marker]:hidden"
              style={{ paddingInlineStart: indentAtDepth(depth) }}
              title={name}
            >
              <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:duration-150" />
              <Folder aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <span className="truncate">{name}</span>
            </summary>
            <ClusterPickerTree tree={folder} depth={depth + 1} onSelect={onSelect} />
          </details>
        </li>
      ))}
      {tree.clusters.map(({ id, label }) => (
        <li key={id}>
          <ClusterPickerOption id={id} label={label} depth={depth} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
}
