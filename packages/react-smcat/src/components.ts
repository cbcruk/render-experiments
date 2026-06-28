import { createElement, type ReactElement } from "react";
import type { StateMachineProps, StateProps, TransitionProps } from "./components.types.ts";

export function StateMachine({ children }: StateMachineProps): ReactElement {
  return createElement("machine", null, children);
}

export function State({ id, label, children }: StateProps): ReactElement {
  return createElement("state", { id, label }, children);
}

export function Transition({ from, to, event }: TransitionProps): ReactElement {
  return createElement("transition", { from, to, event });
}
