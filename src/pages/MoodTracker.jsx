import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { Card, CardHeader, CardTitle } from '@components/ui/Card';
import { cn } from '@utils/cn';
import { useMoods, useLogMood, useMoodStats } from '@hooks/useMoods';
import { useToast } from '@context/ToastContext';
import Skeleton from '@components/ui/Skeleton';

const MOOD_OPTIONS = [
  { label: 'Happy', value: 'HAPPY', color: 'bg-emerald-500', icon: Icons.FiSmile },
  { label: 'Calm', value: 'CALM', color: 'bg-blue-500', icon: Icons.FiHeart },
  { label: 'Neutral', value: 'NEUTRAL', color: 'bg-slate-500', icon: Icons.FiMeh },
  { label: 'Anxious', value: 'ANXIOUS', color: 'bg-purple-500', icon: Icons.FiAlertCircle },
  { label: 'Stressed', value: 'STRESSED', color: 'bg-amber-500', icon: Icons.FiActivity },
  { label: 'Sad', value: 'SAD', color: 'bg-red-500', icon: Icons.FiFrown },
];

const MoodTracker = () => {
  const { data: moods, isLoading } = useMoods();
  const { data: stats } = useMoodStats();
  const logMoodMutation = useLogMood();
  const { addToast } = useToast();
  const [selectedMood, setSelectedMood] = useState(null);
  const distribution = stats?.distribution || [];

  const calendarMoods = useMemo(() => {
    const days = Array.from({ length: 35 }).map(() => 'bg-slate-100');
    if (!moods) return days;
    
    // Simple mapping: fill from the end (most recent)
    moods.slice(0, 35).forEach((m, i) => {
      const option = MOOD_OPTIONS.find(o => o.value === m.mood);
      if (option) {
        days[34 - i] = option.color;
      }
    });
    return days;
  }, [moods]);

  const handleLogMood = async (moodValue) => {
    try {
      const scoreMap = { HAPPY: 10, CALM: 8, NEUTRAL: 5, ANXIOUS: 3, STRESSED: 2, SAD: 1 };
      await logMoodMutation.mutateAsync({
        mood: moodValue,
        score: scoreMap[moodValue] || 5,
      });
      addToast(`Mood logged successfully!`, 'success');
      setSelectedMood(null);
    } catch (error) {
      addToast(error.message, 'error');
    }
  };

  const stability = stats?.stability || 0;
  const progress = stats?.progress || 0;
  const aiSummary = stats?.aiSummary || "Log your mood to see AI insights.";
  const stressReduction = stats?.stressReduction || 0;

  return (
    <div className="space-y-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" aria-hidden="true" />
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Live Mood Analytics</span>
          </div>
          <h1 className="text-4xl font-display font-black text-slate-800 tracking-tight">Mood Tracker</h1>
          <p className="text-slate-500 font-medium">Visualize your emotional journey and find patterns</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button className="px-6 py-3 rounded-2xl bg-white border border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-all shadow-sm">
            Export Report
          </button>
          <button 
            onClick={() => setSelectedMood(selectedMood ? null : 'log')}
            className="px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            Log Today's Mood
          </button>
        </div>
      </div>

      {selectedMood === 'log' && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
        >
          {MOOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => handleLogMood(option.value)}
              disabled={logMoodMutation.isPending}
              className={cn(
                "flex flex-col items-center p-6 rounded-[2rem] bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all group",
                logMoodMutation.isPending && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center text-white mb-3 shadow-lg", option.color)}>
                <option.icon size={24} />
              </div>
              <span className="text-xs font-bold text-slate-600">{option.label}</span>
            </button>
          ))}
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Weekly Stats */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Icons.FiHeart size={24} aria-hidden="true" />
              </div>
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg uppercase tracking-wider">Stability</span>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-display font-black text-slate-800">{stability}%</h3>
              <p className="text-[11px] font-bold tracking-tight flex items-center gap-1">
                Mood consistency {stability > 70 && <span className="text-emerald-500 font-medium ml-1 flex items-center gap-0.5"><Icons.FiArrowUp className="w-3 h-3" /> Optimal</span>}
              </p>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                <Icons.FiStar size={24} aria-hidden="true" />
              </div>
              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg uppercase tracking-wider">Progress</span>
            </div>
            <div className="space-y-1">
              <h3 className="text-3xl font-display font-black text-slate-800">{progress >= 0 ? '+' : ''}{progress}%</h3>
              <p className="text-[11px] font-bold tracking-tight">
                Stress decreased by {stressReduction}% <span className="text-slate-400 font-medium ml-1">Great progress!</span>
              </p>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-6">
          <Card className="h-full rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-gradient-to-br from-indigo-50/50 to-blue-50/50 p-8 relative overflow-hidden">
            <Icons.HiOutlineSparkles className="absolute -top-6 -right-6 text-indigo-500/10 text-[10rem] rotate-12" aria-hidden="true" />
            <CardHeader className="p-0 mb-6 flex flex-row items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center text-indigo-600">
                <Icons.HiOutlineSparkles aria-hidden="true" />
              </div>
              <CardTitle className="text-lg font-display font-bold text-slate-800">AI Analysis</CardTitle>
            </CardHeader>
            <div className="relative z-10 space-y-4">
              <p className="text-[13px] assistant-text text-slate-600 leading-relaxed">
                {aiSummary}
              </p>
              <div className="pt-4 border-t border-indigo-100/50">
                <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Generated by AI</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Mood Calendar */}
        <Card className="lg:col-span-12 rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
          <CardHeader className="flex flex-row items-center justify-between p-0 mb-8">
            <div className="space-y-1">
              <CardTitle className="text-lg font-display font-bold text-slate-800">Mood Calendar</CardTitle>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Last 35 Days</span>
            </div>
          </CardHeader>
          <div className="grid grid-cols-7 gap-3">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
              <div key={day} className="text-center text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-2">{day}</div>
            ))}
            {isLoading ? (
              Array.from({ length: 35 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-xl" />
              ))
            ) : (
              calendarMoods.map((mood, i) => (
                <motion.div 
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.01 }}
                  className={cn("h-12 rounded-xl transition-all hover:scale-105 cursor-pointer", mood)} 
                />
              ))
            )}
          </div>
        </Card>

        {/* Bottom Section: Distribution & Stats */}
        <div className="lg:col-span-6">
          <Card className="h-full rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
            <CardHeader className="p-0 mb-8">
              <CardTitle className="text-lg font-display font-bold text-slate-800">Mood Distribution</CardTitle>
            </CardHeader>
            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="35" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                  {distribution.map((s, i) => {
                    const totalCount = distribution.reduce((acc, st) => acc + st.count, 0);
                    const prevCount = distribution.slice(0, i).reduce((acc, st) => acc + st.count, 0);
                    const startAngle = (prevCount / totalCount) * 220;
                    const dashArray = (s.count / totalCount) * 220;
                    const option = MOOD_OPTIONS.find(o => o.value === s._id);
                    return (
                      <motion.circle 
                        key={s._id}
                        initial={{ strokeDasharray: "0 220" }}
                        animate={{ strokeDasharray: `${dashArray} 220` }}
                        transition={{ duration: 1.5, ease: "circOut", delay: i * 0.1 }}
                        cx="50" cy="50" r="35" fill="none" 
                        stroke={option ? (option.color.includes('emerald') ? '#10b981' : option.color.includes('blue') ? '#3b82f6' : option.color.includes('slate') ? '#64748b' : option.color.includes('purple') ? '#a855f7' : option.color.includes('amber') ? '#f59e0b' : '#ef4444') : '#f1f5f9'} 
                        strokeWidth="12" 
                        strokeDashoffset={-startAngle}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stability Index</span>
                  <span className="text-xl font-display font-black text-slate-800">{stability}%</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                {MOOD_OPTIONS.map(item => {
                  const stat = distribution.find(s => s._id === item.value);
                  const totalCount = distribution.reduce((acc, s) => acc + s.count, 0) || 0;
                  const percentage = totalCount ? Math.round((stat?.count || 0) / totalCount * 100) : 0;
                  return (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className={cn("w-2.5 h-2.5 rounded-full", item.color)} aria-hidden="true" />
                      <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-slate-600 tracking-tight">{item.label}</span>
                        <span className="text-[9px] font-medium text-slate-400">{percentage}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MoodTracker;
