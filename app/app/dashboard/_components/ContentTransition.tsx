"use client";

import { useLayoutEffect, useRef } from "react";
import { useAnimate } from "motion/react";

type ContentTransitionProps = React.ComponentPropsWithoutRef<"div"> & {
  changeKey: string | null;
};

export function ContentTransition({ changeKey, ...props }: ContentTransitionProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const previousKey = useRef(changeKey);

  useLayoutEffect(() => {
    if (previousKey.current === changeKey || !scope.current) return;
    previousKey.current = changeKey;

    const animation = animate(scope.current, { opacity: [0.7, 1] }, { duration: 0.16, ease: "easeOut" });

    return () => animation.complete();
  }, [animate, changeKey, scope]);

  return <div ref={scope} {...props} />;
}
