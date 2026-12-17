import { describe, expect, it } from "vitest";
import { buildClusterTree, parseClusterName } from "./clusterTree";

describe("parseClusterName", () => {
  it.each([
    ["出勤", [], "出勤"],
    ["本学期/第一周/出勤//迟到", ["本学期", "第一周"], "出勤/迟到"],
    ["A///B", ["A/"], "B"],
    ["A////B", [], "A//B"],
    ["/出勤", [], "/出勤"],
    ["出勤/", [], "出勤/"],
    ["A/ /B", [], "A/ /B"],
  ])("parses %s", (name, folders, label) => {
    expect(parseClusterName(name)).toEqual({ folders, label });
  });
});

describe("buildClusterTree", () => {
  it("shares folder prefixes and keeps duplicate and same-named clusters selectable by ID", () => {
    const clusters = [
      { id: "root", name: "A" },
      { id: "first", name: "A/B/C" },
      { id: "second", name: "A/B/C" },
      { id: "escaped", name: "A//B/C" },
    ];
    const tree = buildClusterTree(clusters.map(({ id, name }) => ({ id, ...parseClusterName(name) })));

    expect(tree.clusters).toEqual([{ id: "root", label: "A" }]);
    expect(tree.folders.get("A")?.folders.get("B")?.clusters).toEqual([
      { id: "first", label: "C" },
      { id: "second", label: "C" },
    ]);
    expect(tree.folders.get("A/B")?.clusters).toEqual([{ id: "escaped", label: "C" }]);
  });

  it("keeps every level of a deeply nested path", () => {
    const folders = Array.from({ length: 100 }, (_, index) => `folder-${index}`);
    const path = parseClusterName([...folders, "cluster"].join("/"));
    const tree = buildClusterTree([{ id: "deep", ...path }]);
    const parent = folders.reduce((node, name) => node.folders.get(name)!, tree);

    expect(parent.clusters).toEqual([{ id: "deep", label: "cluster" }]);
  });
});
