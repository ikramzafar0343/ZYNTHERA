import { useState } from 'react';
import { motion } from 'framer-motion';
import * as Icons from '@components/ui/Icon';
import { Card, CardHeader, CardTitle, CardContent } from '@components/ui/Card';
import Button from '@components/ui/Button';
import { useAuth } from '@context/AuthContext';
import { cn } from '@utils/cn';
import { useUpdateProfile, useUpdatePassword } from '@hooks/useUsers';
import { useToast } from '@context/ToastContext';
import { useForm } from 'react-hook-form';

const Settings = () => {
  const { user, logout, updateUser } = useAuth();
  const { addToast } = useToast();
  const updateProfileMutation = useUpdateProfile();
  const updatePasswordMutation = useUpdatePassword();
  
  const [activeTab, setActiveTab] = useState('profile');

  const { register: registerProfile, handleSubmit: handleSubmitProfile } = useForm({
    defaultValues: {
      name: user?.name,
      email: user?.email,
    }
  });

  const { register: registerPassword, handleSubmit: handleSubmitPassword, reset: resetPassword } = useForm();

  const onUpdateProfile = async (data) => {
    try {
      const updatedUser = await updateProfileMutation.mutateAsync(data);
      updateUser(updatedUser);
      addToast('Profile updated successfully', 'success');
    } catch (error) {
      addToast(error.message, 'error');
    }
  };

  const onUpdatePassword = async (data) => {
    try {
      await updatePasswordMutation.mutateAsync(data);
      addToast('Password updated successfully', 'success');
      resetPassword();
    } catch (error) {
      addToast(error.message, 'error');
    }
  };

  return (
    <div className="p-6 lg:p-10 space-y-8 bg-slate-50/30 min-h-screen pb-20">
      <header className="space-y-1">
        <h1 className="text-3xl font-display font-[900] text-slate-900 tracking-tight">Settings</h1>
        <p className="text-sm font-medium text-slate-500">Manage your account preferences and application experience</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-8 h-fit">
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="relative group cursor-pointer">
                 <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-10 group-hover:opacity-25 transition-opacity duration-500" aria-hidden="true" />
                 <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center text-3xl font-display font-black text-white shadow-xl shadow-blue-600/20 border-4 border-white transition-transform hover:scale-105 duration-500 overflow-hidden">
                   {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user?.name?.[0]}
                 </div>
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-display font-[900] text-slate-900 tracking-tight">{user?.name}</h2>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{user?.email}</p>
              </div>
            </div>
            
            <nav className="mt-8 space-y-2">
              <button 
                onClick={() => setActiveTab('profile')}
                className={cn(
                  "w-full flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold transition-all",
                  activeTab === 'profile' ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-500 hover:bg-slate-50"
                )}
              >
                <Icons.FiUser size={18} /> Profile Information
              </button>
              <button 
                onClick={() => setActiveTab('security')}
                className={cn(
                  "w-full flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold transition-all",
                  activeTab === 'security' ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-500 hover:bg-slate-50"
                )}
              >
                <Icons.FiLock size={18} /> Security & Password
              </button>
              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-6 py-4 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all mt-4"
              >
                <Icons.FiLogOut size={18} /> Sign Out
              </button>
            </nav>
          </Card>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-8">
          {activeTab === 'profile' && (
            <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/30 bg-white p-10">
              <CardHeader className="px-0 pt-0 mb-8">
                <CardTitle className="text-xl font-display font-black text-slate-900">Profile Information</CardTitle>
                <p className="text-sm text-slate-500 font-medium">Update your account details and how others see you</p>
              </CardHeader>
              <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                    <input 
                      {...registerProfile('name')}
                      className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                    <input 
                      {...registerProfile('email')}
                      className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={updateProfileMutation.isPending} className="bg-blue-600 shadow-lg shadow-blue-600/20 px-8">
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card className="rounded-[2.5rem] border-none shadow-xl shadow-slate-200/30 bg-white p-10">
              <CardHeader className="px-0 pt-0 mb-8">
                <CardTitle className="text-xl font-display font-black text-slate-900">Security & Password</CardTitle>
                <p className="text-sm text-slate-500 font-medium">Change your password and manage your security settings</p>
              </CardHeader>
              <form onSubmit={handleSubmitPassword(onUpdatePassword)} className="space-y-6">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Current Password</label>
                    <input 
                      type="password"
                      {...registerPassword('currentPassword')}
                      className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">New Password</label>
                      <input 
                        type="password"
                        {...registerPassword('newPassword')}
                        className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Confirm New Password</label>
                      <input 
                        type="password"
                        {...registerPassword('confirmPassword')}
                        className="w-full bg-slate-50 border-none rounded-2xl px-6 py-4 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={updatePasswordMutation.isPending} className="bg-blue-600 shadow-lg shadow-blue-600/20 px-8">
                    Update Password
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
