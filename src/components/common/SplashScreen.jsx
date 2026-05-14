import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import Button from '@components/ui/Button';

const SplashScreen = ({ onFinish }) => {
  const [loadingStep, setLoadingStep] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const steps = [
    { main: "Initializing AI Wellness Engine...", sub: "Analyzing emotional support modules..." },
    { main: "Syncing mental health data...", sub: "Optimizing personalized experience..." },
    { main: "Ready to support you", sub: "Connecting to secure session..." }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(timer);
        setIsLoaded(true);
        return prev;
      });
    }, 1500);

    return () => clearInterval(timer);
  }, [steps.length]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-[#f8faff] via-[#eef4ff] to-[#f8faff] overflow-hidden">
      {/* Background soft glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-lg px-6 flex flex-col items-center text-center">
        {/* Logo Section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative mb-8"
        >
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Icons.FiMentalHealth className="text-white text-5xl" aria-hidden="true" />
            <motion.div
              animate={{ opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute top-4 right-4"
            >
              <Icons.HiOutlineSparkles className="text-white text-xl opacity-80" aria-hidden="true" />
            </motion.div>
          </div>
        </motion.div>

        {/* Text Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="space-y-4 mb-12"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
            AI Mental Health Support System
          </h1>
          <p className="text-slate-500 md:text-lg max-w-sm mx-auto leading-relaxed">
            Understand your emotions. Improve your mental well-being.
          </p>
        </motion.div>

        {/* Loading Section */}
        <div className="min-h-[140px] flex flex-col items-center justify-center w-full">
          {!isLoaded ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center"
            >
              <div className="relative w-14 h-14 mb-6">
                <div className="absolute inset-0 rounded-full bg-blue-500/10 border-4 border-blue-100" aria-hidden="true" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500"
                  aria-hidden="true"
                />
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={loadingStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-2"
                >
                  <p className="text-sm font-semibold text-slate-700">{steps[loadingStep].main}</p>
                  <p className="text-xs text-slate-400">{steps[loadingStep].sub}</p>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-[200px]"
            >
              <Button
                onClick={onFinish}
                size="lg"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-400 hover:from-blue-700 hover:to-blue-500 text-white shadow-xl shadow-blue-500/25 border-none h-12 text-base font-semibold"
              >
                Get Started
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
