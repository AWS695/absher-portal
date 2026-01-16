import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bell, Check, Clock, X, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Request } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Link } from "wouter";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  requestId?: string;
  read: boolean;
  timestamp: string;
}

const STORAGE_KEY = "absher_notifications";
const PROCESSED_KEY = "absher_processed_requests";

function getStoredNotifications(): Notification[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function getProcessedIds(): string[] {
  try {
    const stored = localStorage.getItem(PROCESSED_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>(() => getStoredNotifications());
  const [isOpen, setIsOpen] = useState(false);

  const { data: requests = [] } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    refetchInterval: 30000,
  });

  useEffect(() => {
    if (requests.length === 0) return;

    const processedIds = getProcessedIds();
    const existingNotifIds = notifications.map(n => n.id);
    const newNotifications: Notification[] = [];
    const newProcessedIds: string[] = [...processedIds];
    
    requests.forEach((request) => {
      if (request.status === "approved") {
        const notifId = `approved_${request.id}`;
        if (!processedIds.includes(notifId) && !existingNotifIds.includes(notifId)) {
          newProcessedIds.push(notifId);
          newNotifications.push({
            id: notifId,
            title: "تمت الموافقة على طلبك",
            message: `تمت الموافقة على طلب رقم ${request.id.slice(0, 8).toUpperCase()}`,
            type: "success",
            requestId: request.id,
            read: false,
            timestamp: new Date(request.updatedAt || request.createdAt || Date.now()).toISOString(),
          });
        }
      }
      
      if (request.status === "rejected") {
        const notifId = `rejected_${request.id}`;
        if (!processedIds.includes(notifId) && !existingNotifIds.includes(notifId)) {
          newProcessedIds.push(notifId);
          newNotifications.push({
            id: notifId,
            title: "تم رفض طلبك",
            message: `تم رفض طلب رقم ${request.id.slice(0, 8).toUpperCase()}`,
            type: "error",
            requestId: request.id,
            read: false,
            timestamp: new Date(request.updatedAt || request.createdAt || Date.now()).toISOString(),
          });
        }
      }
    });

    if (newNotifications.length > 0) {
      localStorage.setItem(PROCESSED_KEY, JSON.stringify(newProcessedIds));
      setNotifications(prev => {
        const allNotifications = [...newNotifications, ...prev].slice(0, 20);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(allNotifications));
        return allNotifications;
      });
    }
  }, [requests]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => 
        n.id === id ? { ...n, read: true } : n
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PROCESSED_KEY);
  }, []);

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "success":
        return <Check className="h-4 w-4 text-green-500" />;
      case "error":
        return <X className="h-4 w-4 text-red-500" />;
      case "warning":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Bell className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 min-w-5 p-0 flex items-center justify-center bg-red-500 text-[10px]"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h3 className="font-semibold">الإشعارات</h3>
          {notifications.length > 0 && (
            <div className="flex gap-1">
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-7 text-xs"
                onClick={markAllAsRead}
              >
                قراءة الكل
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-7 w-7"
                onClick={clearAll}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
        <ScrollArea className="max-h-[300px]">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-sm">لا توجد إشعارات</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <Link 
                  key={notification.id} 
                  href={notification.requestId ? `/request/${notification.requestId}` : "#"}
                  onClick={() => {
                    markAsRead(notification.id);
                    setIsOpen(false);
                  }}
                >
                  <div 
                    className={`flex gap-3 p-4 hover-elevate cursor-pointer ${
                      !notification.read ? "bg-primary/5" : ""
                    }`}
                    data-testid={`notification-${notification.id}`}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{notification.title}</p>
                        {!notification.read && (
                          <div className="h-2 w-2 rounded-full bg-primary" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(notification.timestamp), "dd MMM HH:mm", { locale: ar })}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
