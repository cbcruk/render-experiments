import type { ReactNode } from "react";
import ReactReconciler from "react-reconciler";
import { hostConfig } from "./host-config.ts";
import type { HostContainer, HostNode } from "./host-tree.types.ts";

const LEGACY_ROOT = 0;

const reconciler = ReactReconciler(hostConfig);

function createOpaqueRoot(container: HostContainer): ReturnType<typeof reconciler.createContainer> {
  return reconciler.createContainer(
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
}

export interface HostRoot {
  render(element: ReactNode): HostNode[];
  unmount(): void;
}

export function createRoot(): HostRoot {
  const container: HostContainer = { children: [] };
  const root = createOpaqueRoot(container);

  return {
    render(element): HostNode[] {
      reconciler.flushSync(() => {
        reconciler.updateContainer(element, root, null, null);
      });
      return container.children;
    },
    unmount(): void {
      reconciler.flushSync(() => {
        reconciler.updateContainer(null, root, null, null);
      });
    },
  };
}

export function buildTree(element: ReactNode): HostNode[] {
  const container: HostContainer = { children: [] };
  const root = createOpaqueRoot(container);

  reconciler.flushSync(() => {
    reconciler.updateContainer(element, root, null, null);
  });

  return container.children;
}
