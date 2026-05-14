import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { 
  FiUsers, 
  FiActivity, 
  FiTrendingUp, 
  FiChevronUp, 
  FiChevronDown,
  FiShield,
  FiAlertCircle,
  FiFileText,
  FiArrowRight,
  FiUserPlus,
  FiClock,
  FiDollarSign
} from 'react-icons/fi';
import * as Icons from '@components/ui/Icon';
import { HiOutlineSparkles } from 'react-icons/hi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle } from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { cn } from '@utils/cn';
import { useAdminAnalytics } from '@hooks/useAdmin';
import Skeleton from '@components/ui/Skeleton';

const AdminOverview = () => {
  const { data: analytics, isLoading } = useAdminAnalytics();

  const stats = [
    { label: 'Total Users', value: analytics?.totalUsers || 0, trend: '+12.5%', icon: FiUsers, color: 'blue' },
    { label: 'New Users', value: analytics?.newUsers || 0, trend: '+4.2%', icon: FiShield, color: 'indigo' },
    { label: 'AI Interactions', value: analytics?.totalAnalyses || 0, trend: '+28.4%', icon: FiActivity, color: 'emerald' },
    { label: 'Avg Mood', value: analytics?.avgMoodScore?.toFixed(1) || 0, trend: '-15.0%', icon: FiAlertCircle, color: 'red' },
  ];

  if (isLoading) {
    return (
      <div className="space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-[2.5rem]" />)}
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
        <title>Admin Overview | ZYNTHERA</title>
      </Helmet>
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight leading-none">Enterprise Overview</h1>
          <p className="text-sm font-medium text-slate-500">Real-time platform metrics and AI system health</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="bg-white border-slate-100 text-slate-600 shadow-sm">
            Export Report
          </Button>
          <Button variant="primary" size="sm" className="bg-blue-600 shadow-xl shadow-blue-600/20">
            System Settings
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-6 group">
              <div className="flex justify-between items-start mb-6">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xl transition-transform group-hover:scale-110",
                  stat.color === 'blue' ? "bg-blue-600 shadow-blue-600/20" :
                  stat.color === 'indigo' ? "bg-indigo-600 shadow-indigo-600/20" :
                  stat.color === 'emerald' ? "bg-emerald-600 shadow-emerald-600/20" : "bg-red-600 shadow-red-600/20"
                )}>
                  <stat.icon size={24} />
                </div>
                <Badge variant="glass" className="text-[10px] font-bold">
                  {stat.trend}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-2xl font-display font-black text-slate-900">{stat.value}</h3>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AdminOverview;
