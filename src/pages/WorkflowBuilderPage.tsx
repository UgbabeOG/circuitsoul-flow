import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Plus, 
  Settings2, 
  Trash2, 
  GripVertical, 
  ArrowLeft,
  Save,
  Play,
  Mail,
  Database,
  Clock,
  Webhook
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthProvider';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { doc, getDoc, setDoc, collection, updateDoc } from 'firebase/firestore';
import { Workflow, WorkflowStep } from '@/types';
import { cn } from '@/lib/utils';

const ACTION_TYPES = [
  { type: 'send_email', name: 'Send Email', icon: Mail, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { type: 'update_data', name: 'Update Data', icon: Database, color: 'text-green-500', bg: 'bg-green-500/10' },
  { type: 'delay', name: 'Delay', icon: Clock, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  { type: 'webhook_call', name: 'Webhook Call', icon: Webhook, color: 'text-purple-500', bg: 'bg-purple-500/10' },
];

export default function WorkflowBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  const queryParams = new URLSearchParams(search);
  const templateId = queryParams.get('template');

  const { appUser } = useAuth();
  const [workflow, setWorkflow] = useState<Partial<Workflow>>({
    name: 'Untitled Workflow',
    description: '',
    status: 'draft',
    trigger: { type: 'manual', config: {} },
    steps: []
  });
  const [loading, setLoading] = useState(id !== 'new');
  const [saving, setSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (id === 'new' && templateId) {
       // Mock template data
       if (templateId === 't1') {
         setWorkflow({
           name: 'New Customer Onboarding',
           description: 'Send a welcome email, wait 2 days, and follow up.',
           status: 'draft',
           trigger: { type: 'form_submission', config: {} } as any,
           steps: [
              { id: 's1', type: 'send_email', name: 'Welcome Email', config: {} },
              { id: 's2', type: 'delay', name: 'Wait 24 Hours', config: {} },
              { id: 's3', type: 'send_email', name: 'Follow-up Email', config: {} },
           ] as any[]
         });
       } else if (templateId === 't2') {
         setWorkflow({
           name: 'Lead Follow-up Automation',
           description: 'Tag new leads in your CRM and send an immediate outreach email.',
           status: 'draft',
           trigger: { type: 'webhook', config: {} } as any,
           steps: [
              { id: 's1', type: 'update_data', name: 'Update CRM Record', config: {} },
              { id: 's2', type: 'send_email', name: 'Personal Outreach', config: {} },
           ] as any[]
         });
       }
    }
  }, [id, templateId]);

  useEffect(() => {
    if (id === 'new' || !id) return;

    const fetchWorkflow = async () => {
      try {
        const docSnap = await getDoc(doc(db, 'workflows', id));
        if (docSnap.exists()) {
          setWorkflow(docSnap.data() as Workflow);
        } else {
          toast.error("Workflow not found");
          navigate('/workflows');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `workflows/${id}`);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkflow();
  }, [id, navigate]);

  const handleSave = async () => {
    if (!appUser?.orgId) {
      toast.error("You must be part of an organization to save workflows");
      return;
    }
    setSaving(true);
    try {
      const workflowData = {
        ...workflow,
        orgId: appUser.orgId,
        updatedAt: new Date().toISOString(),
        createdAt: workflow.createdAt || new Date().toISOString(),
        status: workflow.status || 'draft'
      };

      if (id === 'new') {
        const newDocRef = doc(collection(db, 'workflows'));
        await setDoc(newDocRef, { ...workflowData, id: newDocRef.id });
        toast.success("Workflow created!");
        navigate(`/workflows/${newDocRef.id}`);
      } else if (id) {
        await updateDoc(doc(db, 'workflows', id), workflowData);
        toast.success("Workflow saved!");
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `workflows/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleTestRun = async () => {
    if (!id || id === 'new') {
      toast.error("Please save the workflow before testing");
      return;
    }
    setIsTesting(true);
    toast.info("Starting test run...");
    
    const steps = workflow.steps || [];
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      toast.loading(`Executing: ${step.name}`, { id: `step-${i}` });
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success(`Completed: ${step.name}`, { id: `step-${i}` });
    }
    
    setIsTesting(false);
    toast.success("Workflow test run completed successfully!");
  };

  const addStep = (type: string) => {
    const action = ACTION_TYPES.find(a => a.type === type);
    if (!action) return;
    
    const newStep: WorkflowStep = {
      id: Math.random().toString(36).substr(2, 9),
      type: action.type as any,
      name: action.name,
      config: {}
    };
    setWorkflow(prev => ({
      ...prev,
      steps: [...(prev.steps || []), newStep]
    }));
  };

  const removeStep = (stepId: string) => {
    setWorkflow(prev => ({
      ...prev,
      steps: prev.steps?.filter(s => s.id !== stepId)
    }));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] -m-6">
      {/* Builder Header */}
      <div className="h-14 border-b bg-card px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/workflows">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <Separator orientation="vertical" className="h-6" />
          <div className="flex flex-col">
            <h2 className="text-sm font-semibold">{workflow.name}</h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">{workflow.status}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={handleTestRun}
            disabled={isTesting || loading}
          >
            <Play className={cn("w-3.5 h-3.5", isTesting && "animate-pulse")} />
            {isTesting ? "Running..." : "Test Run"}
          </Button>
          <Button size="sm" className="gap-2" onClick={handleSave} disabled={saving || loading}>
            <Save className="w-3.5 h-3.5" />
            {saving ? "Saving..." : "Save Workflow"}
          </Button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Canvas */}
        <div className="flex-1 bg-muted/30 overflow-auto p-12">
          <div className="max-w-2xl mx-auto space-y-8">
            {/* Trigger Section */}
            <div className="relative">
              <div className="absolute left-1/2 -top-4 w-px h-4 bg-border" />
              <Card className="border-primary/50 shadow-sm">
                <CardHeader className="py-4 flex flex-row items-center justify-between space-y-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Zap className="text-primary w-4 h-4" />
                    </div>
                    <div>
                      <CardTitle className="text-sm">Trigger: {workflow.trigger?.type}</CardTitle>
                      <p className="text-xs text-muted-foreground">{workflow.description || 'No description'}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Settings2 className="w-4 h-4" />
                  </Button>
                </CardHeader>
              </Card>
              <div className="w-px h-8 bg-border mx-auto" />
            </div>

            {/* Steps Section */}
            <div className="space-y-8">
              {(workflow.steps || []).map((step, index) => {
                const action = ACTION_TYPES.find(a => a.type === step.type);
                const Icon = action?.icon || Zap;

                return (
                  <div key={step.id} className="relative group">
                    <Card className="hover:border-primary/30 transition-colors">
                      <CardHeader className="py-4 flex flex-row items-center justify-between space-y-0">
                        <div className="flex items-center gap-3">
                          <div className="cursor-grab text-muted-foreground/50 hover:text-muted-foreground">
                            <GripVertical className="w-4 h-4" />
                          </div>
                          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", action?.bg)}>
                            <Icon className={cn("w-4 h-4", action?.color)} />
                          </div>
                          <div>
                            <CardTitle className="text-sm">{step.name}</CardTitle>
                            <p className="text-xs text-muted-foreground">Step {index + 1}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Settings2 className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => removeStep(step.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardHeader>
                    </Card>
                    {index < (workflow.steps?.length || 0) - 1 && <div className="w-px h-8 bg-border mx-auto" />}
                  </div>
                );
              })}
            </div>

            {/* Add Step Button */}
            <div className="flex flex-col items-center pt-4">
              <div className="w-px h-8 bg-border mb-4" />
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Button variant="outline" className="rounded-full h-10 px-6 gap-2 border-dashed border-2 hover:border-primary hover:text-primary transition-all">
                    <Plus className="w-4 h-4" />
                    Add Next Step
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" className="w-56">
                  {ACTION_TYPES.map((action) => (
                    <DropdownMenuItem 
                      key={action.type} 
                      className="gap-2 py-2"
                      onClick={() => addStep(action.type)}
                    >
                      <div className={cn("w-6 h-6 rounded flex items-center justify-center", action.bg)}>
                        <action.icon className={cn("w-3.5 h-3.5", action.color)} />
                      </div>
                      {action.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Properties Sidebar */}
        <div className="w-80 border-l bg-card flex flex-col">
          <div className="p-4 border-b">
            <h3 className="font-semibold text-sm">Step Properties</h3>
          </div>
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="workflow-name">Workflow Name</Label>
                <Input 
                  id="workflow-name" 
                  value={workflow.name} 
                  onChange={(e) => setWorkflow(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="workflow-desc">Description</Label>
                <Input 
                  id="workflow-desc" 
                  value={workflow.description} 
                  onChange={(e) => setWorkflow(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label>Step Properties</Label>
                <p className="text-xs text-muted-foreground italic">Select a step to configure its properties.</p>
              </div>
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
