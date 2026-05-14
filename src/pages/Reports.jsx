import { useState } from 'react';
import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { Card, CardHeader, CardTitle } from '@components/ui/Card';
import Button from '@components/ui/Button';
import { cn } from '@utils/cn';
import { useReport } from '@hooks/useReport';
import Skeleton from '@components/ui/Skeleton';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Reports = () => {
  const [range, setRange] = useState('weekly');
  const { data: report, isLoading } = useReport(range);

  if (isLoading) {
    return (
      <div className="p-6 lg:p-10 space-y-8 bg-slate-50/30 min-h-screen">
        <Skeleton className="h-64 rounded-[2.5rem]" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-[2rem]" />)}
        </div>
        <Skeleton className="h-80 rounded-[2.5rem]" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 space-y-8 bg-slate-50/30 min-h-screen pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-[900] text-slate-900 tracking-tight">Mental Health Report</h1>
          <p className="text-sm font-medium text-slate-500">AI-generated emotional well-being analysis</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white border border-slate-100 p-1 rounded-xl shadow-sm">
            {['weekly', 'monthly'].map((tab) => (
              <button 
                key={tab} 
                onClick={() => setRange(tab)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all uppercase tracking-widest",
                  range === tab ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-500 hover:text-slate-800"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 h-11 text-[11px] font-bold shadow-lg shadow-blue-600/20 flex items-center gap-2 border-none">
            <Icons.FiDownload size={16} />
            Export PDF
          </Button>
        </div>
      </header>

      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8 relative overflow-hidden">
        <CardHeader className="p-0 mb-6 flex flex-row items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
            <Icons.HiOutlineSparkles size={20} />
          </div>
          <CardTitle className="text-lg font-display font-bold text-slate-800 tracking-tight">AI Executive Summary</CardTitle>
        </CardHeader>
        <div className="space-y-6 relative z-10">
          <p className="text-[14px] text-slate-600 leading-relaxed max-w-4xl italic">
            "Based on your recent interactions, your emotional stability is currently <span className="text-emerald-600 font-bold">{report?.summary.stabilityRating > 70 ? 'Strong' : 'Improving'}</span>. 
            We've observed a {report?.summary.improvement} improvement in your mood consistency compared to last period."
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: "Mood Trend", val: report?.summary.improvement, icon: Icons.FiArrowUp, color: "emerald" },
              { label: "Stress Index", val: `${report?.summary.stressIndex}/100`, icon: Icons.FiActivity, color: "orange" },
              { label: "Risk Level", val: report?.summary.riskLevel, icon: Icons.HiOutlineShieldCheck, color: "emerald" }
            ].map((stat, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center",
                  stat.color === 'emerald' ? "bg-emerald-100 text-emerald-600" : "bg-orange-100 text-orange-600"
                )}>
                  <stat.icon size={16} />
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">{stat.label}</span>
                  <span className={cn("text-[11px] font-bold", stat.color === 'emerald' ? "text-emerald-600" : "text-orange-600")}>{stat.val}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
        {[
          { label: "Avg Mood", val: report?.summary.avgMood, color: "emerald" },
          { label: "Stress Index", val: report?.summary.stressIndex, color: "orange" },
          { label: "Anxiety Score", val: Math.round(report?.indicators.anxiety * 100), color: "orange" },
          { label: "Stability", val: report?.summary.stabilityRating, color: "emerald" },
          { label: "Wellness Index", val: 85, color: "emerald" }
        ].map((score, i) => (
          <Card key={i} className="rounded-[2rem] border-none shadow-xl shadow-slate-200/30 bg-white p-6 flex flex-col items-center text-center">
            <div className="relative w-20 h-20 mb-4">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                <motion.circle 
                  initial={{ strokeDasharray: "0 264" }}
                  animate={{ strokeDasharray: `${(score.val / 100) * 264} 264` }}
                  transition={{ duration: 1.5, ease: "circOut" }}
                  cx="50" cy="50" r="42" fill="none" 
                  stroke={score.color === 'emerald' ? "#10b981" : "#f59e0b"} 
                  strokeWidth="8" strokeLinecap="round" 
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-display font-black text-slate-800">{score.val}</span>
              </div>
            </div>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tight h-6 flex items-center">{score.label}</span>
          </Card>
        ))}
      </div>

      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
        <CardHeader className="p-0 mb-10">
          <CardTitle className="text-lg font-display font-bold text-slate-800">Emotional Trend Analysis</CardTitle>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Historical mood patterns for the selected period</p>
        </CardHeader>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={report?.moodTrend}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="#94a3b8" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false} 
                tickFormatter={(val) => new Date(val).toLocaleDateString([], { month: 'short', day: 'numeric' })}
              />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} domain={[0, 10]} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#ffffff', 
                  border: '1px solid #f1f5f9',
                  borderRadius: '16px',
                  boxShadow: '0 20px 25px -5px rgba(0,0,0,0.05)'
                }}
              />
              <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

export default Reports;
