import type { ReactNode } from "react";

export interface StateMachineProps {
  children?: ReactNode;
}

export interface StateProps {
  id: string;
  label?: string;
  children?: ReactNode;
}

export interface TransitionProps {
  from?: string;
  to: string;
  event?: string;
}
