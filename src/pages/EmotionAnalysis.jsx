import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { Card } from '@components/ui/Card';
import Button from '@components/ui/Button';
import { cn } from '@utils/cn';
import { useAnalyzeEmotion } from '@hooks/useAnalysis';
import { useToast } from '@context/ToastContext';

const EmotionAnalysis = () => {
  const [text, setText] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const analyzeMutation = useAnalyzeEmotion();
  const { addToast } = useToast();

  const clamp01 = (n) => Math.max(0, Math.min(1, Number(n) || 0));

  const computeWellnessScore = (result) => {
    const sentiment = String(result?.sentiment || '').toUpperCase();
    const stressLevel = String(result?.stressLevel || '').toUpperCase();
    const stressIndicator = clamp01(result?.indicators?.stress);

    const sentimentScore = sentiment === 'POSITIVE' ? 85 : sentiment === 'NEUTRAL' ? 60 : 35;
    const stressPercent = stressLevel === 'HIGH' ? 85 : stressLevel === 'MEDIUM' ? 55 : 20;
    const indicatorPenalty = Math.round(Math.min(25, stressIndicator * 25));
    const score = Math.round((sentimentScore * 0.6) + ((100 - stressPercent) * 0.4)) - indicatorPenalty;
    return Math.max(0, Math.min(100, score));
  };

  const buildEarlyDetection = (result) => {
    const indicators = result?.indicators || {};
    const anxiety = clamp01(indicators.anxiety);
    const depression = clamp01(indicators.depression);
    const stress = clamp01(indicators.stress);
    const confidence = clamp01(result?.confidence);

    const storedRisk = String(result?.riskLevel || '').toUpperCase();
    const stressLevel = String(result?.stressLevel || '').toUpperCase();

    const computedRisk =
      storedRisk === 'HIGH' || storedRisk === 'MEDIUM' || storedRisk === 'LOW'
        ? storedRisk
        : stressLevel === 'HIGH' || Math.max(anxiety, depression, stress) >= 0.85
          ? 'MEDIUM'
          : stressLevel === 'MEDIUM' || Math.max(anxiety, depression, stress) >= 0.6
            ? 'LOW'
            : 'LOW';

    const seekHelp = computedRisk === 'HIGH' || (stressLevel === 'HIGH' && Math.max(anxiety, depression, stress) >= 0.75);

    const message = seekHelp
      ? 'Consider reaching out to a trusted person or a professional. If you feel unsafe, contact your local emergency number.'
      : computedRisk === 'MEDIUM'
        ? 'Your signals suggest higher strain. Try a coping strategy and monitor how you feel over time.'
        : 'Your signals look manageable. Keep tracking and use small self-care steps.';

    return {
      anxiety,
      depression,
      stress,
      confidence,
      riskLevel: computedRisk,
      seekHelp,
      message,
    };
  };

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    try {
      const result = await analyzeMutation.mutateAsync({ text });
      setAnalysisResult(result);
      addToast('Analysis complete!', 'success');
    } catch (error) {
      addToast(error.message || 'Analysis failed', 'error');
    }
  };

  const steps = [
    { label: "Processing text", status: analyzeMutation.isPending ? "loading" : "complete" },
    { label: "Detecting sentiment", status: analyzeMutation.isPending ? "pending" : "complete" },
    { label: "Calculating stress level", status: analyzeMutation.isPending ? "pending" : "complete" },
    { label: "Generating insights", status: analyzeMutation.isPending ? "pending" : "complete" }
  ];

  return (
    <div className="p-6 lg:p-10 space-y-8 bg-slate-50/30 min-h-screen">
      <header className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-[900] text-slate-900 tracking-tight">Emotion Analysis</h1>
          <p className="text-sm font-medium text-slate-500">AI-powered emotional intelligence at your service</p>
        </div>
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full text-[9px] font-bold uppercase tracking-wider border border-blue-100/50">
          <Icons.HiOutlineSparkles className="animate-pulse" />
          Powered by Emotion Engine
        </div>
      </header>

      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-display font-bold text-slate-800">Share Your Feelings</h2>
          <Button 
            onClick={handleAnalyze}
            disabled={analyzeMutation.isPending || !text.trim()}
            className="bg-blue-600 shadow-lg shadow-blue-600/20 px-8 rounded-2xl"
          >
            {analyzeMutation.isPending ? 'Analyzing...' : 'Analyze Now'}
          </Button>
        </div>
        <div className="relative">
          <textarea 
            className="w-full h-40 p-6 bg-slate-50 border border-slate-100 rounded-[1.5rem] text-sm text-slate-600 leading-relaxed focus:ring-8 focus:ring-blue-500/5 focus:bg-white focus:border-blue-500/30 transition-all duration-500 resize-none"
            placeholder="Write down how you're feeling today... Our AI will help you understand your emotional state."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="absolute bottom-4 right-6 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
            {text.length} / 500
          </div>
        </div>
      </Card>

      <AnimatePresence mode="wait">
        {analyzeMutation.isPending && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-gradient-to-br from-indigo-50/50 to-blue-50/50 p-10 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-white shadow-xl flex items-center justify-center text-blue-600 mb-6 animate-spin">
                <Icons.HiOutlineSparkles size={32} />
              </div>
              <h3 className="text-xl font-display font-[900] text-slate-900 mb-8">Analyzing your emotional landscape...</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 max-w-md w-full">
                {steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-3">
                    {step.status === 'complete' ? (
                      <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                        <Icons.FiCheck size={12} />
                      </div>
                    ) : step.status === 'loading' ? (
                      <Icons.FiRefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-200" />
                    )}
                    <span className={cn(
                      "text-[11px] font-bold tracking-tight",
                      step.status === 'complete' ? "text-emerald-600" : 
                      step.status === 'loading' ? "text-blue-600" : "text-slate-300"
                    )}>
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {analysisResult && !analyzeMutation.isPending && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            {(() => {
              const wellnessScore = Number.isFinite(Number(analysisResult?.wellnessScore))
                ? Math.round(Number(analysisResult.wellnessScore))
                : computeWellnessScore(analysisResult);
              const early = buildEarlyDetection(analysisResult);

              return (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="rounded-[2rem] border-none shadow-xl shadow-slate-200/30 bg-white p-6 border-l-4 border-blue-500">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 mb-4">
                        <Icons.FiSmile size={20} />
                      </div>
                      <h4 className="text-sm font-display font-bold text-slate-800">{analysisResult.primaryEmotion} Detected</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                        Confidence: {Math.round(analysisResult.confidence * 100)}%
                      </p>
                    </Card>

                    <Card className="rounded-[2rem] border-none shadow-xl shadow-slate-200/30 bg-white p-6 border-l-4 border-orange-500">
                      <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 mb-4">
                        <Icons.FiActivity size={20} />
                      </div>
                      <h4 className="text-sm font-display font-bold text-slate-800">Stress Level: {analysisResult.stressLevel}</h4>
                      <div className="mt-4 flex gap-1 h-1.5">
                        <div className={cn("flex-1 rounded-full", analysisResult.stressLevel === 'LOW' ? "bg-emerald-500" : "bg-slate-100")} />
                        <div className={cn("flex-1 rounded-full", analysisResult.stressLevel === 'MEDIUM' ? "bg-orange-400" : "bg-slate-100")} />
                        <div className={cn("flex-1 rounded-full", analysisResult.stressLevel === 'HIGH' ? "bg-red-500" : "bg-slate-100")} />
                      </div>
                    </Card>

                    <Card className="rounded-[2rem] border-none shadow-xl shadow-slate-200/30 bg-white p-6 border-l-4 border-purple-500">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 mb-4">
                        <Icons.HiOutlineSparkles size={20} />
                      </div>
                      <h4 className="text-sm font-display font-bold text-slate-800">Wellness Score: {wellnessScore}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                        Sentiment: {analysisResult.sentiment}
                      </p>
                    </Card>
                  </div>

                  <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
                    <div className="flex items-start justify-between gap-4 mb-8">
                      <div className="flex items-center gap-3">
                        <Icons.FiShield className={cn(
                          early.seekHelp ? "text-red-600" : early.riskLevel === 'MEDIUM' ? "text-orange-500" : "text-emerald-600"
                        )} size={22} />
                        <div>
                          <h3 className="text-lg font-display font-bold text-slate-800">Early Detection Summary</h3>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Not a diagnosis • Use as guidance</p>
                        </div>
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                        early.seekHelp ? "bg-red-50 text-red-700 border-red-100" :
                        early.riskLevel === 'MEDIUM' ? "bg-orange-50 text-orange-700 border-orange-100" :
                        "bg-emerald-50 text-emerald-700 border-emerald-100"
                      )}>
                        {early.seekHelp ? 'Seek Help' : early.riskLevel === 'MEDIUM' ? 'Elevated' : 'Stable'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {[
                        { key: 'stress', label: 'Stress', val: early.stress },
                        { key: 'anxiety', label: 'Anxiety', val: early.anxiety },
                        { key: 'depression', label: 'Depression', val: early.depression },
                      ].map((item) => (
                        <div key={item.key} className="p-6 rounded-[2rem] bg-slate-50 border border-slate-100">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</span>
                            <span className="text-[12px] font-display font-black text-slate-800">{Math.round(item.val * 100)}%</span>
                          </div>
                          <div className="h-2 w-full bg-white rounded-full overflow-hidden border border-slate-100">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                item.val >= 0.75 ? "bg-red-500" : item.val >= 0.45 ? "bg-orange-400" : "bg-emerald-500"
                              )}
                              style={{ width: `${Math.round(item.val * 100)}%` }}
                            />
                          </div>
                          <p className="mt-3 text-[11px] font-semibold text-slate-500">
                            Confidence: {Math.round(early.confidence * 100)}%
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 p-5 rounded-[2rem] border border-slate-100 bg-white">
                      <p className="text-[12px] font-semibold text-slate-600 leading-relaxed">{early.message}</p>
                    </div>
                  </Card>

                  <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8">
                    <div className="flex items-center gap-3 mb-8">
                      <Icons.FiTrendingUp className="text-blue-600" size={24} />
                      <h3 className="text-lg font-display font-bold text-slate-800">Detailed Indicators</h3>
                    </div>
                    <div className="space-y-6">
                      {Object.entries(analysisResult.indicators).map(([key, val]) => (
                        <div key={key} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-widest">{key}</span>
                            <span className="text-[11px] font-display font-black text-slate-800">{Math.round(val * 100)}%</span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${val * 100}%` }}
                              className={cn(
                                "h-full rounded-full",
                                val > 0.7 ? "bg-red-500" : val > 0.4 ? "bg-orange-400" : "bg-emerald-500"
                              )}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EmotionAnalysis;
