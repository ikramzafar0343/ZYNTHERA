import { Outlet, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';
import CommandPalette from './CommandPalette';
import DashboardHeader from './DashboardHeader';
import { ROUTES } from '@constants';
import { cn } from '@utils/cn';

const DashboardLayout = () => {
  const location = useLocation();
  
  const hideHeader = [
    ROUTES.CHATBOT,
    ROUTES.MOOD_TRACKER,
    ROUTES.EMOTION_ANALYSIS,
    ROUTES.REPORTS,
    ROUTES.RECOMMENDATIONS,
    ROUTES.NOTIFICATIONS,
    ROUTES.SETTINGS
  ].includes(location.pathname);

  const isChatbot = location.pathname === ROUTES.CHATBOT;

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-slate-50 overflow-hidden font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Command Palette - Global Shortcut System */}
      <CommandPalette />

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Sidebar - Desktop Only */}
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Global Dashboard Header - Desktop only or non-feature pages */}
        {!hideHeader && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="hidden lg:block"
          >
            <DashboardHeader />
          </motion.div>
        )}
        
        {/* Main Content Area - Specialized Scroll Orchestration */}
        <main className={cn(
          "flex-1 min-h-0 relative z-0",
          isChatbot ? "overflow-hidden" : "overflow-y-auto custom-scrollbar pb-safe"
        )}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Mobile Safe Area Bottom Spacer */}
        <div className="lg:hidden h-16 bg-white border-t border-slate-50 flex items-center justify-around px-6 py-2 pb-safe">
            <Link to={ROUTES.DASHBOARD} className={cn("p-2 rounded-xl transition-all", location.pathname === ROUTES.DASHBOARD ? "text-blue-600 bg-blue-50" : "text-slate-400")}>
               <Icons.FiLayout size={20} aria-hidden="true" />
            </Link>
            <Link to={ROUTES.CHATBOT} className={cn("p-2 rounded-xl transition-all", location.pathname === ROUTES.CHATBOT ? "text-blue-600 bg-blue-50" : "text-slate-400")}>
               <Icons.FiMessageCircle size={20} aria-hidden="true" />
            </Link>
            <Link to={ROUTES.MOOD_TRACKER} className={cn("p-2 rounded-xl transition-all", location.pathname === ROUTES.MOOD_TRACKER ? "text-blue-600 bg-blue-50" : "text-slate-400")}>
               <Icons.FiSmile size={20} aria-hidden="true" />
            </Link>
            <Link to={ROUTES.REPORTS} className={cn("p-2 rounded-xl transition-all", location.pathname === ROUTES.REPORTS ? "text-blue-600 bg-blue-50" : "text-slate-400")}>
               <Icons.FiBarChart2 size={20} aria-hidden="true" />
            </Link>
         </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
