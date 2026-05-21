'use client';

import { useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  type: string;
  isRead: boolean;
  relatedId?: number | null;
}

interface NotificationsPanelProps {
  notifications: Notification[];
  onNotificationClick?: (notification: Notification) => void;
}

export default function NotificationsPanel({ notifications: initialNotifications, onNotificationClick }: NotificationsPanelProps) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, isRead: true } : notif))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, isRead: true })));
  };

  const filteredNotifications =
    filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'campaign':
        return 'MegaphoneIcon';
      case 'message':
        return 'ChatBubbleLeftRightIcon';
      case 'payment':
        return 'CurrencyDollarIcon';
      case 'alert':
        return 'BellAlertIcon';
      default:
        return 'InformationCircleIcon';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'campaign':
        return 'bg-brand-accent/10 text-brand-accent';
      case 'message':
        return 'bg-brand-primary/10 text-brand-primary';
      case 'payment':
        return 'bg-success/10 text-success';
      case 'alert':
        return 'bg-error/10 text-error';
      default:
        return 'bg-muted text-text-secondary';
    }
  };

  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-headline font-bold text-text-primary">Notifications</h3>
          {unreadCount > 0 && (
            <span className="px-2 py-1 rounded-full bg-error text-white text-xs font-body font-bold">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg text-xs font-body font-medium transition-colors ${
              filter === 'all' ?'bg-brand-accent text-white' :'bg-muted text-text-secondary hover:bg-brand-accent/10'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1 rounded-lg text-xs font-body font-medium transition-colors ${
              filter === 'unread' ?'bg-brand-accent text-white' :'bg-muted text-text-secondary hover:bg-brand-accent/10'
            }`}
          >
            Unread
          </button>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-xs font-body font-medium text-brand-accent hover:text-brand-primary transition-colors"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {filteredNotifications.length === 0 ? (
          <div className="text-center py-8">
            <Icon name="BellSlashIcon" size={48} variant="outline" className="mx-auto text-text-secondary mb-2" />
            <p className="text-sm font-body text-text-secondary">No notifications to display</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => {
                markAsRead(notification.id);
                if (onNotificationClick) {
                  onNotificationClick(notification);
                }
              }}
              className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                notification.isRead
                  ? 'border-border bg-card hover:bg-muted' :'border-brand-accent/30 bg-brand-accent/5 hover:bg-brand-accent/10'
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className={`w-10 h-10 rounded-full ${getTypeColor(notification.type)} flex items-center justify-center flex-shrink-0`}>
                  <Icon name={getTypeIcon(notification.type) as any} size={20} variant="solid" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h4 className="text-sm font-body font-bold text-text-primary">
                      {notification.title}
                    </h4>
                    {!notification.isRead && (
                      <div className="w-2 h-2 rounded-full bg-brand-accent flex-shrink-0 ml-2"></div>
                    )}
                  </div>
                  <p className="text-sm font-body text-text-secondary mb-2">
                    {notification.message}
                  </p>
                  <p className="text-xs font-body text-text-secondary">{notification.time}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}