import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useUserRole } from '@/hooks/useUserRole';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  Shield, 
  Users, 
  Crown,
  Clock,
  Calendar,
  Check,
  X,
  Loader2
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface User {
  id: string;
  user_id: string;
  email: string;
  name: string;
  subscription_tier: 'free' | 'elite';
  elite_expiry_date: string | null;
  created_at: string;
  project_count: number;
}

export default function EliteAdmin() {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();
  const navigate = useNavigate();
  
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number>(1);
  const [durationUnit, setDurationUnit] = useState<'month' | 'year'>('month');

  useEffect(() => {
    if (!authLoading && !roleLoading) {
      if (!user) {
        navigate('/auth');
      } else if (!isAdmin) {
        navigate('/dashboard');
        toast.error('Access denied. Admin privileges required.');
      }
    }
  }, [user, authLoading, roleLoading, isAdmin, navigate]);

  useEffect(() => {
    if (user && isAdmin) {
      fetchUsers();
    }
  }, [user, isAdmin]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Fetch all profiles with their subscription info
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get project counts for each user
      const usersWithCounts = await Promise.all(
        (profiles || []).map(async (profile) => {
          const { count } = await supabase
            .from('projects')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', profile.user_id);

          return {
            id: profile.id,
            user_id: profile.user_id,
            email: profile.email,
            name: profile.name,
            subscription_tier: profile.subscription_tier,
            elite_expiry_date: profile.elite_expiry_date,
            created_at: profile.created_at,
            project_count: count || 0,
          };
        })
      );

      setUsers(usersWithCounts);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const setEliteSubscription = async (userId: string, durationMonths: number) => {
    try {
      const now = new Date();
      const expiryDate = new Date(now.setMonth(now.getMonth() + durationMonths));
      
      const { error } = await supabase
        .from('profiles')
        .update({ 
          subscription_tier: 'elite',
          elite_expiry_date: expiryDate.toISOString()
        })
        .eq('user_id', userId);

      if (error) throw error;

      toast.success('Elite subscription activated successfully!');
      fetchUsers(); // Refresh the user list
      setSelectedUserId(null);
    } catch (error) {
      console.error('Error setting elite subscription:', error);
      toast.error('Failed to set elite subscription');
    }
  };

  const removeEliteSubscription = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          subscription_tier: 'free',
          elite_expiry_date: null
        })
        .eq('user_id', userId);

      if (error) throw error;

      toast.success('Elite subscription removed successfully!');
      fetchUsers(); // Refresh the user list
    } catch (error) {
      console.error('Error removing elite subscription:', error);
      toast.error('Failed to remove elite subscription');
    }
  };

  const handleSetElite = async () => {
    if (!selectedUserId) return;

    const durationInMonths = durationUnit === 'month' ? selectedDuration : selectedDuration * 12;
    await setEliteSubscription(selectedUserId, durationInMonths);
  };

  if (authLoading || roleLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-foreground/40" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <main className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 md:py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mono-label text-[10px] text-lime">System control</p>
            <h1 className="metal-text mt-2 font-display text-4xl font-semibold tracking-tight">Elite Admin</h1>
            <p className="mt-2 text-sm text-white/50">Subscription management</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/admin')} className="rounded-full">Main admin</Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/admin/elite')} className="rounded-full">
              <Crown className="mr-2 h-4 w-4" /> Elite admin
            </Button>
          </div>
        </div>
        {/* Elite Duration Management Section */}
        <div className="mb-8">
          <Card className="border-foreground/10 shadow-studio bg-white/[0.05] backdrop-blur-sm">
            <CardHeader className="bg-lime/[0.05] border-b border-lime/20 px-8 py-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-lime/15 border border-lime/30 flex items-center justify-center shadow-sm">
                  <Crown className="w-6 h-6 text-lime" />
                </div>
                <div>
                  <CardTitle className="text-xl font-display tracking-tight text-white">Elite Subscription Management</CardTitle>
                  <CardDescription className="text-white/55">
                    Set duration for elite subscriptions
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="flex flex-wrap items-end gap-4">
                <div className="space-y-2">
                  <Label htmlFor="duration" className="text-lime">Duration</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="1"
                    value={selectedDuration}
                    onChange={(e) => setSelectedDuration(parseInt(e.target.value) || 1)}
                    className="w-32 border-lime/30 focus-visible:ring-lime"
                    placeholder="Duration"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="unit" className="text-lime">Unit</Label>
                  <Select value={durationUnit} onValueChange={(value: 'month' | 'year') => setDurationUnit(value)}>
                    <SelectTrigger id="unit" className="w-32 border-lime/30 focus:ring-lime">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="month">Month(s)</SelectItem>
                      <SelectItem value="year">Year(s)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  onClick={handleSetElite}
                  disabled={!selectedUserId}
                  className="bg-lime/100 hover:bg-amber-600 text-white rounded-xl shadow-lg shadow-lime-500/20"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Set Elite Subscription
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card className="border-foreground/10 shadow-studio bg-white/[0.05] backdrop-blur-sm overflow-hidden">
          <CardHeader className="bg-white/[0.02] border-b border-white/[0.07] px-8 py-6">
            <CardTitle className="text-xl font-display tracking-tight text-white">User Subscription Management</CardTitle>
            <CardDescription className="text-white/55">
              Manage elite subscriptions for all users
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-background">
                <TableRow className="hover:bg-transparent border-white/10">
                  <TableHead className="pl-8 text-white/45 font-medium">Name</TableHead>
                  <TableHead className="text-white/45 font-medium">Email</TableHead>
                  <TableHead className="text-white/45 font-medium">Projects</TableHead>
                  <TableHead className="text-white/45 font-medium">Status</TableHead>
                  <TableHead className="text-white/45 font-medium">Expiry</TableHead>
                  <TableHead className="text-white/45 font-medium">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.user_id} className="hover:bg-white/[0.03] border-white/[0.07] transition-colors">
                    <TableCell className="pl-8 font-medium text-white/90">{u.name}</TableCell>
                    <TableCell className="text-white/55">{u.email}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-lime">{u.project_count}</span>
                        <span className="text-xs text-white/40">projects</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={`rounded-full px-3 py-0.5 border-0 font-normal ${
                          u.subscription_tier === 'elite' 
                            ? 'bg-lime/10 text-lime ring-1 ring-lime/40' 
                            : 'bg-white/[0.06] text-foreground/60'
                        }`}
                      >
                        {u.subscription_tier === 'elite' ? (
                          <><Crown className="w-3 h-3 mr-1.5 fill-lime/40" /> Elite Member</>
                        ) : 'Free Tier'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {u.subscription_tier === 'elite' && u.elite_expiry_date ? (
                        <div className="flex items-center gap-1 text-xs">
                          <Clock className="w-3 h-3 text-lime/80" />
                          {new Date(u.elite_expiry_date).toLocaleDateString()}
                        </div>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {u.subscription_tier === 'elite' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeEliteSubscription(u.user_id)}
                            className="rounded-full text-xs font-medium border-white/15 text-lime hover:bg-lime/10"
                          >
                            <X className="w-3 h-3 mr-1" />
                            Remove Elite
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedUserId(u.user_id);
                              setSelectedDuration(1);
                              setDurationUnit('month');
                            }}
                            className="rounded-full text-xs font-medium border-white/15 text-foreground/60 hover:bg-white/[0.06] hover:text-lime"
                          >
                            <Crown className="w-3 h-3 mr-1" />
                            Set Elite
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
    </main>
  );
}