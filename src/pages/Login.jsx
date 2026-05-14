import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { useAuth } from '@context/AuthContext';
import { ROUTES } from '@constants';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { Card, CardContent } from '@components/ui/Card';
import { useToast } from '@context/ToastContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm();

  const requestedPath = location.state?.from?.pathname;
  const fallbackPath = ROUTES.DASHBOARD;
  const safeRequestedPath =
    requestedPath && requestedPath !== ROUTES.HOME && requestedPath !== ROUTES.LOGIN
      ? requestedPath
      : fallbackPath;

  const handleSeedAdmin = () => {
    setValue('email', 'admin@zynthera.ai');
    setValue('password', 'Admin@123');
    addToast('Admin credentials seeded', 'info');
  };

  const onSubmit = async (data) => {
    try {
      const userData = await login(data);
      addToast(`Welcome back, ${userData.name}`, 'success');

      const isAdmin = userData.role === 'SUPER_ADMIN' || userData.role === 'ADMIN';
      const wantsAdminRoute = safeRequestedPath.startsWith('/admin');

      const destination = isAdmin
        ? (wantsAdminRoute ? safeRequestedPath : ROUTES.ADMIN_DASHBOARD)
        : (wantsAdminRoute ? ROUTES.DASHBOARD : safeRequestedPath);

      navigate(destination, { replace: true });
    } catch (error) {
      addToast(error.message || 'Login failed', 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f8faff] via-[#eef4ff] to-[#f8faff] p-4">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" aria-hidden="true" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-[480px] relative z-10"
      >
        <Card className="border-none shadow-2xl shadow-blue-500/10 bg-white/90 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
          <CardContent className="p-8 md:p-12">
            {/* Header Section */}
            <div className="flex flex-col items-center text-center space-y-4 mb-10">
              <div className="relative w-20 h-20 mb-2">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className="absolute -top-4 -left-4"
                >
                  <Icons.FiHeart className="text-blue-200 text-4xl opacity-60" aria-hidden="true" />
                </motion.div>
                <div className="w-full h-full rounded-3xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <Icons.FiMentalHealth className="text-white text-4xl" aria-hidden="true" />
                </div>
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -bottom-2 -right-2"
                >
                  <Icons.HiOutlineSparkles className="text-blue-400 text-2xl" aria-hidden="true" />
                </motion.div>
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                  Welcome to Zynthera
                </h1>
                <p className="text-slate-500 font-medium">
                  Continue your mental wellness journey with AI support
                </p>
              </div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                icon={Icons.FiMail}
                error={errors.email?.message}
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /\S+@\S+\.\S+/,
                    message: 'Invalid email address'
                  }
                })}
              />

              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                icon={Icons.FiLock}
                error={errors.password?.message}
                rightElement={
                  showPassword ? (
                    <Icons.FiEyeOff size={20} className="cursor-pointer" onClick={() => setShowPassword(false)} aria-label="Hide password" />
                  ) : (
                    <Icons.FiEye size={20} className="cursor-pointer" onClick={() => setShowPassword(true)} aria-label="Show password" />
                  )
                }
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />

              <div className="flex items-center justify-between px-1">
                <label className="flex items-center space-x-2 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20 cursor-pointer transition-all"
                  />
                  <span className="text-sm font-semibold text-slate-600 group-hover:text-slate-800 transition-colors">Remember Me</span>
                </label>
                <Link to={ROUTES.FORGOT_PASSWORD} className="text-sm font-bold text-blue-600 hover:text-blue-700 hover:underline underline-offset-4 transition-all">
                  Forgot Password?
                </Link>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-blue-400 hover:from-blue-700 hover:to-blue-500 shadow-xl shadow-blue-500/25 border-none h-14 text-base font-extrabold mt-6"
              >
                {isSubmitting ? 'Logging in...' : 'Login'}
              </Button>

              {/* Admin Seed Button */}
              <button
                type="button"
                onClick={handleSeedAdmin}
                className="w-full text-xs font-bold text-slate-400 hover:text-blue-500 transition-colors uppercase tracking-widest mt-2"
              >
                Seed Admin Access
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-10 text-center">
              <p className="text-sm font-medium text-slate-500">
                Don't have an account?{' '}
                <Link to={ROUTES.REGISTER} className="text-blue-600 font-extrabold hover:underline underline-offset-4 transition-all ml-1">
                  Register
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Login;
