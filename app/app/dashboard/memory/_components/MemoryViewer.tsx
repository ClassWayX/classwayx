"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

// 两种宽度下换行不同，用首个可见段落和段内进度定位。
function readingOffset(source: HTMLElement, target: HTMLElement) {
  const sourceBlocks = source.querySelectorAll("article > *");
  const targetBlocks = target.querySelectorAll("article > *");
  const targetTop = target.getBoundingClientRect().top;

  for (let index = 0; index < sourceBlocks.length; index++) {
    const block = sourceBlocks[index].getBoundingClientRect();
    if (block.bottom <= 0 || !block.height) continue;

    const destination = targetBlocks[index].getBoundingClientRect();
    const progress = Math.max(0, -block.top / block.height);
    return destination.top - targetTop + progress * destination.height - Math.max(0, block.top);
  }

  return 0;
}

export function MemoryViewer({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  function toggleFullscreen(expand: boolean) {
    const documentPanel = panel.current;
    const viewer = dialog.current;
    if (!documentPanel || !viewer) return;

    const dashboard = documentPanel.closest("main");
    if (!dashboard) return;

    if (expand) {
      viewer.showModal();
      viewer.scrollTop = 0;
      if (documentPanel.getBoundingClientRect().top < 0) {
        viewer.scrollTop = readingOffset(documentPanel, viewer);
      }
    } else {
      const panelTop = documentPanel.getBoundingClientRect().top;
      if (viewer.scrollTop > 0 && viewer.scrollTop + viewer.clientHeight >= viewer.scrollHeight - 1) {
        dashboard.scrollTop = dashboard.scrollHeight;
      } else if (viewer.scrollTop > 0 || panelTop < 0) {
        dashboard.scrollTop += panelTop + readingOffset(viewer, documentPanel);
      }
    }

    const bounds = documentPanel.getBoundingClientRect();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const top = Math.max(0, bounds.top);
    const right = window.innerWidth - bounds.width;
    const bottom = window.innerHeight - Math.min(bounds.bottom, window.innerHeight) + top;
    const frames = reducedMotion
      ? { opacity: [0, 1] }
      : {
          transform: [`translate(${bounds.left}px, ${top}px)`, "translate(0, 0)"],
          clipPath: [`inset(0px ${right}px ${bottom}px 0px round 12px)`, "inset(0px round 0px)"],
        };

    const timing: KeyframeAnimationOptions = {
      duration: reducedMotion ? 160 : 280,
      direction: expand ? "normal" : "reverse",
      easing: "ease-in-out",
    };
    viewer.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    const animation = viewer.animate(frames, timing);
    if (!reducedMotion) {
      viewer.firstElementChild?.animate({
        transform: [`translateX(${-right}px)`, "translateX(0)"],
      }, timing);
    }
    if (!expand) animation.onfinish = () => viewer.close();
  }

  function controls(fullscreen: boolean) {
    const label = fullscreen ? "恢复小窗" : "全屏查看记忆";
    const Icon = fullscreen ? Minimize2 : Maximize2;

    return (
      <div className="sticky top-3 z-10 -mb-8 flex h-8 justify-end">
        <Button
          size="icon"
          variant="outline"
          className="rounded-lg shadow-sm"
          aria-label={label}
          title={label}
          onClick={() => toggleFullscreen(!fullscreen)}
        >
          <Icon />
        </Button>
      </div>
    );
  }

  return (
    <>
      <div ref={panel} className="rounded-xl border bg-muted p-4 sm:p-6">
        {controls(false)}
        {children}
      </div>
      <dialog
        ref={dialog}
        aria-label="记忆全文"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain border border-transparent bg-muted p-4 text-foreground backdrop:bg-transparent sm:p-6"
        onCancel={event => {
          event.preventDefault();
          toggleFullscreen(false);
        }}
      >
        {controls(true)}
        {children}
      </dialog>
    </>
  );
}
