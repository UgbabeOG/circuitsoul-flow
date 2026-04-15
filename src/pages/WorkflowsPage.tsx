import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Play, 
  Edit2, 
  Trash2, 
  Zap,
  Clock
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Card, 
  CardContent, 
  CardDescription, 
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
import { useAuth } from '@/lib/AuthProvider';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Workflow } from '@/types';
import { toast } from 'sonner';

export default function WorkflowsPage() {
  const navigate = useNavigate();
  const { appUser } = useAuth();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!appUser?.orgId) return;

    const q = query(
      collection(db, 'workflows'),
      where('orgId', '==', appUser.orgId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Workflow));
      setWorkflows(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'workflows');
    });

    return () => unsubscribe();
  }, [appUser?.orgId]);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'workflows', id));
      toast.success("Workflow deleted");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `workflows/${id}`);
    }
  };

  const filteredWorkflows = workflows.filter(w => 
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Workflows</h1>
          <p className="text-muted-foreground">Manage and monitor your automation pipelines.</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          New Workflow
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search workflows..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline">Filter</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredWorkflows.map((workflow) => (
          <Card key={workflow.id} className="group hover:border-primary/50 transition-colors">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                  <Zap className="text-primary w-5 h-5" />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="gap-2" onClick={() => navigate(`/workflows/${workflow.id}`)}>
                      <Edit2 className="w-4 h-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <Play className="w-4 h-4" /> Run Now
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleDelete(workflow.id)}>
                      <Trash2 className="w-4 h-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <CardTitle className="text-xl">{workflow.name}</CardTitle>
              <CardDescription className="line-clamp-2 min-h-[40px]">
                {workflow.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>Last run: {workflow.updatedAt ? new Date(workflow.updatedAt).toLocaleDateString() : 'Never'}</span>
                  </div>
                  <Badge variant={workflow.status === 'active' ? 'default' : 'secondary'}>
                    {workflow.status}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t text-sm">
                  <div>
                    <p className="text-muted-foreground text-xs uppercase font-semibold tracking-wider mb-1">Trigger</p>
                    <p className="font-medium">{workflow.trigger.type}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-xs uppercase font-semibold tracking-wider mb-1">Steps</p>
                    <p className="font-medium">{workflow.steps.length} Actions</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        
        <Link to="/workflows/new" className="border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 gap-4 text-muted-foreground hover:text-foreground hover:border-primary/50 hover:bg-muted/50 transition-all group">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center group-hover:bg-primary/10 group-hover:text-primary transition-colors">
            <Plus className="w-6 h-6" />
          </div>
          <div className="text-center">
            <p className="font-semibold">Create New Workflow</p>
            <p className="text-sm">Start from scratch or use a template</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
