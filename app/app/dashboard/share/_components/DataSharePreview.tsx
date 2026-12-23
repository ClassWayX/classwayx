"use client";

import { useState } from "react";
import { DataShareView } from "./DataShareView";

export function DataSharePreview() {
  const [isShared, setIsShared] = useState(false);

  return (
    <DataShareView
      sharedLink={isShared ? "https://example.com/share/demo" : null}
      isShared={isShared}
      onIsSharedChange={setIsShared}
    />
  );
}
