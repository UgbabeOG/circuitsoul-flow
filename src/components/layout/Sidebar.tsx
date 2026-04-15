import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  GitBranch, 
  History, 
  LayoutTemplate, 
  Settings, 
  ChevronRight,
  Zap,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthProvider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: GitBranch, label: 'Workflows', href: '/workflows' },
  { icon: History, label: 'Executions', href: '/executions' },
  { icon: LayoutTemplate, label: 'Templates', href: '/templates' },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, appUser } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully");
      navigate('/login');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <div className="w-64 border-r bg-card flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-2">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
          <Zap className="text-primary-foreground w-5 h-5" />
        </div>
        <span className="font-bold text-xl tracking-tight">CircuitSoul</span>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md transition-colors",
                isActive 
                  ? "bg-secondary text-secondary-foreground font-medium" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {isActive && <ChevronRight className="ml-auto w-4 h-4" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t space-y-2">
        <Link
          to="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
            location.pathname === '/settings' && "bg-secondary text-secondary-foreground font-medium"
          )}
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </Link>
        <Button 
          variant="ghost" 
          className="w-full justify-start gap-3 px-3 py-2 h-auto font-normal text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </Button>
        
        <div className="pt-4 flex items-center gap-3 px-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.photoURL || ''} />
            <AvatarFallback>{appUser?.displayName?.charAt(0) || 'U'}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-medium truncate">{appUser?.displayName || user?.email}</span>
            <span className="text-[10px] text-muted-foreground truncate">{appUser?.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
