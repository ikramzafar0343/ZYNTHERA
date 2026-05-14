import { useForm } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { ROUTES } from '@constants';
import Button from '@components/ui/Button';
import Input from '@components/ui/Input';
import { Card, CardContent } from '@components/ui/Card';
import { useToast } from '@context/ToastContext';
import api from '@api/axios';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    try {
      await api.put(`/auth/resetpassword/${token}`, data);
      addToast('Password reset successful', 'success');
      navigate(ROUTES.LOGIN);
    } catch (error) {
      addToast(error.message || 'Failed to reset password', 'error');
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
              <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Reset Password</h1>
              <p className="text-slate-500 font-medium">Create a new secure password</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <Input
                label="New Password"
                type="password"
                placeholder="••••••••"
                icon={Icons.FiLock}
                error={errors.password?.message}
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />

              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-blue-600 h-14 font-extrabold"
              >
                {isSubmitting ? 'Updating...' : 'Reset Password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
