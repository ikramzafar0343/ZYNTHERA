import * as Icons from '@components/ui/Icon';
import { Link } from 'react-router-dom';
import { useAuth } from '@context/AuthContext';
import { ROUTES } from '@constants';
import Badge from '@components/ui/Badge';

const DashboardHeader = () => {
  const { user } = useAuth();

  return (
    <header className="h-24 px-10 flex items-center justify-between bg-white/50 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-30">
      <div className="flex flex-col">
        <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight leading-none">
          Hi, {user?.name || 'Ikram'}
        </h1>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
          Your wellness summary is ready
        </p>
      </div>

      <div className="flex-1 flex justify-end items-center gap-8">
        {/* Search Bar - Flexible width */}
        <div className="relative hidden xl:block flex-1 max-w-[500px] group mx-8">
          <Icons.FiSearch className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-all duration-300" size={20} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search analytics, insights..."
            className="w-full h-14 bg-white/70 border border-slate-100 rounded-2xl pl-16 pr-8 text-[13px] font-medium text-slate-700 focus:ring-8 focus:ring-blue-500/5 focus:bg-white focus:border-blue-500/30 transition-all duration-500 shadow-sm"
          />
        </div>

        <div className="flex items-center gap-4">
          <Link to={ROUTES.NOTIFICATIONS}>
            <button className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-100 hover:bg-blue-50/50 transition-all relative group" aria-label="Notifications">
              <Icons.FiBell size={20} aria-hidden="true" />
              <span className="absolute top-3 right-3 w-2 h-2 bg-blue-600 rounded-full border-2 border-white group-hover:scale-125 transition-transform" aria-hidden="true"></span>
            </button>
          </Link>

          <Link to={ROUTES.SETTINGS}>
            <button className="w-12 h-12 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-100 hover:bg-blue-50/50 transition-all" aria-label="Settings">
              <Icons.FiSettings size={20} aria-hidden="true" />
            </button>
          </Link>

          <div className="h-10 w-px bg-slate-100 mx-2" aria-hidden="true"></div>

          <Link to={ROUTES.PROFILE}>
            <div className="flex items-center gap-4 pl-2 group cursor-pointer">
              <div className="text-right hidden sm:block">
                <p className="text-[13px] font-black text-slate-900 leading-none group-hover:text-blue-600 transition-colors">{user?.name || 'Ikram'}</p>
                <Badge variant="info" className="mt-1.5 h-4 px-2 text-[8px]">Pro Member</Badge>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-display font-black shadow-lg shadow-blue-600/20 group-hover:scale-105 transition-transform duration-500">
                {user?.name ? user.name.split(' ').map(n => n[0]).join('') : 'IK'}
              </div>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
