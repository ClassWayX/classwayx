type ClusterPath = {
  folders: string[];
  label: string;
};

export type ClusterTree = {
  folders: Map<string, ClusterTree>;
  clusters: {
    id: string;
    label: string;
  }[];
};

export function parseClusterName(name: string): ClusterPath {
  const folders: string[] = [];
  let segment = "";

  for (let index = 0; index < name.length; index++) {
    const character = name[index];
    if (character !== "/") {
      segment += character;
    } else if (name[index + 1] === "/") {
      segment += "/";
      index++;
    } else {
      folders.push(segment);
      segment = "";
    }
  }

  // Keep names with an empty segment usable at the root.
  if (!segment.trim() || folders.some((folder) => !folder.trim())) {
    return {
      folders: [],
      label: name,
    };
  }

  return {
    folders,
    label: segment,
  };
}

export function formatClusterPath({ folders, label }: ClusterPath) {
  return [...folders, label].join(" / ");
}

function createFolder(): ClusterTree {
  return {
    folders: new Map(),
    clusters: [],
  };
}

export function buildClusterTree(clusters: (ClusterPath & { id: string })[]): ClusterTree {
  const root = createFolder();

  for (const { id, folders, label } of clusters) {
    let parent = root;
    for (const name of folders) {
      let folder = parent.folders.get(name);
      if (!folder) {
        folder = createFolder();
        parent.folders.set(name, folder);
      }
      parent = folder;
    }
    parent.clusters.push({
      id,
      label,
    });
  }

  return root;
}
