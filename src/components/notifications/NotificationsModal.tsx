import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, Bell, Sparkles, Tag, CheckCheck, Clock } from 'lucide-react';

export const NotificationsModal: React.FC = () => {
  const {
    notifications,
    showNotificationsModal,
    setShowNotificationsModal,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveOrderId,
    setShowLiveTracking,
  } = useApp();

  if (!showNotificationsModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Cyber Notifications</h3>
              <span className="text-[10px] text-slate-400 font-mono">
                {notifications.filter((n) => !n.isRead).length} unread alerts
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={markAllNotificationsRead}
              className="text-[11px] text-orange-400 hover:underline font-semibold flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
            <button
              onClick={() => setShowNotificationsModal(false)}
              className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => {
                markNotificationRead(notif.id);
                if (notif.orderId) {
                  setActiveOrderId(notif.orderId);
                  setShowNotificationsModal(false);
                  setShowLiveTracking(true);
                }
              }}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1 ${
                notif.isRead
                  ? 'bg-slate-950/60 border-slate-800/80 text-slate-400'
                  : 'bg-slate-950 border-orange-500/40 text-slate-200 shadow-md shadow-orange-500/5'
              }`}
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  {!notif.isRead && (
                    <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping" />
                  )}
                  <span>{notif.title}</span>
                </h4>
                <span className="text-[10px] text-slate-500 font-mono">{notif.timestamp}</span>
              </div>

              <p className="text-[11px] text-slate-300 leading-tight">{notif.message}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
