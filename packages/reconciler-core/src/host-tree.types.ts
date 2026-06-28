export interface HostNode {
  type: string;
  props: Record<string, unknown>;
  children: HostNode[];
}

export interface HostContainer {
  children: HostNode[];
}

export const TEXT_NODE_TYPE = "#text";
