import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { ROUTES } from '@constants';
import { useAuth } from '@context/AuthContext';
import { cn } from '@utils/cn';
import Badge from '@components/ui/Badge';

const SidebarContent = ({ isCollapsed, isMobileOpen, setIsMobileOpen, location, logout, user }) => {
  const menuItems = [
    { icon: Icons.FiLayout, label: 'Overview', path: ROUTES.ADMIN_DASHBOARD },
    { icon: Icons.FiUsers, label: 'Users', path: ROUTES.ADMIN_USERS },
    { icon: Icons.FiFileText, label: 'Content CMS', path: ROUTES.ADMIN_CONTENT },
    { icon: Icons.FiActivity, label: 'AI Monitoring', path: ROUTES.ADMIN_AI_MONITORING },
    { icon: Icons.FiAlertTriangle, label: 'Crisis Center', path: ROUTES.ADMIN_CRISIS_CENTER, badge: 'High' },
  ];

  return (
    <>
      {/* Admin Brand */}
      <div className={cn("p-8 mb-6 transition-all duration-500", isCollapsed && !isMobileOpen ? "items-center" : "")}>
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-[1.25rem] bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-blue-600/20 shrink-0">
            <Icons.HiOutlineSparkles size={24} className="animate-pulse" aria-hidden="true" />
          </div>
          {(!isCollapsed || isMobileOpen) && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col"
            >
              <span className="font-display font-black text-lg tracking-tighter text-slate-900 leading-none uppercase">ZYNTHERA</span>
              <Badge variant="info" className="mt-1.5 h-4 px-2 text-[7px] bg-blue-50 border-blue-100 text-blue-600">ADMIN PANEL</Badge>
            </motion.div>
          )}
          {isMobileOpen && (
            <button onClick={() => setIsMobileOpen(false)} className="ml-auto w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-blue-600 transition-all" aria-label="Close menu">
              <Icons.FiX size={24} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto no-scrollbar pb-10">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.label} 
              to={item.path}
              onClick={() => setIsMobileOpen(false)}
              className="block group"
            >
              <div 
                className={cn(
                  "relative flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300",
                  isActive 
                    ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20" 
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                {isActive && (
                  <motion.div 
                    layoutId="admin-sidebar-active"
                    className="absolute inset-0 bg-blue-600 rounded-2xl -z-10 shadow-lg"
                  />
                )}
                <item.icon size={20} className={cn(
                  "transition-all duration-500",
                  isActive ? "text-white scale-110" : "group-hover:text-blue-600"
                )} aria-hidden="true" />
                {(!isCollapsed || isMobileOpen) && (
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[12px] font-bold tracking-tight"
                  >
                    {item.label}
                  </motion.span>
                )}
                
                {(!isCollapsed || isMobileOpen) && item.badge && (
                  <span className="ml-auto px-2 py-0.5 bg-red-50 text-red-600 text-[8px] font-black uppercase tracking-wider rounded-lg border border-red-100">
                    {item.badge}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Admin Profile & Actions */}
      <div className="p-4 mt-auto border-t border-slate-100 bg-slate-50/30">
        <div className={cn(
          "flex items-center gap-4 p-4 rounded-2xl transition-all bg-white border border-slate-100 group hover:border-blue-100",
          isCollapsed && !isMobileOpen ? "justify-center" : ""
        )}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-100 to-slate-200 flex items-center justify-center text-slate-900 font-black text-xs shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-500">
            {user?.name?.[0] || 'A'}
          </div>
          {(!isCollapsed || isMobileOpen) && (
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[12px] font-bold text-slate-900 truncate">{user?.name || 'Admin'}</span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate">{user?.role || 'Super Admin'}</span>
            </div>
          )}
          {(!isCollapsed || isMobileOpen) && (
            <button 
              onClick={logout}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
              aria-label="Sign out"
            >
              <Icons.FiLogOut size={18} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </>
  );
};

const AdminSidebar = ({ isCollapsed, setIsCollapsed, isMobileOpen, setIsMobileOpen }) => {
  const location = useLocation();
  const { logout, user } = useAuth();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside 
        className={cn(
          "hidden lg:flex flex-col bg-white border-r border-slate-100 transition-all duration-500 relative z-50",
          isCollapsed ? "w-24" : "w-72"
        )}
      >
        <SidebarContent 
          isCollapsed={isCollapsed} 
          isMobileOpen={isMobileOpen} 
          setIsMobileOpen={setIsMobileOpen}
          location={location}
          logout={logout}
          user={user}
        />
        {/* Collapse Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-24 w-6 h-6 bg-white border border-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-blue-600 shadow-sm transition-all"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <Icons.FiChevronLeft size={12} className={cn("transition-transform", isCollapsed ? "rotate-180" : "")} aria-hidden="true" />
        </button>
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[100] lg:hidden"
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 top-0 bottom-0 w-[85%] max-w-sm bg-white flex flex-col border-r border-slate-100"
            >
              <SidebarContent 
                isCollapsed={isCollapsed} 
                isMobileOpen={isMobileOpen} 
                setIsMobileOpen={setIsMobileOpen}
                location={location}
                logout={logout}
                user={user}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AdminSidebar;
