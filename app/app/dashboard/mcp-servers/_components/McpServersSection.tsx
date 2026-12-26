"use client";

import { useEffect, useState, useTransition, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import type { McpScope } from "@/app/generated/prisma/client";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { createDashboardKey, listDashboardKeys, rotateDashboardKey } from "../_utils/mcp-actions";

const labels = { READ: "只读", READ_WRITE: "读写" } as const;
const scopes = ["READ", "READ_WRITE"] as const;
const subscribe = () => () => {};
const endpoint = () => new URL("/api/mcp", window.location.origin).href;

type KeyList = Awaited<ReturnType<typeof listDashboardKeys>>;

export default function McpServersSection() {
  return (
    <McpServersView
      listKeys={listDashboardKeys}
      createKey={createDashboardKey}
      rotateKey={rotateDashboardKey}
    />
  );
}

type McpServersViewProps = {
  listKeys: typeof listDashboardKeys;
  createKey: typeof createDashboardKey;
  rotateKey: typeof rotateDashboardKey;
};

export function McpServersView({ listKeys, createKey, rotateKey }: McpServersViewProps) {
  const [keys, setKeys] = useState<KeyList | "error" | null>(null);
  const [loadRequest, setLoadRequest] = useState({ retry: false });

  useEffect(() => {
    let active = true;
    listKeys().then(records => {
      if (!active) return;
      setKeys(records);
      if (loadRequest.retry) toast.add({ type: "success", title: "Key 状态已更新" });
    }).catch(() => {
      if (!active) return;
      setKeys("error");
      toast.add({ type: "error", title: "无法加载 Key 状态", description: "请重试。" });
    });
    return () => { active = false; };
  }, [listKeys, loadRequest]);

  function reloadKeys(retry = false) {
    setKeys(null);
    setLoadRequest({ retry });
  }

  const url = useSyncExternalStore(subscribe, endpoint, () => "/api/mcp");
  const [scope, setScope] = useState<McpScope | null>(null);
  const [confirmScope, setConfirmScope] = useState<McpScope | null>(null);
  const [secret, setSecret] = useState("");
  const [pending, startTransition] = useTransition();
  const config = JSON.stringify({ mcpServers: { classwayx: {
    type: "http", url, headers: { Authorization: "Bearer <API_KEY>" },
  } } }, null, 2);

  function generate(requested: McpScope, expectedCreatedAt?: Date) {
    setConfirmScope(null);
    setScope(requested);
    const title = labels[requested] + " Key";
    const id = toast.add({ type: "loading", title: "正在生成" + title + "…", timeout: 0 });
    startTransition(async () => {
      try {
        const result = expectedCreatedAt
          ? await rotateKey(requested, expectedCreatedAt)
          : await createKey(requested);
        if (result) {
          setSecret(result.key);
          toast.add({ id, type: "success", title: title + " 已生成", timeout: 5000 });
          setKeys(previous => [...(Array.isArray(previous) ? previous.filter(key => key.scope !== requested) : []), result.record]);
        } else {
          setScope(null);
          toast.add({ id, type: "info", title: expectedCreatedAt ? "Key 已变更，请重新确认" : title + " 已存在", timeout: 5000 });
          reloadKeys();
        }
      } catch {
        setScope(null);
        toast.add({ id, type: "error", title: "未能取得生成结果", description: "请查看最新的 Key 状态。", timeout: 5000 });
        reloadKeys();
      }
    });
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.add({ type: "success", title: label + "已复制" });
    } catch {
      toast.add({ type: "error", title: "复制失败", description: "请选中文本并手动复制。" });
    }
  }

  return (
    <section className="dashboard-page-enter flex max-w-2xl flex-col gap-5">
      <h1 className="text-2xl font-extrabold">MCP 服务器</h1>
      <div className="flex flex-col gap-2">
        <h2 className="font-medium">连接地址</h2>
        <code className="break-all">{url}</code>
        <details className="disclosure-transition">
          <summary className="cursor-pointer">客户端配置示例</summary>
          <pre className="my-3 overflow-auto">{config}</pre>
          <Button variant="outline" onClick={() => copy(config, "客户端配置")}>复制配置</Button>
        </details>
      </div>
      <Separator />
      <h2 className="font-medium">API Key</h2>
      <p className="text-sm text-muted-foreground">只读和读写 Key 都能读取账号记忆，读写 Key 还可以修改或清空记忆。</p>
      {keys === null && <p role="status">正在加载 Key 状态…</p>}
      {keys === "error" && <motion.div initial={{ opacity: 0.7 }} animate={{ opacity: 1 }}>
        <Button variant="outline" onClick={() => reloadKeys(true)}>重新加载 Key 状态</Button>
      </motion.div>}
      {Array.isArray(keys) && scopes.map((item) => {
        const record = keys.find((key) => key.scope === item);
        return (
          <motion.div
            key={item}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <h3>{labels[item]} Key</h3>
              <p className="text-sm text-muted-foreground">
                {record ? `已生成于 ${record.createdAt.toISOString().slice(0, 10)} UTC` : "未生成"}
              </p>
            </div>
            {record ? (
              <AlertDialog open={confirmScope === item} onOpenChange={open => setConfirmScope(open ? item : null)}>
                <AlertDialogTrigger render={<Button variant="outline" disabled={pending} />}>
                  生成新 Key
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>替换{labels[item]} Key？</AlertDialogTitle>
                    <AlertDialogDescription>
                      确认后，当前{labels[item]} Key 将立即失效。请复制新 Key，并更新使用旧 Key 的客户端。
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" disabled={pending} onClick={() => generate(item, record.createdAt)}>
                      撤销旧 Key 并生成新 Key
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : (
              <Button disabled={pending} onClick={() => generate(item)}>生成{labels[item]} Key</Button>
            )}
          </motion.div>
        );
      })}
      <Separator />
      <h2 className="font-medium">Origin 请求头</h2>
      <p>注意，服务器会拒绝所有携带<strong>任意 Origin 请求头</strong>的 MCP 连接。</p>

      <Sheet open={scope !== null} onOpenChange={(open) => {
        if (!open && !pending) { setScope(null); setSecret(""); }
      }}>
        <SheetContent showCloseButton={!pending}>
          <SheetHeader>
            <SheetTitle>{scope && labels[scope]} API Key</SheetTitle>
            <SheetDescription>完整密钥只展示这一次，请复制并妥善保存。</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-4">
            {secret && <>
              <Input readOnly value={secret} aria-label="完整 API Key" onFocus={(event) => event.target.select()} />
              <Button onClick={() => copy(secret, "API Key ")}>复制 Key</Button>
            </>}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}
