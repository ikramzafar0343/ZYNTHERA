import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  FiSearch, 
  FiFilter, 
  FiDownload, 
  FiMoreHorizontal, 
  FiChevronLeft,
  FiChevronRight,
  FiUserPlus,
  FiTrash2,
  FiEdit2
} from 'react-icons/fi';
import * as Icons from '@components/ui/Icon';
import { Card } from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { cn } from '@utils/cn';
import { useUsers, useUpdateUser, useDeleteUser } from '@hooks/useUsers';
import { useToast } from '@context/ToastContext';
import Skeleton from '@components/ui/Skeleton';

const AdminUsers = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All');
  const [editingUser, setEditUser] = useState(null);
  const { addToast } = useToast();

  const { data, isLoading, isError } = useUsers({ 
    page, 
    role: role === 'All' ? undefined : role.toUpperCase(),
    search 
  });

  const updateUserMutation = useUpdateUser();
  const deleteUserMutation = useDeleteUser();

  const users = data?.data || [];
  const meta = data?.meta || { total: 0, pages: 1 };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await deleteUserMutation.mutateAsync(id);
        addToast('User deleted successfully', 'success');
      } catch (error) {
        addToast(error.message || 'Failed to delete user', 'error');
      }
    }
  };

  const handleToggleVerification = async (user) => {
    try {
      await updateUserMutation.mutateAsync({ 
        id: user._id, 
        data: { isVerified: !user.isVerified } 
      });
      if (editingUser?._id === user._id) {
        setEditUser({ ...editingUser, isVerified: !user.isVerified });
      }
      addToast(`User ${user.isVerified ? 'deactivated' : 'activated'} successfully`, 'success');
    } catch (error) {
      addToast(error.message || 'Update failed', 'error');
    }
  };

  const handleRoleChange = async (id, newRole) => {
    try {
      await updateUserMutation.mutateAsync({ id, data: { role: newRole } });
      if (editingUser?._id === id) {
        setEditUser({ ...editingUser, role: newRole });
      }
      addToast('User role updated', 'success');
    } catch (error) {
      addToast(error.message || 'Update failed', 'error');
    }
  };

  return (
    <div className="space-y-10">
      <Helmet>
        <title>User Management | ZYNTHERA</title>
      </Helmet>

      {/* Edit User Modal (Simple) */}
      {editingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <Card className="w-full max-w-md p-8 rounded-[2rem] shadow-2xl bg-white border-none animate-in fade-in zoom-in duration-300">
            <h2 className="text-xl font-display font-black text-slate-900 mb-6">Edit User Access</h2>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assign System Role</label>
                <div className="grid grid-cols-2 gap-2">
                  {['USER', 'ADMIN'].map((r) => (
                    <button
                      key={r}
                      onClick={() => handleRoleChange(editingUser._id, r)}
                      disabled={editingUser.role === 'SUPER_ADMIN'}
                      className={cn(
                        "py-2 rounded-xl text-[10px] font-black transition-all border",
                        editingUser.role === r 
                          ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20" 
                          : "bg-slate-50 text-slate-500 border-slate-100 hover:bg-white",
                        editingUser.role === 'SUPER_ADMIN' && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-50 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-600">Verification Status</span>
                <button
                  onClick={() => handleToggleVerification(editingUser)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all",
                    editingUser.isVerified 
                      ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100" 
                      : "bg-amber-50 text-amber-600 hover:bg-amber-100"
                  )}
                >
                  {editingUser.isVerified ? 'Verified' : 'Pending'}
                </button>
              </div>
            </div>
            <div className="mt-10">
              <Button 
                variant="primary" 
                fullWidth 
                className="rounded-xl h-12 bg-slate-900"
                onClick={() => setEditUser(null)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Enterprise Access Control</span>
          </div>
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">User Management</h1>
          <p className="text-sm font-medium text-slate-500">Oversee account permissions and platform access</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="bg-white border-slate-100 text-slate-600 shadow-sm gap-2">
            <FiDownload size={18} aria-hidden="true" />
            Export CSV
          </Button>
          <Button variant="primary" size="sm" className="bg-blue-600 shadow-xl shadow-blue-600/20 gap-2">
            <FiUserPlus size={18} aria-hidden="true" />
            Invite New User
          </Button>
        </div>
      </div>

      {/* Filters & Search */}
      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-slate-400 group focus-within:border-blue-500/50 transition-all">
            <FiSearch size={20} aria-hidden="true" />
            <input 
              type="text" 
              placeholder="Search by name, email, or role..." 
              className="bg-transparent border-none outline-none text-sm font-medium w-full placeholder:text-slate-400 text-slate-800"
              aria-label="Search users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="px-5 py-3 rounded-2xl bg-white border border-slate-100 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-2" aria-label="Filter users">
              <FiFilter size={18} aria-hidden="true" />
              Filter
            </button>
            <div className="h-10 w-px bg-slate-100 mx-1" />
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-2xl border border-slate-100">
              {['All', 'Users', 'Admins'].map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setRole(tab)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    role === tab ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Users Table */}
      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">User Profile</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">System Role</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Joined Date</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Risk Level</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan="6" className="px-8 py-4"><Skeleton className="h-12 w-full" /></td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-8 py-10 text-center text-slate-500 font-medium">No users found</td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="group hover:bg-blue-50/30 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 font-black text-xs group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                          {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : user.name[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-slate-900 truncate">{user.name}</p>
                          <p className="text-[11px] font-medium text-slate-400 truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <Badge variant="glass" className={cn(
                        "text-[9px] font-black tracking-widest h-6 bg-slate-50 border-slate-100",
                        user.role === 'SUPER_ADMIN' ? "text-rose-600 bg-rose-50 border-rose-100" :
                        user.role === 'ADMIN' ? "text-indigo-600" : 
                        "text-slate-500"
                      )}>
                        {user.role.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          user.isVerified ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" : "bg-slate-400"
                        )} aria-hidden="true" />
                        <span className="text-[12px] font-bold text-slate-600">{user.isVerified ? 'Active' : 'Pending'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-[12px] font-medium text-slate-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-5">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-tighter",
                        user.risk === 'High' ? "text-red-500" :
                        user.risk === 'Medium' ? "text-amber-500" :
                        user.risk === 'Low' ? "text-emerald-500" : "text-slate-400"
                      )}>
                        {user.risk || 'None'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setEditUser(user)}
                          disabled={user.role === 'SUPER_ADMIN'}
                          className={cn(
                            "p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all",
                            user.role === 'SUPER_ADMIN' && "opacity-50 cursor-not-allowed pointer-events-none"
                          )}
                          aria-label="Edit user"
                        >
                          <FiEdit2 size={18} aria-hidden="true" />
                        </button>
                        <button 
                          onClick={() => handleDelete(user._id)}
                          disabled={user.role === 'SUPER_ADMIN'}
                          className={cn(
                            "p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all",
                            user.role === 'SUPER_ADMIN' && "opacity-50 cursor-not-allowed pointer-events-none"
                          )}
                          aria-label="Delete user"
                        >
                          <FiTrash2 size={18} aria-hidden="true" />
                        </button>
                        <button 
                          onClick={() => handleToggleVerification(user)}
                          disabled={user.role === 'SUPER_ADMIN'}
                          className={cn(
                            "p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all",
                            user.role === 'SUPER_ADMIN' && "opacity-50 cursor-not-allowed pointer-events-none"
                          )}
                          aria-label="Toggle verification"
                        >
                          <FiMoreHorizontal size={18} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Showing {users.length} of {meta.total} users
          </p>
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className={cn("p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all shadow-sm", page === 1 && "opacity-50 cursor-not-allowed")}
              aria-label="Previous page"
            >
              <FiChevronLeft size={20} aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: meta.pages }).map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={cn(
                    "w-8 h-8 rounded-lg text-[11px] font-black transition-all",
                    page === i + 1 ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:bg-white hover:text-slate-600"
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button 
              disabled={page === meta.pages}
              onClick={() => setPage(p => p + 1)}
              className={cn("p-2 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all shadow-sm", page === meta.pages && "opacity-50 cursor-not-allowed")}
              aria-label="Next page"
            >
              <FiChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminUsers;
