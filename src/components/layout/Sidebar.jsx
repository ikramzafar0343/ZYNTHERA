import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { ROUTES } from '@constants';
import { useAuth } from '@context/AuthContext';
import { useUnreadCount } from '@hooks/useNotifications';
import { cn } from '@utils/cn';

const Sidebar = () => {
  const location = useLocation();
  const { logout } = useAuth();
  const { data: unreadCount } = useUnreadCount();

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
    <aside className="hidden lg:flex w-72 h-screen flex-col bg-white border-r border-slate-100/80 shadow-[1px_0_0_0_rgba(15,23,42,0.05)] relative z-20">
      {/* Brand Logo - Premium Treatment */}
      <div className="p-8 pb-10">
        <Link to={ROUTES.HOME} className="flex items-center gap-3.5 group">
          <div className="w-11 h-11 rounded-[1.25rem] bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center text-white shadow-xl shadow-blue-600/20 group-hover:rotate-6 transition-all duration-500">
            <Icons.HiOutlineSparkles size={24} aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-black text-xl tracking-tighter text-slate-900 leading-none">ZYNTHERA</span>
            <span className="text-[9px] font-bold text-blue-600 uppercase tracking-[0.2em] mt-1.5 opacity-80">MindCare AI</span>
          </div>
        </Link>
      </div>

      {/* Navigation - High Density Premium List */}
      <nav className="flex-1 px-6 space-y-1.5 overflow-y-auto no-scrollbar pb-10">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.label} 
              to={item.path}
              className="block group"
            >
              <motion.div 
                whileHover={{ x: 4 }}
                className={cn(
                  "relative flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300",
                  isActive 
                    ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-blue-600 rounded-2xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <item.icon size={22} className={cn(
                  "transition-transform duration-500",
                  isActive ? "scale-110" : "group-hover:scale-110"
                )} aria-hidden="true" />
                <span className="text-[13px] font-bold tracking-tight">{item.label}</span>
                
                {item.label === 'Notifications' && unreadCount > 0 && !isActive && (
                  <span className="ml-auto w-5 h-5 bg-blue-600 text-white text-[9px] font-black flex items-center justify-center rounded-lg shadow-lg shadow-blue-600/20">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions - Premium Treatment */}
      <div className="p-6 mt-auto border-t border-slate-50 space-y-4 bg-slate-50/30">
        <button 
          onClick={logout}
          className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all duration-300 group"
        >
          <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center shadow-sm group-hover:border-red-100 group-hover:text-red-600 transition-all">
            <Icons.FiLogOut size={20} aria-hidden="true" />
          </div>
          <span className="text-[13px] font-bold tracking-tight">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
