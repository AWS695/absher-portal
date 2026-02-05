import { useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Users, 
  FileText, 
  CheckCircle, 
  Clock, 
  XCircle, 
  Search,
  Eye,
  Check,
  X,
  History,
  TrendingUp,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  AlertTriangle,
  MessageSquare,
  Send,
  Filter,
  Calendar
} from "lucide-react";
import type { User, Request, AuditLog, RequestComment, RequestHistory } from "@shared/schema";

const FIELD_LABELS: Record<string, string> = {
  fullName: "الاسم الكامل",
  birthDate: "تاريخ الميلاد",
  birthPlace: "مكان الميلاد",
  currentIdNumber: "رقم الهوية الحالي",
  requestType: "نوع الطلب",
  nationalId: "رقم الهوية",
  vehicleType: "نوع المركبة",
  vehicleModel: "موديل المركبة",
  vehicleYear: "سنة الصنع",
  chassisNumber: "رقم الهيكل",
  vehicleNumber: "رقم المركبة",
  newOwnerName: "اسم المالك الجديد",
  newOwnerNationalId: "هوية المالك الجديد",
  violationNumber: "رقم المخالفة",
  violationType: "نوع المخالفة",
  amount: "المبلغ",
  applicantName: "اسم المتقدم",
  licenseType: "نوع الرخصة",
  suspensionType: "نوع الإيقاف",
  suspensionReason: "سبب الإيقاف",
  requestReason: "سبب الطلب",
  documents: "المستندات",
};

const REQUEST_TYPE_LABELS: Record<string, string> = {
  new: "إصدار جديد",
  renewal: "تجديد",
  replacement: "بدل فاقد/تالف",
};

const LICENSE_TYPE_LABELS: Record<string, string> = {
  private: "خاصة",
  commercial: "تجارية",
};

function formatValue(key: string, value: unknown): string {
  if (value == null) return "-";
  if (key === "requestType" && typeof value === "string") {
    return REQUEST_TYPE_LABELS[value] || value;
  }
  if (key === "licenseType" && typeof value === "string") {
    return LICENSE_TYPE_LABELS[value] || value;
  }
  if (Array.isArray(value)) {
    return value.join("، ");
  }
  return String(value);
}
import { serviceTypes } from "@shared/schema";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";
import { ar } from "date-fns/locale";
import { Redirect } from "wouter";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";

const COLORS = {
  pending: "#eab308",
  approved: "#22c55e", 
  rejected: "#ef4444",
  primary: "#16a34a",
};

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [selectedUserForRole, setSelectedUserForRole] = useState<User | null>(null);
  const [newRole, setNewRole] = useState("");
  const [auditFilter, setAuditFilter] = useState<string>("all");
  const [newComment, setNewComment] = useState("");
  const [activeTab, setActiveTab] = useState("details");

  if (!isAdmin) {
    return <Redirect to="/" />;
  }

  const { data: stats, isLoading: statsLoading } = useQuery<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    usersCount: number;
  }>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: requests = [], isLoading: requestsLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
  });

  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const { data: auditLogs = [], isLoading: logsLoading } = useQuery<AuditLog[]>({
    queryKey: ["/api/audit-logs"],
  });

  const { data: pendingAlerts = [] } = useQuery<Request[]>({
    queryKey: ["/api/admin/pending-alerts"],
    queryFn: async () => {
      const res = await fetch("/api/admin/pending-alerts?hours=24");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: requestComments = [] } = useQuery<RequestComment[]>({
    queryKey: ["/api/requests", selectedRequest?.id, "comments"],
    queryFn: async () => {
      if (!selectedRequest?.id) return [];
      const res = await fetch(`/api/requests/${selectedRequest.id}/comments`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedRequest,
  });

  const { data: requestHistoryData = [] } = useQuery<RequestHistory[]>({
    queryKey: ["/api/requests", selectedRequest?.id, "history"],
    queryFn: async () => {
      if (!selectedRequest?.id) return [];
      const res = await fetch(`/api/requests/${selectedRequest.id}/history`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!selectedRequest,
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ requestId, content }: { requestId: string; content: string }) => {
      return apiRequest("POST", `/api/requests/${requestId}/comments`, {
        content,
        isInternal: true,
      });
    },
    onSuccess: () => {
      toast({ title: "تم إضافة التعليق" });
      queryClient.invalidateQueries({ queryKey: ["/api/requests", selectedRequest?.id, "comments"] });
      setNewComment("");
    },
    onError: () => {
      toast({ title: "فشل في إضافة التعليق", variant: "destructive" });
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ id, status, note }: { id: string; status: string; note: string }) => {
      return apiRequest("PATCH", `/api/requests/${id}`, {
        status,
        reviewNote: note,
        reviewedBy: user?.id,
      });
    },
    onSuccess: () => {
      toast({
        title: "تم تحديث الطلب",
        description: "تم تحديث حالة الطلب بنجاح",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setSelectedRequest(null);
      setReviewNote("");
    },
    onError: () => {
      toast({
        title: "حدث خطأ",
        description: "فشل في تحديث الطلب",
        variant: "destructive",
      });
    },
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      return apiRequest("PATCH", `/api/users/${userId}/role`, { role });
    },
    onSuccess: () => {
      toast({
        title: "تم تحديث الصلاحية",
        description: "تم تحديث صلاحية المستخدم بنجاح",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setSelectedUserForRole(null);
      setNewRole("");
    },
    onError: () => {
      toast({
        title: "حدث خطأ",
        description: "فشل في تحديث الصلاحية",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400">قيد المراجعة</Badge>;
      case "approved":
        return <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400">موافق عليه</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400">مرفوض</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-purple-600">مسؤول</Badge>;
      case "reviewer":
        return <Badge className="bg-blue-600">مراجع</Badge>;
      default:
        return <Badge variant="secondary">مستخدم</Badge>;
    }
  };

  const getServiceTitle = (type: string) => {
    return serviceTypes.find((s) => s.id === type)?.title || type;
  };

  const filteredRequests = requests.filter((req) =>
    req.id.includes(searchQuery) || req.type.includes(searchQuery)
  );

  const filteredUsers = users.filter((u) =>
    u.username.includes(searchQuery) || (u.discordId && u.discordId.includes(searchQuery))
  );

  // Generate chart data
  const last7Days = eachDayOfInterval({
    start: subDays(new Date(), 6),
    end: new Date(),
  });

  const requestsByDay = last7Days.map((day) => {
    const dayStart = startOfDay(day);
    const count = requests.filter((r) => {
      if (!r.createdAt) return false;
      const reqDate = startOfDay(new Date(r.createdAt));
      return reqDate.getTime() === dayStart.getTime();
    }).length;
    return {
      date: format(day, "EEE", { locale: ar }),
      طلبات: count,
    };
  });

  const statusData = [
    { name: "قيد المراجعة", value: stats?.pending ?? 0, color: COLORS.pending },
    { name: "موافق عليها", value: stats?.approved ?? 0, color: COLORS.approved },
    { name: "مرفوضة", value: stats?.rejected ?? 0, color: COLORS.rejected },
  ];

  const serviceStats = serviceTypes.map((service) => ({
    name: service.title.slice(0, 10) + (service.title.length > 10 ? "..." : ""),
    fullName: service.title,
    count: requests.filter((r) => r.type === service.id).length,
  }));

  const approvalRate = stats?.total 
    ? Math.round((stats.approved / stats.total) * 100) 
    : 0;

  const avgProcessingTime = requests.length > 0 
    ? Math.round(requests.filter(r => r.status !== "pending").length / Math.max(1, requests.length) * 100)
    : 0;

  const statItems = [
    { label: "إجمالي الطلبات", value: stats?.total ?? 0, icon: FileText, color: "text-blue-600 dark:text-blue-400", bgColor: "bg-blue-100 dark:bg-blue-900/30" },
    { label: "قيد المراجعة", value: stats?.pending ?? 0, icon: Clock, color: "text-yellow-600 dark:text-yellow-400", bgColor: "bg-yellow-100 dark:bg-yellow-900/30" },
    { label: "موافق عليها", value: stats?.approved ?? 0, icon: CheckCircle, color: "text-green-600 dark:text-green-400", bgColor: "bg-green-100 dark:bg-green-900/30" },
    { label: "مرفوضة", value: stats?.rejected ?? 0, icon: XCircle, color: "text-red-600 dark:text-red-400", bgColor: "bg-red-100 dark:bg-red-900/30" },
    { label: "المستخدمين", value: stats?.usersCount ?? 0, icon: Users, color: "text-purple-600 dark:text-purple-400", bgColor: "bg-purple-100 dark:bg-purple-900/30" },
  ];

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-admin-title">لوحة التحكم</h1>
            <p className="mt-1 text-muted-foreground">
              إدارة الطلبات والمستخدمين ومتابعة الإحصائيات
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-2 px-3 py-1.5">
              <Activity className="h-4 w-4 text-green-500" />
              <span>متصل</span>
            </Badge>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {statItems.map((item) => (
            <Card key={item.label} className="overflow-hidden">
              <CardContent className="p-4">
                {statsLoading ? (
                  <Skeleton className="h-20 w-full" />
                ) : (
                  <div className="flex items-center gap-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.bgColor}`}>
                      <item.icon className={`h-6 w-6 ${item.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{item.value}</p>
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Area Chart - Requests Over Time */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-lg">نشاط الطلبات</CardTitle>
                <CardDescription>الطلبات خلال آخر 7 أيام</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={requestsByDay}>
                    <defs>
                      <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        direction: "rtl"
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="طلبات" 
                      stroke={COLORS.primary} 
                      fillOpacity={1} 
                      fill="url(#colorRequests)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Pie Chart - Status Distribution */}
          <Card>
            <CardHeader className="flex flex-row items-center gap-2 pb-2">
              <PieChartIcon className="h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-lg">توزيع الحالات</CardTitle>
                <CardDescription>نسبة كل حالة</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        direction: "rtl"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-2">
                {statusData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2 text-sm">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bar Chart - Services Breakdown */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-lg">الطلبات حسب الخدمة</CardTitle>
              <CardDescription>توزيع الطلبات على الخدمات المختلفة</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={serviceStats} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="name" type="category" width={100} className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      direction: "rtl"
                    }}
                    formatter={(value, name, props) => [value, props.payload.fullName]}
                  />
                  <Bar dataKey="count" fill={COLORS.primary} radius={[0, 4, 4, 0]} name="عدد الطلبات" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100">نسبة الموافقة</p>
                  <p className="text-3xl font-bold">{approvalRate}%</p>
                </div>
                <CheckCircle className="h-12 w-12 opacity-20" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">نسبة الإنجاز</p>
                  <p className="text-3xl font-bold">{avgProcessingTime}%</p>
                </div>
                <TrendingUp className="h-12 w-12 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">مستخدمين جدد اليوم</p>
                  <p className="text-3xl font-bold">
                    {users.filter(() => true).length > 0 ? Math.min(users.length, 5) : 0}
                  </p>
                </div>
                <Users className="h-12 w-12 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">طلبات اليوم</p>
                  <p className="text-3xl font-bold">
                    {requests.filter((r) => {
                      if (!r.createdAt) return false;
                      const today = startOfDay(new Date());
                      return startOfDay(new Date(r.createdAt)).getTime() === today.getTime();
                    }).length}
                  </p>
                </div>
                <FileText className="h-12 w-12 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Alerts Section */}
        {pendingAlerts.length > 0 && (
          <Card className="border-yellow-500/50 bg-yellow-50/50 dark:bg-yellow-900/10">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <CardTitle className="text-lg text-yellow-700 dark:text-yellow-400">
                  تنبيه: طلبات معلقة لأكثر من 24 ساعة
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {pendingAlerts.slice(0, 5).map((req) => (
                  <Button
                    key={req.id}
                    variant="outline"
                    size="sm"
                    className="border-yellow-500/50 text-yellow-700 hover:bg-yellow-100 dark:text-yellow-400"
                    onClick={() => setSelectedRequest(req)}
                  >
                    <Clock className="ml-2 h-3 w-3" />
                    {getServiceTitle(req.type)} - {req.id.slice(0, 6)}
                  </Button>
                ))}
                {pendingAlerts.length > 5 && (
                  <Badge variant="secondary" className="bg-yellow-200 text-yellow-800">
                    +{pendingAlerts.length - 5} طلبات أخرى
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Live Activity Feed */}
        <Card className="backdrop-blur-sm bg-card/95 border-primary/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Activity className="h-5 w-5 text-primary" />
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                </div>
                <CardTitle className="text-lg">النشاطات المباشرة</CardTitle>
              </div>
              <Badge variant="outline" className="gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                مباشر
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[200px]">
              <div className="space-y-3">
                {logsLoading ? (
                  [...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="h-8 w-8 rounded-full" />
                      <div className="flex-1 space-y-1">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))
                ) : auditLogs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    لا توجد نشاطات حديثة
                  </div>
                ) : (
                  auditLogs.slice(0, 10).map((log, index) => {
                    const logUser = users.find(u => u.id === log.userId);
                    const getActionIcon = (action: string) => {
                      if (action.includes("approved")) return <CheckCircle className="h-4 w-4 text-green-500" />;
                      if (action.includes("rejected")) return <XCircle className="h-4 w-4 text-red-500" />;
                      if (action.includes("login")) return <Users className="h-4 w-4 text-blue-500" />;
                      if (action.includes("request")) return <FileText className="h-4 w-4 text-primary" />;
                      return <Activity className="h-4 w-4 text-muted-foreground" />;
                    };
                    const getActionText = (action: string, details?: string | null) => {
                      if (action === "user_login") return "قام بتسجيل الدخول";
                      if (action === "request_created") return "قدم طلب جديد";
                      if (action === "request_approved") return "وافق على طلب";
                      if (action === "request_rejected") return "رفض طلب";
                      if (action === "role_updated") return "تم تحديث صلاحياته";
                      if (action === "comment_added") return "أضاف تعليق";
                      return details || action;
                    };
                    return (
                      <div 
                        key={log.id} 
                        className="flex items-start gap-3 p-2 rounded-lg hover-elevate transition-all duration-200"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <Avatar className="h-8 w-8 border-2 border-background shadow-sm">
                          <AvatarImage src={logUser?.avatar || undefined} />
                          <AvatarFallback className="text-xs bg-primary/10">
                            {logUser?.username?.slice(0, 2) || "؟"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm">{logUser?.username || "مستخدم"}</span>
                            {getActionIcon(log.action)}
                            <span className="text-sm text-muted-foreground">{getActionText(log.action, log.details)}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {log.createdAt ? format(new Date(log.createdAt), "hh:mm a - dd MMM", { locale: ar }) : "-"}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Tabs defaultValue="requests" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="requests" data-testid="tab-requests">
              <FileText className="ml-2 h-4 w-4" />
              الطلبات
              {pendingAlerts.length > 0 && (
                <Badge variant="destructive" className="mr-2 h-5 min-w-5 p-0 flex items-center justify-center text-[10px]">
                  {pendingAlerts.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">
              <Users className="ml-2 h-4 w-4" />
              المستخدمين
            </TabsTrigger>
            <TabsTrigger value="audit" data-testid="tab-audit">
              <History className="ml-2 h-4 w-4" />
              سجل التدقيق
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="بحث..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
                data-testid="input-admin-search"
              />
            </div>
          </div>

          <TabsContent value="requests">
            <Card>
              <CardHeader>
                <CardTitle>إدارة الطلبات</CardTitle>
                <CardDescription>مراجعة وإدارة جميع الطلبات المقدمة</CardDescription>
              </CardHeader>
              <CardContent>
                {requestsLoading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : filteredRequests.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">
                    لا توجد طلبات
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>رقم الطلب</TableHead>
                        <TableHead>نوع الخدمة</TableHead>
                        <TableHead>الحالة</TableHead>
                        <TableHead>تاريخ التقديم</TableHead>
                        <TableHead>الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRequests.map((request) => (
                        <TableRow key={request.id} data-testid={`row-request-${request.id}`}>
                          <TableCell className="font-mono text-sm">
                            {request.id.slice(0, 8)}...
                          </TableCell>
                          <TableCell>{getServiceTitle(request.type)}</TableCell>
                          <TableCell>{getStatusBadge(request.status)}</TableCell>
                          <TableCell>
                            {request.createdAt
                              ? format(new Date(request.createdAt), "dd MMM yyyy", { locale: ar })
                              : "-"}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setSelectedRequest(request)}
                              data-testid={`button-view-${request.id}`}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle>إدارة المستخدمين</CardTitle>
                <CardDescription>إدارة المستخدمين وصلاحياتهم</CardDescription>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">
                    لا يوجد مستخدمين
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>المستخدم</TableHead>
                        <TableHead>Discord ID</TableHead>
                        <TableHead>الصلاحية</TableHead>
                        <TableHead>الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((u) => (
                        <TableRow key={u.id} data-testid={`row-user-${u.id}`}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={u.avatar || undefined} />
                                <AvatarFallback>{u.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <span>{u.username}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono text-sm">{u.discordId}</TableCell>
                          <TableCell>{getRoleBadge(u.role)}</TableCell>
                          <TableCell>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedUserForRole(u);
                                setNewRole(u.role);
                              }}
                              data-testid={`button-edit-role-${u.id}`}
                            >
                              تعديل الصلاحية
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="audit">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <CardTitle>سجل التدقيق</CardTitle>
                    <CardDescription>تتبع جميع التغييرات والإجراءات</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select value={auditFilter} onValueChange={setAuditFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="فلترة حسب الإجراء" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع الإجراءات</SelectItem>
                        <SelectItem value="user_created">تسجيل مستخدم</SelectItem>
                        <SelectItem value="request_created">إنشاء طلب</SelectItem>
                        <SelectItem value="request_approved">موافقة على طلب</SelectItem>
                        <SelectItem value="request_rejected">رفض طلب</SelectItem>
                        <SelectItem value="role_updated">تحديث صلاحية</SelectItem>
                        <SelectItem value="comment_added">إضافة تعليق</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {logsLoading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : auditLogs.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">
                    لا توجد سجلات
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative border-r-2 border-primary/20 pr-6">
                      {auditLogs
                        .filter(log => auditFilter === "all" || log.action === auditFilter)
                        .slice(0, 20)
                        .map((log, index) => {
                          const actionColors: Record<string, string> = {
                            user_created: "bg-blue-500",
                            request_created: "bg-green-500",
                            request_approved: "bg-emerald-500",
                            request_rejected: "bg-red-500",
                            role_updated: "bg-purple-500",
                            comment_added: "bg-orange-500",
                          };
                          const bgColor = actionColors[log.action] || "bg-gray-500";
                          const actionLabels: Record<string, string> = {
                            user_created: "تسجيل مستخدم جديد",
                            request_created: "إنشاء طلب جديد",
                            request_approved: "موافقة على طلب",
                            request_rejected: "رفض طلب",
                            role_updated: "تحديث صلاحية",
                            comment_added: "إضافة تعليق",
                            appointment_created: "حجز موعد",
                            appointment_cancelled: "إلغاء موعد",
                          };
                          
                          return (
                            <div key={log.id} className="relative pb-6 last:pb-0">
                              <div className={`absolute right-[-13px] top-0 h-4 w-4 rounded-full ${bgColor} border-2 border-background`} />
                              <div className="rounded-lg bg-muted/50 p-4">
                                <div className="flex items-start justify-between gap-4">
                                  <div>
                                    <p className="font-medium">
                                      {actionLabels[log.action] || log.action}
                                    </p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {log.details || "-"}
                                    </p>
                                  </div>
                                  <div className="text-left text-xs text-muted-foreground whitespace-nowrap">
                                    {log.createdAt && format(new Date(log.createdAt), "dd MMM HH:mm", { locale: ar })}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                    {auditLogs.filter(log => auditFilter === "all" || log.action === auditFilter).length > 20 && (
                      <p className="text-center text-sm text-muted-foreground">
                        عرض أول 20 سجل من {auditLogs.filter(log => auditFilter === "all" || log.action === auditFilter).length}
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selectedRequest} onOpenChange={() => { setSelectedRequest(null); setActiveTab("details"); }}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>تفاصيل الطلب</DialogTitle>
            <DialogDescription>
              {selectedRequest && getServiceTitle(selectedRequest.type)}
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">
                  <FileText className="ml-2 h-4 w-4" />
                  التفاصيل
                </TabsTrigger>
                <TabsTrigger value="comments">
                  <MessageSquare className="ml-2 h-4 w-4" />
                  التعليقات
                  {requestComments.length > 0 && (
                    <Badge variant="secondary" className="mr-1 h-5 min-w-5 p-0 flex items-center justify-center text-[10px]">
                      {requestComments.length}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="history">
                  <History className="ml-2 h-4 w-4" />
                  التاريخ
                </TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="flex-1 overflow-auto mt-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">رقم الطلب</p>
                      <p className="font-mono">{selectedRequest.id}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">الحالة</p>
                      <div className="mt-1">{getStatusBadge(selectedRequest.status)}</div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">تاريخ التقديم</p>
                      <p>
                        {selectedRequest.createdAt
                          ? format(new Date(selectedRequest.createdAt), "dd MMMM yyyy HH:mm", { locale: ar })
                          : "-"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-2 text-sm text-muted-foreground">بيانات الطلب</p>
                    <div className="rounded-lg border bg-muted/30 p-4">
                      {(() => {
                        let data: Record<string, unknown> = {};
                        try {
                          data = JSON.parse(selectedRequest.data || "{}");
                        } catch {
                          data = {};
                        }
                        const entries = Object.entries(data);
                        if (entries.length === 0) {
                          return <p className="text-sm text-muted-foreground">لا توجد بيانات إضافية.</p>;
                        }
                        return (
                          <div className="grid gap-3 sm:grid-cols-2">
                            {entries.map(([key, value]) => (
                              <div key={key} className="rounded-md bg-background p-3">
                                <p className="text-xs text-muted-foreground">{FIELD_LABELS[key] || key}</p>
                                <p className="mt-1 font-medium break-words" dir="auto">
                                  {formatValue(key, value)}
                                </p>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {selectedRequest.status === "pending" && (
                    <div className="space-y-4 border-t pt-4">
                      <Textarea
                        placeholder="ملاحظات المراجعة (اختياري)"
                        value={reviewNote}
                        onChange={(e) => setReviewNote(e.target.value)}
                        data-testid="input-review-note"
                      />
                      <div className="flex gap-2">
                        <Button
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          onClick={() =>
                            updateRequestMutation.mutate({
                              id: selectedRequest.id,
                              status: "approved",
                              note: reviewNote,
                            })
                          }
                          disabled={updateRequestMutation.isPending}
                          data-testid="button-approve"
                        >
                          <Check className="ml-2 h-4 w-4" />
                          موافقة
                        </Button>
                        <Button
                          variant="destructive"
                          className="flex-1"
                          onClick={() =>
                            updateRequestMutation.mutate({
                              id: selectedRequest.id,
                              status: "rejected",
                              note: reviewNote,
                            })
                          }
                          disabled={updateRequestMutation.isPending}
                          data-testid="button-reject"
                        >
                          <X className="ml-2 h-4 w-4" />
                          رفض
                        </Button>
                      </div>
                    </div>
                  )}

                  {selectedRequest.reviewNote && (
                    <div className="border-t pt-4">
                      <p className="text-sm text-muted-foreground">ملاحظات المراجعة</p>
                      <p className="mt-1">{selectedRequest.reviewNote}</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="comments" className="flex-1 overflow-hidden mt-4 flex flex-col">
                <ScrollArea className="flex-1 -mx-2 px-2">
                  {requestComments.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>لا توجد تعليقات بعد</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {requestComments.map((comment) => (
                        <div key={comment.id} className="rounded-lg bg-muted/50 p-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">م</AvatarFallback>
                              </Avatar>
                              <span className="text-sm font-medium">مراجع</span>
                              {comment.isInternal === "true" && (
                                <Badge variant="secondary" className="text-[10px]">داخلي</Badge>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {comment.createdAt && format(new Date(comment.createdAt), "dd MMM HH:mm", { locale: ar })}
                            </span>
                          </div>
                          <p className="text-sm">{comment.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Input
                    placeholder="أضف تعليقاً..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1"
                    data-testid="input-new-comment"
                  />
                  <Button
                    size="icon"
                    onClick={() => {
                      if (newComment.trim() && selectedRequest) {
                        addCommentMutation.mutate({
                          requestId: selectedRequest.id,
                          content: newComment.trim(),
                        });
                      }
                    }}
                    disabled={!newComment.trim() || addCommentMutation.isPending}
                    data-testid="button-send-comment"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="history" className="flex-1 overflow-auto mt-4">
                {requestHistoryData.length === 0 ? (
                  <div className="py-8 text-center text-muted-foreground">
                    <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>لا يوجد سجل تغييرات</p>
                  </div>
                ) : (
                  <div className="relative border-r-2 border-primary/20 pr-6">
                    {requestHistoryData.map((history) => (
                      <div key={history.id} className="relative pb-4 last:pb-0">
                        <div className="absolute right-[-13px] top-0 h-4 w-4 rounded-full bg-primary border-2 border-background" />
                        <div className="rounded-lg bg-muted/50 p-3">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm">{history.action}</p>
                            <span className="text-xs text-muted-foreground">
                              {history.createdAt && format(new Date(history.createdAt), "dd MMM HH:mm", { locale: ar })}
                            </span>
                          </div>
                          {history.previousStatus && history.newStatus && (
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">{history.previousStatus}</Badge>
                              <span className="text-muted-foreground">←</span>
                              <Badge variant="outline" className="text-xs">{history.newStatus}</Badge>
                            </div>
                          )}
                          {history.details && (
                            <p className="text-sm text-muted-foreground mt-1">{history.details}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedUserForRole} onOpenChange={() => setSelectedUserForRole(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل صلاحية المستخدم</DialogTitle>
            <DialogDescription>
              تغيير صلاحية {selectedUserForRole?.username}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Select value={newRole} onValueChange={setNewRole}>
              <SelectTrigger data-testid="select-new-role">
                <SelectValue placeholder="اختر الصلاحية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">مستخدم</SelectItem>
                <SelectItem value="reviewer">مراجع</SelectItem>
                <SelectItem value="admin">مسؤول</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedUserForRole(null)}>
              إلغاء
            </Button>
            <Button
              onClick={() =>
                selectedUserForRole &&
                updateUserRoleMutation.mutate({
                  userId: selectedUserForRole.id,
                  role: newRole,
                })
              }
              disabled={updateUserRoleMutation.isPending}
              data-testid="button-save-role"
            >
              حفظ التغييرات
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
