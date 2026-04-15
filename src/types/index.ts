export type UserRole = 'admin' | 'member';

export interface User {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  orgId: string;
  role: UserRole;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
}

export type TriggerType = 'manual' | 'webhook' | 'form_submission';

export interface WorkflowTrigger {
  type: TriggerType;
  config?: Record<string, any>;
}

export type ActionType = 'send_email' | 'update_data' | 'delay' | 'webhook_call';

export interface WorkflowStep {
  id: string;
  type: ActionType;
  name: string;
  config: Record<string, any>;
}

export type WorkflowStatus = 'active' | 'draft' | 'archived';

export interface Workflow {
  id: string;
  orgId: string;
  name: string;
  description: string;
  trigger: WorkflowTrigger;
  steps: WorkflowStep[];
  status: WorkflowStatus;
  createdAt: string;
  updatedAt: string;
}

export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface Execution {
  id: string;
  workflowId: string;
  orgId: string;
  status: ExecutionStatus;
  startedAt: string;
  completedAt?: string;
  currentStepIndex: number;
}

export interface ExecutionLog {
  id: string;
  executionId: string;
  stepId?: string; // Optional if it's a general execution log
  status: 'success' | 'error' | 'info';
  message: string;
  timestamp: string;
  output?: any;
}
