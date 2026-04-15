import { Workflow } from './types';

export const WORKFLOW_TEMPLATES: Partial<Workflow>[] = [
  {
    name: 'New Customer Onboarding',
    description: 'Automate the welcome process for new customers.',
    trigger: { type: 'form_submission' },
    steps: [
      {
        id: 'step-1',
        type: 'send_email',
        name: 'Send Welcome Email',
        config: { template: 'welcome' },
      },
      {
        id: 'step-2',
        type: 'delay',
        name: 'Wait 2 Days',
        config: { duration: 2, unit: 'days' },
      },
      {
        id: 'step-3',
        type: 'send_email',
        name: 'Follow-up Check-in',
        config: { template: 'follow-up' },
      },
    ],
  },
  {
    name: 'Lead Follow-up Automation',
    description: 'Never miss a lead with automated follow-ups.',
    trigger: { type: 'webhook' },
    steps: [
      {
        id: 'step-1',
        type: 'update_data',
        name: 'Mark as Lead',
        config: { status: 'lead' },
      },
      {
        id: 'step-2',
        type: 'send_email',
        name: 'Initial Outreach',
        config: { template: 'outreach' },
      },
    ],
  },
  {
    name: 'Internal Approval Workflow',
    description: 'Streamline internal requests and approvals.',
    trigger: { type: 'manual' },
    steps: [
      {
        id: 'step-1',
        type: 'webhook_call',
        name: 'Notify Manager',
        config: { url: 'https://hooks.slack.com/...' },
      },
      {
        id: 'step-2',
        type: 'delay',
        name: 'Wait for Approval',
        config: { timeout: 24, unit: 'hours' },
      },
    ],
  },
];
