"use client";

import { useEffect } from "react";
import { X, Bell } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import {
  useGetAllNotificationsQuery,
  useReadNotificationsMutation,
} from "@/redux/api/adminApi"; // adjust path

interface Notification {
  _id: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

const NotificationsPanel = ({ onClose }: { onClose: () => void }) => {
  const { data: notifsRes, isLoading } = useGetAllNotificationsQuery({});
  const [readNotifications] = useReadNotificationsMutation();

  const notifications: Notification[] = notifsRes?.data?.result ?? [];

  // Mark all as read when panel opens
  useEffect(() => {
    readNotifications({}).catch(() => {});
  }, []);

  return (
    <div className="absolute right-0 top-12 w-80 bg-card border border-border rounded-xl shadow-lg z-50 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Notifications</h3>
        <button
          onClick={onClose}
          className="text-destructive hover:text-destructive/80"
        >
          <X size={18} />
        </button>
      </div>

      {/* List */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
        {isLoading ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Loading…
          </p>
        ) : notifications.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No notifications
          </p>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`flex items-start gap-3 p-2 rounded-lg transition-colors ${
                !n.isRead ? "bg-muted" : ""
              }`}
            >
              {/* Unread dot */}
              <div
                className={`w-2 h-2 mt-2 rounded-full shrink-0 ${
                  !n.isRead ? "bg-primary" : "bg-muted-foreground/30"
                }`}
              />

              {/* Icon */}
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${!n.isRead ? "bg-background" : "bg-muted"}`}
              >
                <Bell size={14} className="text-muted-foreground" />
              </div>

              {/* Text */}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-foreground leading-snug line-clamp-2">
                  {n.message}
                </p>
                <p className="text-xs text-green-500 mt-0.5">
                  {formatDistanceToNow(new Date(n.createdAt), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer — total count */}
      {notifsRes?.data?.meta && (
        <p className="text-xs text-muted-foreground text-center mt-3 border-t border-border pt-2">
          Showing {notifications.length} of {notifsRes.data.meta.total}
        </p>
      )}
    </div>
  );
};

export default NotificationsPanel;
