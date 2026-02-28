export enum ProcessingStep {
  IDLE = 'IDLE',
  EXTRACTION = 'EXTRACTION',
  STRATEGY = 'STRATEGY',
  EXECUTION = 'EXECUTION',
  VERIFICATION = 'VERIFICATION',
  SELF_CORRECTION = 'SELF_CORRECTION',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export interface ExtractedLogic {
  variables: { name: string; description: string; type: string }[];
  formulas: { latex: string; description: string }[];
  dataFlow: string[];
}

export interface ReproductionPlan {
  steps: string[];
}

export interface GeneratedCode {
  python: string;
  verification: string;
}

export interface ExecutionLog {
  timestamp: string;
  type: 'info' | 'error' | 'success' | 'warning';
  message: string;
  details?: string;
}

export interface AuraState {
  step: ProcessingStep;
  logs: ExecutionLog[];
  logic?: ExtractedLogic;
  plan?: ReproductionPlan;
  code?: GeneratedCode;
  error?: string;
}
