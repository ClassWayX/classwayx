"use client"

import {readClassApiKey} from "@/app/dashboard/_utils/readClassApiKey";
import {toast} from "@/components/ui/toast";

export default async function copyApiKey(classId: number) {
  try {
    if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
      // Start the clipboard write during the click, including on Safari.
      const text = readClassApiKey(classId)
        .then(key => new Blob([key], {type: "text/plain"}));
      await navigator.clipboard.write([new ClipboardItem({"text/plain": text})]);
    } else {
      await navigator.clipboard.writeText(await readClassApiKey(classId));
    }
    toast.add({type: "success", title: "API Key 已复制"});
  } catch {
    toast.add({type: "error", title: "复制失败，请重试"});
  }
}