import type { ReactNode } from "react";
import ReactReconciler from "react-reconciler";
import { hostConfig } from "./host-config.ts";
import type { HostContainer, HostNode } from "./host-tree.types.ts";

const LEGACY_ROOT = 0;

const reconciler = ReactReconciler(hostConfig);

export function buildTree(element: ReactNode): HostNode[] {
  const container: HostContainer = { children: [] };
  const root = reconciler.createContainer(
    container,
    LEGACY_ROOT,
    null,
    false,
    null,
    "",
    (error) => {
      throw error;
    },
    null,
  );

  reconciler.flushSync(() => {
    reconciler.updateContainer(element, root, null, null);
  });

  return container.children;
}
