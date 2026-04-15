import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpRight, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  PlayCircle 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/AuthProvider';
import { db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Execution, Workflow } from '@/types';

export default function ExecutionsPage() {
  const { appUser } = useAuth();
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!appUser?.orgId) return;

    const workflowsQuery = query(
      collection(db, 'workflows'),
      where('orgId', '==', appUser.orgId)
    );

    const executionsQuery = query(
      collection(db, 'executions'),
      where('orgId', '==', appUser.orgId),
      orderBy('startedAt', 'desc')
    );

    const unsubscribeWorkflows = onSnapshot(workflowsQuery, (snapshot) => {
      setWorkflows(snapshot.docs.map(doc => doc.data() as Workflow));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'workflows');
    });

    const unsubscribeExecutions = onSnapshot(executionsQuery, (snapshot) => {
      setExecutions(snapshot.docs.map(doc => doc.data() as Execution));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'executions');
    });

    return () => {
      unsubscribeWorkflows();
      unsubscribeExecutions();
    };
  }, [appUser?.orgId]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'failed': return <XCircle className="w-4 h-4 text-destructive" />;
      case 'running': return <PlayCircle className="w-4 h-4 text-blue-500 animate-pulse" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const filteredExecutions = executions.filter(exec => {
    const workflowName = workflows.find(w => w.id === exec.workflowId)?.name || '';
    return workflowName.toLowerCase().includes(searchQuery.toLowerCase()) || 
           exec.id.toLowerCase().includes(searchQuery.toLowerCase());
  });
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Executions</h1>
          <p className="text-muted-foreground">Monitor the history and status of all workflow runs.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">Export CSV</Button>
          <Button variant="outline" size="sm">Clear History</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="py-4">
            <CardTitle className="text-sm font-medium">Total Runs (24h)</CardTitle>
          </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{executions.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">
                {executions.length > 0 
                  ? `${((executions.filter(e => e.status === 'completed').length / executions.length) * 100).toFixed(1)}%`
                  : '0%'}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-sm font-medium">Active Runs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {executions.filter(e => e.status === 'running').length}
              </div>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1 max-w-sm">
              <div className="relative w-full">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Filter by workflow or ID..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <Button variant="ghost" size="sm" className="gap-2">
              <Filter className="w-4 h-4" />
              More Filters
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Execution ID</TableHead>
                <TableHead>Workflow</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Triggered By</TableHead>
                <TableHead>Started At</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead className="text-right"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExecutions.map((exec) => (
                <TableRow key={exec.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">{exec.id}</TableCell>
                  <TableCell className="font-medium">
                    {workflows.find(w => w.id === exec.workflowId)?.name || 'Unknown Workflow'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(exec.status)}
                      <span className="capitalize text-sm">{exec.status}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="font-normal">
                      {workflows.find(w => w.id === exec.workflowId)?.trigger.type || 'Manual'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(exec.startedAt).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {exec.completedAt 
                      ? `${((new Date(exec.completedAt).getTime() - new Date(exec.startedAt).getTime()) / 1000).toFixed(1)}s`
                      : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <ArrowUpRight className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
