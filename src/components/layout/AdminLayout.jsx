import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import AdminSidebar from './AdminSidebar';
import { useAuth } from '@context/AuthContext';
import Badge from '@components/ui/Badge';
import CommandPalette from './CommandPalette';

const AdminLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      <CommandPalette />
      
      {/* Enterprise Admin Sidebar */}
      <AdminSidebar 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed} 
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />
      
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        {/* Admin Header */}
        <header className="h-20 px-8 flex items-center justify-between bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden text-slate-500 hover:text-blue-600 transition-colors"
              aria-label="Open menu"
            >
              <Icons.FiMenu size={24} aria-hidden="true" />
            </button>
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-slate-400 group focus-within:border-blue-500/50 transition-all w-80">
              <Icons.FiSearch size={18} aria-hidden="true" />
              <input 
                type="text" 
                placeholder="Search admin systems..." 
                className="bg-transparent border-none outline-none text-[12px] font-medium w-full placeholder:text-slate-400 text-slate-800"
              />
              <div className="flex items-center gap-1 px-1.5 py-0.5 bg-white border border-slate-100 rounded-md text-[8px] font-black text-slate-400">
                <Icons.FiCommand size={8} aria-hidden="true" />
                <span>K</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
              <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">System Operational</span>
            </div>

            <button className="relative p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" aria-label="Notifications">
              <Icons.FiBell size={22} aria-hidden="true" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-blue-600 rounded-full border-2 border-white" aria-hidden="true"></span>
            </button>

            <div className="h-8 w-px bg-slate-100 mx-2" aria-hidden="true" />

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-[12px] font-black text-slate-900 leading-none">{user?.name || 'Admin'}</p>
                <Badge variant="info" className="mt-1 h-3.5 px-1.5 text-[7px] bg-blue-50 text-blue-600 border-blue-100">SUPER ADMIN</Badge>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-lg shadow-blue-600/20">
                {user?.name?.[0] || 'A'}
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="p-8 pb-20 max-w-[1600px] mx-auto w-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
