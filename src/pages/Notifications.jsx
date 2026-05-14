import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import * as Icons from '@components/ui/Icon';
import { Card } from '@components/ui/Card';
import Button from '@components/ui/Button';
import Badge from '@components/ui/Badge';
import { cn } from '@utils/cn';
import { useNotifications, useMarkNotificationRead } from '@hooks/useNotifications';
import Skeleton from '@components/ui/Skeleton';

const Notifications = () => {
  const { data: notifications, isLoading } = useNotifications();
  const markReadMutation = useMarkNotificationRead();

  const handleMarkAsRead = async (id) => {
    try {
      await markReadMutation.mutateAsync(id);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <Helmet>
        <title>Notifications | ZYNTHERA</title>
      </Helmet>

      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-black text-slate-900 tracking-tight">Notifications</h1>
          <p className="text-sm font-medium text-slate-500">Stay updated with your wellness journey</p>
        </div>
        <Button variant="ghost" size="sm" className="text-blue-600 font-bold hover:bg-blue-50 rounded-xl">
          Mark all as read
        </Button>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-3xl" />)
        ) : notifications?.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
              <Icons.FiBell size={32} />
            </div>
            <p className="text-slate-500 font-medium">No notifications yet.</p>
          </div>
        ) : (
          <AnimatePresence>
            {notifications?.map((notification, i) => (
              <motion.div
                key={notification._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card 
                  onClick={() => !notification.isRead && handleMarkAsRead(notification._id)}
                  className={cn(
                    "p-6 rounded-[2rem] border-none shadow-sm transition-all cursor-pointer group hover:shadow-md",
                    notification.isRead ? "bg-white opacity-70" : "bg-white border-l-4 border-l-blue-600 shadow-blue-600/5"
                  )}
                >
                  <div className="flex items-start gap-6">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
                      notification.type === 'ALERT' ? "bg-red-50 text-red-600" :
                      notification.type === 'TIP' ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600"
                    )}>
                      {notification.type === 'ALERT' ? <Icons.FiAlertCircle size={24} /> :
                       notification.type === 'TIP' ? <Icons.HiOutlineSparkles size={24} /> : <Icons.FiBell size={24} />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <h3 className={cn("text-sm font-bold", notification.isRead ? "text-slate-600" : "text-slate-900")}>
                          {notification.title}
                        </h3>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {new Date(notification.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        {notification.message}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <div className="w-2 h-2 rounded-full bg-blue-600 mt-2 shrink-0 animate-pulse" />
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default Notifications;
