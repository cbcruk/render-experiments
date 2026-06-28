import type { HostConfig } from "react-reconciler";
import { DefaultEventPriority } from "react-reconciler/constants";
import type { HostContainer, HostNode } from "./host-tree.types.ts";
import { TEXT_NODE_TYPE } from "./host-tree.types.ts";

type Props = Record<string, unknown>;
type HostContext = null;
type UpdatePayload = true;
type TimeoutHandle = ReturnType<typeof setTimeout>;
type NoTimeout = -1;

const NO_TIMEOUT: NoTimeout = -1;

function withoutChildren(props: Props): Props {
  const { children: _children, ...rest } = props;
  return rest;
}

export const hostConfig: HostConfig<
  string,
  Props,
  HostContainer,
  HostNode,
  HostNode,
  never,
  never,
  HostNode,
  HostContext,
  UpdatePayload,
  never,
  TimeoutHandle,
  NoTimeout
> = {
  supportsMutation: true,
  supportsPersistence: false,
  supportsHydration: false,
  isPrimaryRenderer: true,
  noTimeout: NO_TIMEOUT,
  scheduleTimeout: setTimeout,
  cancelTimeout: clearTimeout,

  createInstance(type, props): HostNode {
    return { type, props: withoutChildren(props), children: [] };
  },

  createTextInstance(text): HostNode {
    return { type: TEXT_NODE_TYPE, props: { text }, children: [] };
  },

  appendInitialChild(parent, child): void {
    parent.children.push(child);
  },

  appendChild(parent, child): void {
    parent.children.push(child);
  },

  appendChildToContainer(container, child): void {
    container.children.push(child);
  },

  insertBefore(parent, child, beforeChild): void {
    const index = parent.children.indexOf(beforeChild);
    parent.children.splice(index, 0, child);
  },

  insertInContainerBefore(container, child, beforeChild): void {
    const index = container.children.indexOf(beforeChild);
    container.children.splice(index, 0, child);
  },

  removeChild(parent, child): void {
    const index = parent.children.indexOf(child);
    if (index !== -1) {
      parent.children.splice(index, 1);
    }
  },

  removeChildFromContainer(container, child): void {
    const index = container.children.indexOf(child);
    if (index !== -1) {
      container.children.splice(index, 1);
    }
  },

  commitUpdate(instance, _payload, _type, _prevProps, nextProps): void {
    instance.props = withoutChildren(nextProps);
  },

  commitTextUpdate(textInstance, _oldText, newText): void {
    textInstance.props = { text: newText };
  },

  clearContainer(container): void {
    container.children = [];
  },

  finalizeInitialChildren(): boolean {
    return false;
  },

  prepareUpdate(): UpdatePayload {
    return true;
  },

  shouldSetTextContent(): boolean {
    return false;
  },

  getRootHostContext(): HostContext {
    return null;
  },

  getChildHostContext(parentContext): HostContext {
    return parentContext;
  },

  getPublicInstance(instance): HostNode {
    return instance;
  },

  prepareForCommit(): null {
    return null;
  },

  resetAfterCommit(): void {},

  preparePortalMount(): void {},

  getCurrentEventPriority(): number {
    return DefaultEventPriority;
  },

  getInstanceFromNode(): null {
    return null;
  },

  beforeActiveInstanceBlur(): void {},

  afterActiveInstanceBlur(): void {},

  prepareScopeUpdate(): void {},

  getInstanceFromScope(): null {
    return null;
  },

  detachDeletedInstance(): void {},
};
