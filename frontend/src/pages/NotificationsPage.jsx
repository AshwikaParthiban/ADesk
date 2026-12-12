import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, CircleDot } from 'lucide-react';
import { notificationService } from '../services/helpdeskService';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/constants';

export default function NotificationsPage() {
  const toast = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await notificationService.list();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      await loadNotifications();
    } catch {
      toast.error('Failed to update notification.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      toast.success('All notifications marked as read.');
      await loadNotifications();
    } catch {
      toast.error('Failed to mark all notifications as read.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-teal-600" />
            Notifications
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        )}
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center">
            <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-16 text-center px-4">
            <Bell className="w-10 h-10 text-zinc-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-zinc-700">No notifications yet</p>
            <p className="text-xs text-zinc-500 mt-1">
              Ticket submissions, assignments, and status updates will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-5 flex items-start justify-between gap-4 ${
                  n.isRead ? 'bg-white' : 'bg-teal-50/40'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {!n.isRead && <CircleDot className="w-3.5 h-3.5 text-teal-600 shrink-0" />}
                    <p className="text-sm font-semibold text-zinc-900">{n.title}</p>
                  </div>
                  <p className="text-sm text-zinc-600 mt-1">{n.message}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-zinc-400">
                    <span>{formatDate(n.createdAt)}</span>
                    {n.ticketId?._id && (
                      <Link
                        to={`/tickets/${n.ticketId._id}`}
                        className="font-semibold text-teal-600 hover:text-teal-700"
                      >
                        View Ticket ({n.ticketId.ticketNumber})
                      </Link>
                    )}
                  </div>
                </div>

                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(n._id)}
                    className="shrink-0 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-stone-50"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
