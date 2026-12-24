import { useId } from "react";
import { motion, useIsPresent } from "motion/react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";

export function SharedLinkField({ sharedLink, isPending }: {
  sharedLink: string | null;
  isPending: boolean;
}) {
  const linkInputId = useId();
  const isPresent = useIsPresent();

  async function copySharedLink() {
    if (!sharedLink) return;

    try {
      await navigator.clipboard.writeText(sharedLink);
      toast.add({
        type: "success",
        title: "分享链接已复制",
      });
    } catch {
      toast.add({
        type: "error",
        title: "复制失败",
        description: "请选中链接并手动复制。",
      });
    }
  }

  return (
    <motion.div
      className="flex flex-col gap-5"
      initial={{ y: 4, opacity: 0.7 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 4, opacity: 0 }}
      transition={{ duration: 0.15, ease: [0, 0, 0.2, 1] }}
      inert={!isPresent}
    >
      <Separator />
      <Field>
        {isPending ? (
          <p className="font-medium">分享链接</p>
        ) : (
          <label htmlFor={linkInputId} className="font-medium">分享链接</label>
        )}
        <div className="flex min-w-0 items-center gap-2">
          {isPending ? (
            <>
              <Skeleton aria-hidden="true" className="h-8 min-w-0 flex-1" />
              <Skeleton aria-hidden="true" className="h-8 w-22.5 shrink-0" />
            </>
          ) : (
            <>
              <Input
                id={linkInputId}
                readOnly
                value={sharedLink ?? ""}
                placeholder="暂无分享链接"
                onFocus={(event) => event.target.select()}
              />
              <Button variant="outline" disabled={!sharedLink} onClick={copySharedLink}>
                <Copy data-icon="inline-start" />
                复制链接
              </Button>
            </>
          )}
        </div>
      </Field>
    </motion.div>
  );
}
