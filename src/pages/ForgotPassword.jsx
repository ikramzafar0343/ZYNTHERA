import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { ROUTES } from '@constants';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { Card, CardContent } from '@components/ui/Card';
import { useToast } from '@context/ToastContext';
import { Link } from 'react-router-dom';
import api from '@api/axios';

const ForgotPassword = () => {
  const { addToast } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/forgotpassword', data);
      addToast('Reset link sent to your email', 'success');
    } catch (error) {
      addToast(error.message || 'Failed to send reset link', 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f8faff] via-[#eef4ff] to-[#f8faff] p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-[480px]"
      >
        <Card className="border-none shadow-2xl bg-white/90 backdrop-blur-xl rounded-[2.5rem]">
          <CardContent className="p-8 md:p-12">
            <div className="text-center mb-10">
              <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Forgot Password</h1>
              <p className="text-slate-500 font-medium">Enter your email and we'll send you a reset link</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@example.com"
                icon={Icons.FiMail}
                error={errors.email?.message}
                {...register('email', { required: 'Email is required' })}
              />

              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-blue-600 h-14 font-extrabold"
              >
                {isSubmitting ? 'Sending...' : 'Send Reset Link'}
              </Button>

              <div className="text-center">
                <Link to={ROUTES.LOGIN} className="text-sm font-bold text-blue-600 hover:underline">
                  Back to Login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
