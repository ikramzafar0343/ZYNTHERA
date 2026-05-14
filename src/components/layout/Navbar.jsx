import { Link } from 'react-router-dom';
import { ROUTES } from '@constants';
import { useAuth } from '@context/AuthContext';
import Button from '@components/ui/Button';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/80 backdrop-blur-xl transition-all duration-300">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <Link to={ROUTES.HOME} className="group flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20 transition-transform group-hover:scale-105">
              <span className="font-display font-black text-xl">Z</span>
            </div>
            <span className="font-display font-black text-xl tracking-tighter text-slate-900">ZYNTHERA</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            <Link to={ROUTES.HOME} className="text-[11px] font-bold text-slate-400 uppercase tracking-widest hover:text-blue-600 transition-colors">Home</Link>
            <Link to={ROUTES.DASHBOARD} className="text-[11px] font-bold text-slate-400 uppercase tracking-widest hover:text-blue-600 transition-colors">Dashboard</Link>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end mr-2">
                <span className="text-[13px] font-bold text-slate-900">{user.name}</span>
                <span className="text-[9px] font-bold text-blue-600 uppercase tracking-widest">Premium User</span>
              </div>
              <Button 
                variant="danger" 
                size="sm"
                onClick={logout}
              >
                Logout
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to={ROUTES.LOGIN}>
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button size="sm">Get Started</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
