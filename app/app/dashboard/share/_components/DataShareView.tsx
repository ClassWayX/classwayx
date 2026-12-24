import { useId, useState } from "react";
import { AnimatePresence } from "motion/react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { SharedLinkField } from "./SharedLinkField";

export type DataShareViewProps = {
  sharedLink: string | null;
  isShared: boolean;
  onIsSharedChange: (isShared: boolean) => void;
  isPending?: boolean;
};

export function DataShareView({ sharedLink, isShared, onIsSharedChange, isPending = false }: DataShareViewProps) {
  const switchId = useId();
  const descriptionId = useId();
  const [showConfirmDisablingAlert, setShowConfirmDisablingAlert] = useState(false);

  function toggleShare(checked: boolean) {
    if (checked) {
      onIsSharedChange(true);
    } else {
      setShowConfirmDisablingAlert(true);
    }
  }

  function confirmDisable() {
    setShowConfirmDisablingAlert(false);
    onIsSharedChange(false);
  }

  return (
    <section aria-busy={isPending} className="dashboard-page-enter flex max-w-2xl min-w-0 flex-col gap-5">
      <h1 className="text-2xl font-extrabold">数据分享</h1>
      <FieldGroup>
        <Field orientation="horizontal" data-disabled={isPending}>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <label htmlFor={switchId} className="font-medium">开启数据分享</label>
            <p id={descriptionId} className="text-sm text-muted-foreground">
              任何持有分享链接的人都可以只读访问你的数据。关闭分享后，当前链接将永久失效。
            </p>
          </div>
          <Switch
            id={switchId}
            aria-describedby={descriptionId}
            checked={isShared}
            disabled={isPending}
            onCheckedChange={toggleShare}
          />
        </Field>
        <AnimatePresence initial={false}>
          {(isShared || isPending) && <SharedLinkField key="shared-link" sharedLink={sharedLink} isPending={isPending} />}
        </AnimatePresence>
      </FieldGroup>
      <AlertDialog open={showConfirmDisablingAlert} onOpenChange={setShowConfirmDisablingAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>关闭数据分享？</AlertDialogTitle>
            <AlertDialogDescription>
              当前分享链接将永久失效。再次开启分享时，会生成新的链接。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={isPending} onClick={confirmDisable}>
              关闭分享
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
