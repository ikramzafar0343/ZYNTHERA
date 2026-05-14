import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { ROUTES } from '@constants';
import { cn } from '@utils/cn';

const MobileNav = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    { icon: Icons.FiLayout, label: 'Dashboard', path: ROUTES.DASHBOARD },
    { icon: Icons.FiMessageCircle, label: 'AI Chatbot', path: ROUTES.CHATBOT },
    { icon: Icons.FiSmile, label: 'Mood Tracker', path: ROUTES.MOOD_TRACKER },
    { icon: Icons.FiBarChart2, label: 'Emotion Analysis', path: ROUTES.EMOTION_ANALYSIS },
    { icon: Icons.HiOutlineLightBulb, label: 'Recommendations', path: ROUTES.RECOMMENDATIONS },
    { icon: Icons.FiFileText, label: 'Reports', path: ROUTES.REPORTS },
    { icon: Icons.FiBell, label: 'Notifications', path: ROUTES.NOTIFICATIONS },
    { icon: Icons.FiSettings, label: 'Settings', path: ROUTES.SETTINGS },
  ];

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-6 sticky top-0 z-40">
        <Link to={ROUTES.DASHBOARD} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
            <Icons.HiOutlineSparkles size={18} aria-hidden="true" />
          </div>
          <span className="font-display font-black text-lg tracking-tight text-slate-900">ZYNTHERA</span>
        </Link>

        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 text-slate-600 hover:text-blue-600 transition-colors"
          aria-label="Open menu"
        >
          <Icons.FiMenu size={24} aria-hidden="true" />
        </button>
      </div>

      {/* Fullscreen Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950/40 backdrop-blur-md lg:hidden"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-[85%] bg-white shadow-2xl flex flex-col"
            >
              <div className="p-6 flex items-center justify-between border-b border-slate-50">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Navigation</span>
                  <span className="text-xl font-black text-slate-900">Explore App</span>
                </div>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 hover:text-red-600 transition-all"
                  aria-label="Close menu"
                >
                  <Icons.FiX size={24} aria-hidden="true" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
                {menuItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link 
                      key={item.label}
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300",
                        isActive 
                          ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20" 
                          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      <item.icon size={22} aria-hidden="true" />
                      <span className="text-sm font-bold">{item.label}</span>
                      {isActive && <motion.div layoutId="mobile-active" className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />}
                    </Link>
                  );
                })}
              </nav>

              <div className="p-6 border-t border-slate-50 bg-slate-50/50">
                <div className="p-5 rounded-2xl bg-gradient-to-tr from-blue-600 to-blue-400 text-white shadow-xl shadow-blue-600/20">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">Premium Support</p>
                  <p className="text-sm font-bold mb-3">Upgrade for deeper insights</p>
                  <button className="w-full py-2.5 rounded-xl bg-white text-blue-600 text-xs font-black uppercase tracking-wider shadow-lg">Upgrade Now</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MobileNav;
