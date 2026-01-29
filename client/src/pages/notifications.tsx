import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { getAuthHeaders } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import type { Notification } from "@shared/schema";
import { 
  ArrowLeft, 
  CheckCircle, 
  FileText, 
  AlertTriangle,
  Clock,
  CreditCard,
  Shield,
  Bell
} from "lucide-react";

const notificationIcons = {
  payment: CheckCircle,
  document: FileText,
  reminder: AlertTriangle,
  approval: Shield,
};

const notificationColors = {
  payment: "border-l-orange-500 bg-orange-50",
  document: "border-l-blue-500 bg-blue-50", 
  reminder: "border-l-yellow-500 bg-yellow-50",
  approval: "border-l-green-500 bg-green-50",
};

const iconColors = {
  payment: "bg-orange-100 text-orange-600",
  document: "bg-blue-100 text-blue-600",
  reminder: "bg-yellow-100 text-yellow-600", 
  approval: "bg-green-100 text-green-600",
};

export default function Notifications() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/notifications", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch notifications");
      return response.json();
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return apiRequest("PATCH", `/api/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const formatTimeAgo = (date: string | Date) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffInHours = Math.floor((now.getTime() - notificationDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.floor((now.getTime() - notificationDate.getTime()) / (1000 * 60));
      return diffInMinutes <= 1 ? "Just now" : `${diffInMinutes} minutes ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (notification.isRead === 0) {
      markAsReadMutation.mutate(notification.id);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 animate-fade-in">
      {/* Header */}
      <div className="bg-blue-600 pt-12 pb-6 px-4">
        <div className="flex items-center gap-4">
          <Button
            onClick={() => navigate("/home")}
            variant="ghost"
            size="sm"
            className="text-white p-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-white font-semibold text-xl">Notifications</h2>
            <p className="text-blue-100 text-sm">Stay updated with your loans</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-gray-800 font-semibold text-lg mb-2">No Notifications</h3>
            <p className="text-gray-600 text-sm">
              You're all caught up! We'll notify you of any important updates.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => {
              const Icon = notificationIcons[notification.type as keyof typeof notificationIcons] || Bell;
              const borderColor = notificationColors[notification.type as keyof typeof notificationColors] || "border-l-gray-500";
              const iconColor = iconColors[notification.type as keyof typeof iconColors] || "bg-gray-100 text-gray-600";
              
              return (
                <GlassmorphicCard
                  key={notification.id}
                  hover
                  className={`bg-white border-l-4 cursor-pointer ${borderColor} ${
                    notification.isRead === 0 ? "ring-2 ring-orange-100" : ""
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                  data-testid={`notification-${notification.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${iconColor}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <p className="font-medium text-gray-800 text-sm" data-testid="notification-title">
                          {notification.title}
                        </p>
                        {notification.isRead === 0 && (
                          <div className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0 mt-2" />
                        )}
                      </div>
                      <p className="text-gray-600 text-xs mt-1" data-testid="notification-message">
                        {notification.message}
                      </p>
                      <p className="text-gray-500 text-xs mt-2" data-testid="notification-time">
                        {formatTimeAgo(notification.createdAt!)}
                      </p>
                    </div>
                  </div>
                </GlassmorphicCard>
              );
            })}
          </div>
        )}

        {/* Mark all as read button */}
        {notifications.some(n => n.isRead === 0) && (
          <div className="mt-6">
            <Button
              onClick={() => {
                notifications
                  .filter(n => n.isRead === 0)
                  .forEach(n => markAsReadMutation.mutate(n.id));
              }}
              variant="outline"
              className="w-full py-3 text-gray-600 border-gray-300"
              data-testid="button-mark-all-read"
            >
              Mark All as Read
            </Button>
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}
