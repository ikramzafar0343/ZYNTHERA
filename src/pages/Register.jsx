import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiUser, 
  FiMail, 
  FiLock, 
  FiEye, 
  FiEyeOff, 
  FiCalendar, 
  FiUser as FiGender,
  FiCheck,
  FiChevronDown
} from 'react-icons/fi';
import { useAuth } from '@context/AuthContext';
import { useToast } from '@context/ToastContext';
import { ROUTES } from '@constants';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { Card, CardContent } from '@components/ui/Card';

const Register = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  const password = watch('password', '');
  const email = watch('email', '');
  const confirmPassword = watch('confirmPassword', '');

  // Simple password strength logic
  useEffect(() => {
    let strength = 0;
    if (password.length >= 6) strength += 33;
    if (/[A-Z]/.test(password)) strength += 33;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) strength += 34;
    setPasswordStrength(strength);
  }, [password]);

  const onSubmit = async (data) => {
    try {
      await registerUser({
        name: data.fullName,
        email: data.email,
        password: data.password,
      });
      addToast('Account created successfully! Please login to continue.', 'success');
      navigate(ROUTES.LOGIN);
    } catch (error) {
      addToast(error.message || 'Registration failed', 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f8faff] via-[#eef4ff] to-[#f8faff] p-4 py-12">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-[520px] relative z-10"
      >
        <Card className="border-none shadow-2xl shadow-blue-500/10 bg-white/90 backdrop-blur-xl rounded-[2.5rem] overflow-hidden">
          <CardContent className="p-8 md:p-12">
            {/* Header */}
            <div className="text-center space-y-3 mb-10">
              <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Create Your Account</h1>
              <p className="text-slate-500 font-medium max-w-[300px] mx-auto leading-relaxed text-sm">
                Join your AI mental wellness journey and start improving your emotional well-being
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Full Name"
                placeholder="John Doe"
                icon={FiUser}
                {...register('fullName', { required: 'Full name is required' })}
                error={errors.fullName?.message}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                icon={FiMail}
                rightElement={email && !errors.email && <FiCheck className="text-green-500" size={18} aria-hidden="true" />}
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                error={errors.email?.message}
              />

              <div className="space-y-3">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  icon={FiLock}
                  rightElement={
                    showPassword ? (
                      <FiEyeOff size={18} onClick={() => setShowPassword(false)} aria-label="Hide password" />
                    ) : (
                      <FiEye size={18} onClick={() => setShowPassword(true)} aria-label="Show password" />
                    )
                  }
                  {...register('password', { 
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' }
                  })}
                  error={errors.password?.message}
                />
                
                {/* Password Strength Meter */}
                <div className="px-1 space-y-2">
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      className={cn(
                        "h-full transition-all duration-500",
                        passwordStrength <= 33 ? "bg-red-400" : passwordStrength <= 66 ? "bg-yellow-400" : "bg-green-500"
                      )}
                      initial={{ width: 0 }}
                      animate={{ width: `${passwordStrength}%` }}
                    />
                  </div>
                  <AnimatePresence>
                    {passwordStrength > 0 && (
                      <motion.p 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className={cn(
                          "text-[10px] font-bold uppercase tracking-wider",
                          passwordStrength <= 33 ? "text-red-400" : passwordStrength <= 66 ? "text-yellow-500" : "text-green-500"
                        )}
                      >
                        {passwordStrength <= 33 ? "Weak password" : passwordStrength <= 66 ? "Could be stronger" : "Great password!"}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter password"
                icon={FiLock}
                rightElement={confirmPassword && password === confirmPassword && !errors.confirmPassword && <FiCheck className="text-green-500" size={18} aria-hidden="true" />}
                {...register('confirmPassword', { 
                  required: 'Please confirm your password',
                  validate: (val) => val === password || "Passwords do not match"
                })}
                error={errors.confirmPassword?.message}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  type="number"
                  placeholder="Enter your age"
                  icon={FiCalendar}
                  {...register('age', { required: 'Age is required' })}
                  error={errors.age?.message}
                />
                
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 z-10">
                    <FiGender size={18} aria-hidden="true" />
                  </div>
                  <select 
                    {...register('gender', { required: 'Gender is required' })}
                    className="flex h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none text-slate-600"
                    aria-label="Select gender"
                  >
                    <option value="">Select your gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <FiChevronDown size={18} aria-hidden="true" />
                  </div>
                </div>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-center space-x-3 cursor-pointer group px-1 pt-2">
                <input 
                  type="checkbox" 
                  {...register('terms', { required: true })}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500/20 cursor-pointer transition-all"
                />
                <span className="text-xs font-semibold text-slate-500 group-hover:text-slate-700 transition-colors leading-snug">
                  I agree to the <button type="button" className="text-blue-600 hover:underline">Terms & Conditions</button> and <button type="button" className="text-blue-600 hover:underline">Privacy Policy</button>
                </span>
              </label>
              {errors.terms && (
                <p className="text-[11px] font-semibold text-red-500 px-1">You must accept the terms to continue.</p>
              )}

              {/* Submit Button */}
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-gradient-to-r from-blue-600 to-blue-400 hover:from-blue-700 hover:to-blue-500 shadow-xl shadow-blue-500/25 border-none h-14 text-base font-extrabold mt-6"
              >
                {isSubmitting ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            {/* Login Link */}
            <div className="mt-8 text-center">
              <p className="text-sm font-medium text-slate-500">
                Already have an account?{' '}
                <Link to={ROUTES.LOGIN} className="text-blue-600 font-extrabold hover:underline underline-offset-4 transition-all ml-1">
                  Login
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

// Internal cn helper for the strength meter since we need it for conditional classes
const cn = (...classes) => classes.filter(Boolean).join(' ');

export default Register;
