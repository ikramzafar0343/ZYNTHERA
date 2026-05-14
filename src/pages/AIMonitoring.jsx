import { Helmet } from 'react-helmet-async';
import * as Icons from '@components/ui/Icon';
import { AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle } from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { cn } from '@utils/cn';
import { useEngineHealth } from '@hooks/useAdmin';
import Skeleton from '@components/ui/Skeleton';

const AIMonitoring = () => {
  const { data: health, isLoading } = useEngineHealth();

  const formatMs = (value) => {
    const n = Number(value);
    return Number.isFinite(n) ? `${Math.round(n)}ms` : '—';
  };

  const formatPercent = (value) => {
    const n = Number(value);
    return Number.isFinite(n) ? `${Math.round(n)}%` : '—';
  };

  const performanceData = [
    { time: '00:00', latency: 120, accuracy: 98 },
    { time: '04:00', latency: 132, accuracy: 97 },
    { time: '08:00', latency: 101, accuracy: 99 },
    { time: '12:00', latency: 154, accuracy: 96 },
    { time: '16:00', latency: health?.latency || 138, accuracy: health?.accuracy || 98 },
  ];

  if (isLoading) {
    return (
      <div className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-[2.5rem]" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Skeleton className="lg:col-span-8 h-80 rounded-[2.5rem]" />
          <Skeleton className="lg:col-span-4 h-80 rounded-[2.5rem]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <Helmet>
        <title>AI Monitoring | ZYNTHERA</title>
      </Helmet>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Engine Status: {health?.status}</span>
          </div>
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">AI Monitoring</h1>
          <p className="text-sm font-medium text-slate-500">Real-time performance metrics of the emotion engine</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="bg-white border-slate-100 text-slate-600 shadow-sm">
            Service Logs
          </Button>
          <Button variant="primary" size="sm" className="bg-blue-600 shadow-xl shadow-blue-600/20">
            Restart Engine
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {[
          { label: 'Avg Latency', value: formatMs(health?.latency), icon: Icons.FiZap, color: 'blue', status: 'Optimal' },
          { label: 'Model Accuracy', value: formatPercent(health?.accuracy), icon: Icons.HiOutlineLightningBolt, color: 'indigo', status: 'High' },
          { label: 'System Memory', value: formatPercent(health?.memory?.usage), icon: Icons.FiCpu, color: 'emerald', status: 'Stable' },
        ].map((stat, i) => (
          <Card key={i} className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8 group">
            <div className="flex justify-between items-start mb-6">
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xl transition-transform group-hover:scale-110",
                stat.color === 'blue' ? "bg-blue-600 shadow-blue-600/20" :
                stat.color === 'indigo' ? "bg-indigo-600 shadow-indigo-600/20" : "bg-emerald-600 shadow-emerald-600/20"
              )}>
                <stat.icon size={24} />
              </div>
              <Badge className="bg-slate-50 border-slate-100 text-slate-500 text-[8px] font-black tracking-widest uppercase">{stat.status}</Badge>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
              <h3 className="text-3xl font-display font-black text-slate-900 tracking-tighter leading-none">{stat.value}</h3>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Card className="lg:col-span-8 rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
          <CardHeader className="p-0 mb-8 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg font-display font-bold text-slate-800">Performance Metrics</CardTitle>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">24h Engine stability & response time</p>
            </div>
          </CardHeader>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#ffffff', 
                    border: '1px solid #f1f5f9',
                    borderRadius: '16px',
                  }}
                />
                <Area type="monotone" dataKey="latency" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorLatency)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8 flex flex-col">
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-lg font-display font-bold text-slate-800">System Logs</CardTitle>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recent technical events</p>
          </CardHeader>
          <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar pr-2">
            {health?.logs?.map((log, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 group hover:bg-white hover:border-blue-100 transition-all">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-black text-slate-400 tracking-widest">{log.time}</span>
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    log.type === 'success' ? "bg-emerald-500" : "bg-blue-500"
                  )} />
                </div>
                <p className="text-[11px] font-bold text-slate-600 leading-snug">{log.msg}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AIMonitoring;
