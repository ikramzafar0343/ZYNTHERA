import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import * as Icons from '@components/ui/Icon';
import { Card, CardHeader, CardTitle, CardContent } from '@components/ui/Card';
import Button from '@components/ui/Button';
import Badge from '@components/ui/Badge';
import { cn } from '@utils/cn';
import { useCrisisAlerts, useRespondToAlert } from '@hooks/useCrisis';
import Skeleton from '@components/ui/Skeleton';
import { useToast } from '@context/ToastContext';

const CrisisCenter = () => {
  const { data: alerts, isLoading } = useCrisisAlerts();
  const respondMutation = useRespondToAlert();
  const { addToast } = useToast();

  const handleResolve = async (id) => {
    try {
      await respondMutation.mutateAsync({ id, status: 'RESOLVED' });
      addToast('Alert marked as resolved', 'success');
    } catch (error) {
      addToast(error.message, 'error');
    }
  };

  return (
    <div className="space-y-10">
      <Helmet>
        <title>Crisis Center | ZYNTHERA</title>
      </Helmet>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
            <span className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Emergency Response Unit</span>
          </div>
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">Crisis Center</h1>
          <p className="text-sm font-medium text-slate-500">Real-time monitoring and rapid response management</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-display font-bold text-slate-800">Active Alerts</CardTitle>
                <Badge variant="destructive" className="bg-red-500 text-white border-none">
                  {alerts?.filter(a => a.status === 'PENDING').length || 0} Critical
                </Badge>
              </div>
            </CardHeader>
            <div className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 m-8" />)
              ) : alerts?.length === 0 ? (
                <div className="p-20 text-center text-slate-500 font-medium">
                  No active crisis alerts. Everything is stable.
                </div>
              ) : (
                alerts?.map((alert) => (
                  <div key={alert._id} className="p-8 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex items-start gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
                          alert.severity === 'HIGH' ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"
                        )}>
                          <Icons.FiAlertTriangle size={24} />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <h3 className="text-sm font-bold text-slate-900">{alert.user?.name}</h3>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              {new Date(alert.createdAt).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed">
                            {alert.triggerReason}
                          </p>
                          <div className="flex items-center gap-2 pt-2">
                             <Badge variant="glass" className="text-[8px] h-5 bg-slate-100 border-slate-200">
                               Location: {alert.location || 'Unknown'}
                             </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button 
                          onClick={() => handleResolve(alert._id)}
                          disabled={alert.status === 'RESOLVED'}
                          size="sm" 
                          className={cn(
                            "rounded-xl text-[10px] font-bold px-6",
                            alert.status === 'RESOLVED' ? "bg-emerald-50 text-emerald-600" : "bg-blue-600 text-white"
                          )}
                        >
                          {alert.status === 'RESOLVED' ? 'Resolved' : 'Dispatch Help'}
                        </Button>
                        <Button variant="ghost" size="sm" className="rounded-xl text-[10px] font-bold text-slate-500">
                          View History
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
            <CardTitle className="text-lg font-display font-bold text-slate-800 mb-6">Response Metrics</CardTitle>
            <div className="space-y-8">
              {[
                { label: 'Avg Response Time', val: '4.2m', color: 'text-emerald-500' },
                { label: 'Resolution Rate', val: '98.5%', color: 'text-blue-500' },
                { label: 'Active Personnel', val: '24', color: 'text-indigo-500' },
              ].map(stat => (
                <div key={stat.label} className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</span>
                  <span className={cn("text-xl font-display font-black", stat.color)}>{stat.val}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CrisisCenter;
