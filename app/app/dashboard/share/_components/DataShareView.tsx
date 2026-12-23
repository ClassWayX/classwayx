import { useId } from "react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";

export type DataShareViewProps = {
  sharedLink: string | null;
  isShared: boolean;
  onIsSharedChange: (isShared: boolean) => void;
};

export function DataShareView({ sharedLink, isShared, onIsSharedChange }: DataShareViewProps) {
  const switchId = useId();
  const descriptionId = useId();

  return (
    <section className="dashboard-page-enter flex max-w-2xl min-w-0 flex-col gap-5">
      <h1 className="text-2xl font-extrabold">数据分享</h1>
      <FieldGroup>
        <Field orientation="horizontal">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <label htmlFor={switchId} className="font-medium">开启数据分享</label>
            <p id={descriptionId} className="text-sm text-muted-foreground">
              任何持有分享链接的人都可以只读访问你的数据。关闭分享后，当前链接将失效。
            </p>
          </div>
          <Switch
            id={switchId}
            aria-describedby={descriptionId}
            checked={isShared}
            onCheckedChange={onIsSharedChange}
          />
        </Field>
        <AnimatePresence initial={false}>
          {isShared && <SharedLinkSection key="shared-link" sharedLink={sharedLink} />}
        </AnimatePresence>
      </FieldGroup>
    </section>
  );
}

function SharedLinkSection({ sharedLink }: { sharedLink: string | null }) {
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
        <label htmlFor={linkInputId} className="font-medium">分享链接</label>
        <div className="flex min-w-0 items-center gap-2">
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
        </div>
      </Field>
    </motion.div>
  );
}
