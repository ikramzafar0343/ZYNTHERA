import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { ROUTES } from '@constants';

const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const commands = [
    { id: 'dashboard', label: 'Go to Dashboard', icon: Icons.FiLayout, path: ROUTES.DASHBOARD, shortcut: 'G D' },
    { id: 'chatbot', label: 'Open AI Chatbot', icon: Icons.FiMessageCircle, path: ROUTES.CHATBOT, shortcut: 'G C' },
    { id: 'mood', label: 'Track Mood', icon: Icons.FiSmile, path: ROUTES.MOOD_TRACKER, shortcut: 'G M' },
    { id: 'emotion', label: 'Emotion Analysis', icon: Icons.FiBarChart2, path: ROUTES.EMOTION_ANALYSIS, shortcut: 'G E' },
    { id: 'reports', label: 'View Reports', icon: Icons.FiFileText, path: ROUTES.REPORTS, shortcut: 'G R' },
    { id: 'recommendations', label: 'Recommendations', icon: Icons.HiOutlineLightBulb, path: ROUTES.RECOMMENDATIONS, shortcut: 'G P' },
    { id: 'notifications', label: 'Notifications', icon: Icons.FiBell, path: ROUTES.NOTIFICATIONS, shortcut: 'G N' },
    { id: 'settings', label: 'Settings', icon: Icons.FiSettings, path: ROUTES.SETTINGS, shortcut: 'G O' },
  ];

  const filteredCommands = commands.filter(cmd => 
    cmd.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setQuery('');
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleClose]);

  const handleCommand = (path) => {
    navigate(path);
    handleClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-start justify-center pt-[15vh] px-4 sm:px-0">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            aria-hidden="true"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100"
          >
            <div className="flex items-center px-6 py-6 border-b border-slate-50">
              <Icons.FiSearch className="text-slate-400 mr-4" size={24} aria-hidden="true" />
              <input
                autoFocus
                type="text"
                placeholder="Type a command or search..."
                className="flex-1 bg-transparent border-none outline-none text-lg font-medium text-slate-800 placeholder:text-slate-300"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="flex items-center gap-1 px-2 py-1 bg-slate-100 rounded-lg text-[10px] font-black text-slate-400">
                <Icons.FiCommand size={10} aria-hidden="true" />
                <span>K</span>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4 custom-scrollbar">
              {filteredCommands.length > 0 ? (
                <div className="space-y-1">
                  {filteredCommands.map((cmd) => (
                    <button
                      key={cmd.id}
                      onClick={() => handleCommand(cmd.path)}
                      className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-all group text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-lg group-hover:shadow-blue-600/10 transition-all">
                        <cmd.icon size={20} aria-hidden="true" />
                      </div>
                      <span className="flex-1 font-bold text-[13px] tracking-tight">{cmd.label}</span>
                      <span className="text-[10px] font-black text-slate-300 group-hover:text-blue-300 uppercase tracking-widest">{cmd.shortcut}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-slate-400 font-medium">No commands found for "{query}"</p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-400">
                    <Icons.FiArrowUp className="w-2 h-2" aria-hidden="true" />
                    <Icons.FiArrowDown className="w-2 h-2" aria-hidden="true" />
                  </kbd>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Navigate</span>
                </div>
                <div className="flex items-center gap-2">
                  <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-400">Enter</kbd>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-400">ESC</kbd>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Close</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
