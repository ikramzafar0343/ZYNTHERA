import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { Card, CardHeader, CardTitle, CardContent } from '@components/ui/Card';
import Button from '@components/ui/Button';
import { cn } from '@utils/cn';
import { useRecommendations } from '@hooks/useRecommendations';
import Skeleton from '@components/ui/Skeleton';
import { useState } from 'react';

const Recommendations = () => {
  const { data: recommendations, isLoading } = useRecommendations();
  const [selected, setSelected] = useState(null);

  const getIcon = (iconName) => {
    const Icon = Icons[iconName] || Icons.FiActivity;
    return <Icon size={24} aria-hidden="true" />;
  };

  const closeModal = () => setSelected(null);

  return (
    <div className="p-6 lg:p-10 space-y-8 bg-slate-50/30 min-h-screen">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-[900] text-slate-900 tracking-tight">AI Recommendations</h1>
          <p className="text-sm font-medium text-slate-500">Personalized wellness activities generated for you</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[9px] font-bold uppercase tracking-wider border border-blue-100/50">
          <Icons.HiOutlineSparkles className="animate-pulse" aria-hidden="true" />
          Powered by Emotion AI
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-[2rem]" />)
        ) : recommendations?.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-500 font-medium">
            No recommendations at the moment. Complete an emotion analysis to get started!
          </div>
        ) : (
          recommendations.map((rec, i) => (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card
                onClick={() => {
                  if (rec?.resourceId || rec?.resource) setSelected(rec);
                }}
                className={cn(
                  "h-full rounded-[2rem] border-none shadow-xl shadow-slate-200/40 bg-white hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 group overflow-hidden flex flex-col",
                  (rec?.resourceId || rec?.resource) ? "cursor-pointer" : "cursor-default"
                )}
              >
                <div className={cn(
                  "h-2 w-full",
                  rec.color === 'blue' ? "bg-blue-500" :
                  rec.color === 'purple' ? "bg-purple-500" :
                  rec.color === 'emerald' ? "bg-emerald-500" : 
                  rec.color === 'red' ? "bg-red-500" : "bg-indigo-500"
                )} aria-hidden="true" />
                <CardHeader className="p-6 pb-0">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:rotate-12",
                    rec.color === 'blue' ? "bg-blue-50 text-blue-600" :
                    rec.color === 'purple' ? "bg-purple-50 text-purple-600" :
                    rec.color === 'emerald' ? "bg-emerald-50 text-emerald-600" :
                    rec.color === 'red' ? "bg-red-50 text-red-600" : "bg-indigo-50 text-indigo-600"
                  )}>
                    {getIcon(rec.icon)}
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <span className={cn(
                      "text-[9px] font-bold uppercase tracking-widest",
                      rec.color === 'blue' ? "text-blue-500" :
                      rec.color === 'purple' ? "text-purple-500" :
                      rec.color === 'emerald' ? "text-emerald-500" :
                      rec.color === 'red' ? "text-red-500" : "text-indigo-500"
                    )}>{rec.category}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">{rec.duration}</span>
                  </div>
                  <CardTitle className="text-lg font-display font-bold text-slate-800 leading-tight group-hover:text-blue-600 transition-colors">{rec.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-4 flex-1">
                  <p className="text-[12px] text-slate-500 leading-relaxed mb-6">{rec.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-50">
                    <span className={cn(
                      "text-[9px] font-bold uppercase px-2 py-0.5 rounded-md",
                      rec.priority === 'Critical' ? "bg-red-100 text-red-600" :
                      rec.priority === 'High' ? "bg-orange-50 text-orange-600" : "bg-blue-50 text-blue-600"
                    )}>{rec.priority} Priority</span>
                    <Icons.FiArrowRight className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" size={18} aria-hidden="true" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center p-4 bg-slate-950/40 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-3xl my-8 bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100">
            <div className="p-8 flex items-start justify-between gap-4 border-b border-slate-50">
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recommended Resource</p>
                <h2 className="text-xl font-display font-black text-slate-900 mt-2 truncate">{selected?.resource?.title || selected.title}</h2>
                <p className="text-[11px] font-semibold text-slate-500 mt-1">
                  {selected?.resource?.category || selected.category}{selected?.resource?.type ? ` • ${selected.resource.type}` : ''}{selected?.resource?.duration ? ` • ${selected.resource.duration}` : ''}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all"
                aria-label="Close"
              >
                <Icons.FiX size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              {(selected?.resource?.image || selected?.resource?.thumbnail) && (
                <div className="w-full h-64 rounded-[2rem] overflow-hidden bg-slate-50 border border-slate-100">
                  <img
                    src={selected.resource.image || selected.resource.thumbnail}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-sm font-display font-black text-slate-900">Content</h3>
                <div className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100">
                  <p className="text-[13px] font-medium text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selected?.resource?.content || selected?.resource?.description || 'No content available.'}
                  </p>
                </div>
              </div>

              {selected?.resource?.url && (
                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    className="rounded-2xl bg-blue-600 shadow-xl shadow-blue-600/20"
                    onClick={() => window.open(selected.resource.url, '_blank', 'noopener,noreferrer')}
                  >
                    Open Link
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8 relative overflow-hidden">
          <Icons.HiOutlineSparkles className="absolute -top-10 -right-10 text-blue-500/5 text-[15rem] rotate-12" aria-hidden="true" />
          <CardHeader className="p-0 mb-6">
            <CardTitle className="text-xl font-display font-bold text-slate-800">Why these tasks?</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-6 relative z-10">
            <p className="text-[14px] text-slate-600 leading-relaxed">
              Our AI engine analyzed your recent emotional data. We've detected patterns in your mood fluctuations and stress levels to curate these specific activities to help you maintain balance.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Focus Area</span>
                <span className="text-[13px] font-bold text-slate-800">Emotional Balance</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Recommended Mode</span>
                <span className="text-[13px] font-bold text-slate-800">Guided Relaxation</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.1),transparent)]" aria-hidden="true" />
          <CardHeader className="p-0 mb-6 relative z-10">
            <CardTitle className="text-xl font-display font-bold text-white">Daily Meditation</CardTitle>
          </CardHeader>
          <CardContent className="p-0 space-y-8 relative z-10 text-center">
            <div className="w-24 h-24 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center mx-auto relative group cursor-pointer">
               <div className="absolute inset-0 bg-white/20 rounded-full animate-ping opacity-20" aria-hidden="true" />
               <Icons.FiCloud size={40} className="group-hover:scale-110 transition-transform" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h4 className="text-lg font-display font-bold">Deep Breathing Session</h4>
              <p className="text-white/60 text-[11px] uppercase font-bold tracking-[0.2em]">Available Now</p>
            </div>
            <Button className="w-full bg-white text-blue-600 hover:bg-blue-50 h-14 rounded-2xl font-display font-black text-sm shadow-xl shadow-black/10 border-none transition-all hover:scale-[1.02] active:scale-95">
              Begin Session
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Recommendations;
