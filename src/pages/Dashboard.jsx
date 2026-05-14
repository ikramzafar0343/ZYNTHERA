import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@context/AuthContext';
import { Link } from 'react-router-dom';
import { ROUTES } from '@constants';
import { Card, CardHeader, CardTitle, CardContent } from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import { cn } from '@utils/cn';
import * as Icons from '@components/ui/Icon';
import { useDashboardStats } from '@hooks/useAnalysis';
import Skeleton from '@components/ui/Skeleton';

const Dashboard = () => {
  const { user } = useAuth();
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="p-6 lg:p-10 space-y-8 bg-slate-50/30 min-h-screen">
        <Skeleton className="h-64 w-full rounded-[3rem]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Skeleton className="h-64 rounded-[2.5rem]" />
              <Skeleton className="h-64 rounded-[2.5rem]" />
            </div>
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-full rounded-[2.5rem]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-8 bg-slate-50/30 min-h-screen">
      <Helmet>
        <title>Dashboard | ZYNTHERA - Your AI Wellness Companion</title>
      </Helmet>
      
      {/* Top Banner Widget */}
      <section className="relative overflow-hidden rounded-[3rem] bg-slate-900 text-white p-10 shadow-[0_24px_48px_-12px_rgba(15,23,42,0.25)] border border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(37,99,235,0.15),transparent)]" />
        <div className="absolute -top-24 -right-24 w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[100px]" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-1">
              <span className="text-blue-400 font-bold uppercase tracking-[0.3em] text-[10px]">Wellness Index</span>
              <div className="flex items-baseline gap-3">
                <h2 className="text-[72px] font-display font-[900] tracking-[-0.06em] text-white leading-none">
                  {stats?.wellnessIndex || 0}
                </h2>
                <span className="text-xl font-display font-bold text-blue-400/30">/100</span>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Badge variant="success" className="w-fit bg-blue-500/10 border-blue-500/20 text-blue-300">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse mr-2" />
                {stats?.wellnessIndex > 80 ? 'Optimal Condition' : 'Stable Condition'}
              </Badge>
              <p className="text-blue-100/50 text-[13px] leading-relaxed max-w-[280px] font-medium italic">
                "Welcome back, {user?.name}. Your cognitive and emotional metrics are {stats?.wellnessIndex > 70 ? 'positive' : 'recovering'}."
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <div className="bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 relative overflow-hidden group hover:bg-white/[0.04] transition-all duration-700 max-w-sm w-full shadow-2xl">
              <div className="absolute -top-4 -left-4 text-white/5 text-[8rem] group-hover:scale-110 group-hover:-rotate-12 transition-all duration-1000">
                <Icons.FiMessageCircle size={128} />
              </div>
              <div className="relative z-10 space-y-5">
                <p className="italic text-xl text-blue-50 font-medium leading-[1.6] tracking-tight">
                  "{stats?.dailyInsight?.text || "The secret of health for both mind and body is not to mourn for the past, but to live in the present."}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-gradient-to-r from-blue-400/40 to-transparent" />
                  <p className="text-[9px] font-bold text-blue-400 uppercase tracking-[0.25em] whitespace-nowrap">
                    {stats?.dailyInsight?.author || "Daily Insight"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center lg:items-end gap-6">
             <div className="relative group cursor-pointer">
               <div className="absolute inset-0 bg-blue-500 blur-[30px] opacity-20 group-hover:opacity-40 animate-pulse transition-opacity duration-700" />
               <div className="relative w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-blue-700 via-blue-600 to-blue-400 flex items-center justify-center text-5xl shadow-[0_16px_32px_-8px_rgba(37,99,235,0.4)] border-4 border-white/20 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                 <Icons.FiSmile className="text-white text-5xl" />
               </div>
             </div>
             <div className="text-center lg:text-right space-y-1">
               <h3 className="font-display font-[900] text-2xl text-white tracking-tight">Peak Balance</h3>
               <p className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.2em] opacity-80">System Status: Stable</p>
             </div>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card hoverable className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/40 bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-2 p-8">
                <CardTitle className="text-base text-slate-800">Recent Moods</CardTitle>
                <Link to={ROUTES.MOOD_TRACKER} className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center hover:bg-blue-100 transition-colors">
                   <Icons.FiBarChart2 className="text-blue-500 text-lg" />
                </Link>
              </CardHeader>
              <CardContent className="space-y-8 p-8 pt-0">
                <div className="h-32 w-full relative pt-2">
                   <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                     {stats?.moodTrend && stats.moodTrend.length > 0 && (
                       <>
                         <path 
                           d={`M0,35 ${stats.moodTrend.map((val, i) => `L${(i/(stats.moodTrend.length - 1 || 1))*100},${35-(val*3)}`).join(' ')} L100,40 L0,40 Z`} 
                           fill="rgba(37, 99, 235, 0.1)" 
                         />
                         <path 
                           d={`M0,35 ${stats.moodTrend.map((val, i) => `L${(i/(stats.moodTrend.length - 1 || 1))*100},${35-(val*3)}`).join(' ')}`} 
                           fill="none" 
                           stroke="#2563eb" 
                           strokeWidth="2.5" 
                           strokeLinecap="round" 
                         />
                       </>
                     )}
                   </svg>
                   <div className="flex justify-between mt-4 px-1 text-[8px] font-bold text-slate-300 uppercase tracking-widest border-t border-slate-50 pt-2">
                     {(() => {
                       const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                       const today = new Date().getDay();
                       const last7Days = [];
                       for (let i = 6; i >= 0; i--) {
                         last7Days.push(days[(today - i + 7) % 7]);
                       }
                       return last7Days.map(day => <span key={day}>{day}</span>);
                     })()}
                   </div>
                </div>
              </CardContent>
            </Card>

            <Card hoverable className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/40 bg-white">
              <CardHeader className="flex flex-row items-center justify-between p-8 pb-2">
                <CardTitle className="text-base text-slate-800">Stability</CardTitle>
                <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center">
                   <Icons.FiHeart className="text-blue-500 text-lg" />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center space-y-6 p-8 pt-2">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle className="text-slate-50" strokeWidth="8" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
                    <motion.circle 
                      initial={{ strokeDasharray: "0 251" }}
                      animate={{ strokeDasharray: `${((stats?.stabilityIndex || 0) / 100) * 251} 251` }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      className="text-blue-500" 
                      strokeWidth="10" 
                      strokeLinecap="round" 
                      stroke="currentColor" 
                      fill="transparent" 
                      r="40" cx="50" cy="50" 
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-display font-black text-slate-900 tracking-tighter">{stats?.stabilityIndex || 0}%</span>
                    <Badge variant="info" className="mt-1.5 bg-blue-50 text-blue-600 border-blue-100">
                      Stability
                    </Badge>
                  </div>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Mood Consistency</p>
              </CardContent>
            </Card>

            <Card hoverable className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/40 bg-white">
              <CardHeader className="flex flex-row items-center justify-between p-8 pb-2">
                <CardTitle className="text-base text-slate-800">Progress</CardTitle>
                <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center">
                   <Icons.FiStar className="text-orange-500 text-lg" />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col items-center text-center space-y-6 p-8 pt-2">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle className="text-slate-50" strokeWidth="8" stroke="currentColor" fill="transparent" r="40" cx="50" cy="50" />
                    <motion.circle 
                      initial={{ strokeDasharray: "0 251" }}
                      animate={{ strokeDasharray: `${((stats?.wellnessIndex || 0) / 100) * 251} 251` }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      className="text-orange-400" 
                      strokeWidth="10" 
                      strokeLinecap="round" 
                      stroke="currentColor" 
                      fill="transparent" 
                      r="40" cx="50" cy="50" 
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-display font-black text-slate-900 tracking-tighter">+{stats?.wellnessIndex || 0}%</span>
                    <Badge variant="warning" className="mt-1.5 bg-orange-50 text-orange-600 border-orange-100">
                      Progress
                    </Badge>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-900 uppercase tracking-tight">Stress decreased by 19%</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Great progress!</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
