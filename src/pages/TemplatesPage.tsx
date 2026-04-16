import React from 'react';
import { 
  Plus, 
  Search, 
  LayoutTemplate, 
  ArrowRight,
  Zap,
  Mail,
  Database,
  Webhook,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const templates = [
  {
    id: 't1',
    name: 'New Customer Onboarding',
    description: 'Send a welcome email, wait 2 days, and follow up. Perfect for SaaS products.',
    category: 'Customer Success',
    steps: [
      { icon: Mail, label: 'Welcome Email' },
      { icon: Clock, label: '2 Day Delay' },
      { icon: Mail, label: 'Follow-up' },
    ]
  },
  {
    id: 't2',
    name: 'Lead Follow-up Automation',
    description: 'Tag new leads in your CRM and send an immediate outreach email.',
    category: 'Sales',
    steps: [
      { icon: Database, label: 'Update CRM' },
      { icon: Mail, label: 'Outreach Email' },
    ]
  },
  {
    id: 't3',
    name: 'Internal Approval Workflow',
    description: 'Notify managers via Slack/Webhook for new requests and wait for approval.',
    category: 'Operations',
    steps: [
      { icon: Webhook, label: 'Slack Notify' },
      { icon: Clock, label: 'Wait for Approval' },
    ]
  },
  {
    id: 't4',
    name: 'Payment Failure Recovery',
    description: 'Automatically retry failed payments and notify the customer.',
    category: 'Finance',
    steps: [
      { icon: Database, label: 'Check Status' },
      { icon: Mail, label: 'Notify User' },
      { icon: Clock, label: 'Retry 24h' },
    ]
  },
];

export default function TemplatesPage() {
  const navigate = useNavigate();

  const handleUseTemplate = (templateId: string) => {
    toast.success("Creating workflow from template...");
    navigate(`/workflows/new?template=${templateId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Templates</h1>
          <p className="text-muted-foreground">Start fast with pre-built workflow templates.</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search templates..."
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Badge variant="secondary" className="cursor-pointer hover:bg-secondary/80">All</Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary/80">Sales</Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary/80">Operations</Badge>
          <Badge variant="outline" className="cursor-pointer hover:bg-secondary/80">Finance</Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {templates.map((template) => (
          <Card key={template.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-bold">
                  {template.category}
                </Badge>
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <LayoutTemplate className="text-primary w-4 h-4" />
                </div>
              </div>
              <CardTitle>{template.name}</CardTitle>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Workflow Steps</p>
                <div className="flex items-center gap-2 overflow-x-auto pb-2">
                  {template.steps.map((step, i) => (
                    <React.Fragment key={i}>
                      <div className="flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-lg border text-sm whitespace-nowrap">
                        <step.icon className="w-3.5 h-3.5 text-primary" />
                        <span>{step.label}</span>
                      </div>
                      {i < template.steps.length - 1 && <ArrowRight className="w-3 h-3 text-muted-foreground shrink-0" />}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Button 
                className="w-full gap-2"
                onClick={() => handleUseTemplate(template.id)}
              >
                <Zap className="w-4 h-4" />
                Use This Template
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
