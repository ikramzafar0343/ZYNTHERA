import { Helmet } from 'react-helmet-async';
import * as Icons from '@components/ui/Icon';
import { Card } from '@components/ui/Card';
import Badge from '@components/ui/Badge';
import Button from '@components/ui/Button';
import { cn } from '@utils/cn';
import { useAdminResources, useDeleteAdminResource, useUpsertResource } from '@hooks/useAdmin';
import { useState } from 'react';
import { useToast } from '@context/ToastContext';
import Skeleton from '@components/ui/Skeleton';

const AdminCMS = () => {
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingResource, setEditingResource] = useState(null);
  const { data: resources, isLoading } = useAdminResources({ 
    category: activeTab === 'All' ? undefined : activeTab,
    search: searchQuery 
  });
  const deleteMutation = useDeleteAdminResource();
  const upsertMutation = useUpsertResource();
  const { addToast } = useToast();

  const startCreate = () => {
    setEditingResource({
      title: '',
      category: activeTab === 'All' ? 'Meditation' : activeTab,
      type: 'Article',
      duration: '',
      status: 'Draft',
      url: '',
      image: '',
      content: '',
      imageFile: null,
    });
  };

  const startEdit = (resource) => {
    setEditingResource({
      ...resource,
      image: resource.image || resource.thumbnail || '',
      content: resource.content || resource.description || '',
      imageFile: null,
    });
  };

  const handleSave = async () => {
    if (!editingResource) return;

    try {
      const isNew = !editingResource._id;
      const title = String(editingResource.title || '').trim();
      const duration = String(editingResource.duration || '').trim();
      const category = String(editingResource.category || '').trim();
      const type = String(editingResource.type || '').trim();
      const hasImage = Boolean(String(editingResource.image || '').trim()) || editingResource.imageFile instanceof File;

      if (!title || !category || !type || !duration || (isNew && !hasImage)) {
        addToast('Please fill required fields (title, category, type, duration, image)', 'error');
        return;
      }

      const payload = {
        id: editingResource._id,
        title,
        category,
        type,
        duration,
        status: editingResource.status,
        url: editingResource.url,
        image: editingResource.image,
        content: editingResource.content,
        imageFile: editingResource.imageFile,
      };
      await upsertMutation.mutateAsync(payload);
      addToast('Resource saved successfully', 'success');
      setEditingResource(null);
    } catch (error) {
      addToast(error?.message || 'Failed to save resource', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        await deleteMutation.mutateAsync(id);
        addToast('Resource deleted successfully', 'success');
      } catch (error) {
        addToast(error?.message || 'Failed to delete resource', 'error');
      }
    }
  };

  const articles = resources || [];
  const isSaving = upsertMutation.isPending;

  return (
    <div className="space-y-10">
      <Helmet>
        <title>Content Management | ZYNTHERA</title>
      </Helmet>

      {editingResource && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
          <Card className="w-full max-w-2xl rounded-[2rem] shadow-2xl bg-white border-none animate-in fade-in zoom-in duration-300 my-8 flex flex-col max-h-[calc(100vh-2rem)] overflow-hidden">
            <div className="p-8 pb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-display font-black text-slate-900">Resource Editor</h2>
                <p className="text-xs font-medium text-slate-500 mt-1">Create or update content in your library</p>
              </div>
              <button
                onClick={() => setEditingResource(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all"
                aria-label="Close"
              >
                <Icons.FiX size={18} />
              </button>
            </div>

            <div className="px-8 pb-6 flex-1 min-h-0 overflow-y-auto">
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Title</label>
                  <input
                    value={editingResource.title || ''}
                    onChange={(e) => setEditingResource({ ...editingResource, title: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50"
                    placeholder="Resource title"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</label>
                  <select
                    value={editingResource.category || 'Meditation'}
                    onChange={(e) => setEditingResource({ ...editingResource, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50"
                  >
                    {['Meditation', 'Sleep', 'Focus', 'Anxiety', 'Work-Life', 'Self-Care', 'Therapy', 'Mindfulness', 'Wellness', 'Workplace'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</label>
                  <select
                    value={editingResource.type || 'Article'}
                    onChange={(e) => setEditingResource({ ...editingResource, type: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50"
                  >
                    {['Article', 'Video', 'Podcast', 'Course'].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</label>
                  <select
                    value={editingResource.status || 'Draft'}
                    onChange={(e) => setEditingResource({ ...editingResource, status: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50"
                  >
                    {['Draft', 'Review', 'Published'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Duration</label>
                  <input
                    value={editingResource.duration || ''}
                    onChange={(e) => setEditingResource({ ...editingResource, duration: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50"
                    placeholder="e.g. 5 min"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">URL (optional)</label>
                  <input
                    value={editingResource.url || ''}
                    onChange={(e) => setEditingResource({ ...editingResource, url: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50"
                    placeholder="https://..."
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Image URL (optional)</label>
                  <input
                    value={editingResource.image || ''}
                    onChange={(e) => setEditingResource({ ...editingResource, image: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50"
                    placeholder="https://... or /uploads/..."
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Upload Image (optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEditingResource({ ...editingResource, imageFile: e.target.files?.[0] || null })}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Content</label>
                  <textarea
                    value={editingResource.content || ''}
                    onChange={(e) => setEditingResource({ ...editingResource, content: e.target.value })}
                    className="w-full min-h-[140px] px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-medium text-slate-800 outline-none focus:border-blue-500/50 resize-none"
                    placeholder="Write the resource content..."
                  />
                </div>
              </div>
            </div>

            <div className="px-8 py-6 border-t border-slate-50 bg-white flex flex-col md:flex-row gap-3 md:justify-end">
              <Button
                variant="ghost"
                className="rounded-xl h-12 bg-white border border-slate-100 text-slate-700"
                onClick={() => setEditingResource(null)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                className="rounded-xl h-12 bg-blue-600 shadow-xl shadow-blue-600/20"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? 'Saving...' : 'Save Resource'}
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
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Digital Content Engine</span>
          </div>
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">Content CMS</h1>
          <p className="text-sm font-medium text-slate-500">Manage therapy guides, articles, and AI training resources</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button onClick={startCreate} variant="primary" size="sm" className="bg-blue-600 shadow-xl shadow-blue-600/20 gap-2">
            <Icons.FiPlus size={18} />
            Create Resource
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-slate-400 group focus-within:border-blue-500/50 transition-all">
            <Icons.FiSearch size={20} />
            <input 
              type="text" 
              placeholder="Search content library..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm font-medium w-full placeholder:text-slate-400 text-slate-800"
            />
          </div>
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-2xl border border-slate-100">
            {['All', 'Meditation', 'Sleep', 'Focus', 'Anxiety'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  activeTab === tab ? "bg-white text-blue-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Content Table */}
      <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-slate-200/40 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Resource Title</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Category</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Type</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Created</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={5} className="px-8 py-4"><Skeleton className="h-10 w-full" /></td></tr>
                ))
              ) : articles.length === 0 ? (
                <tr><td colSpan={5} className="px-8 py-10 text-center text-slate-500 font-medium">No resources found</td></tr>
              ) : (
                articles.map((article) => (
                  <tr key={article._id} className="group hover:bg-blue-50/30 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900 group-hover:scale-110 transition-transform duration-500 overflow-hidden">
                          {(article.thumbnail || article.image) ? <img src={article.thumbnail || article.image} alt="" className="w-full h-full object-cover" /> : <Icons.FiFileText size={20} />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-slate-900 truncate">{article.title}</p>
                          <p className="text-[11px] font-medium text-slate-400 truncate">{(article.description || article.content || '').substring(0, 40)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <Badge variant="glass" className="text-[9px] font-black tracking-widest h-6 text-blue-600 bg-blue-50 border-blue-100">
                        {article.category}
                      </Badge>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-[12px] font-bold text-slate-600">{article.type}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-[11px] font-medium text-slate-500">{new Date(article.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => startEdit(article)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                          <Icons.FiEdit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(article._id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Icons.FiTrash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default AdminCMS;
