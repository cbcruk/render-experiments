export interface AstState {
  id: string;
  label: string;
}

export interface AstTransition {
  from: string;
  to: string;
  label?: string;
}

export interface SmcatAst {
  states: AstState[];
  transitions: AstTransition[];
}
