import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/main-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  Timer,
  FileText,
  User,
  Calendar,
  ClipboardCheck,
  Send,
  Eye,
  MessageSquare,
  Printer,
  Download,
  Share2,
  UploadCloud,
  ShieldCheck
} from "lucide-react";
import type { Request, RequestHistory, RequestAttachment } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function RequestTrackerPage() {
  const { requestId } = useParams<{ requestId: string }>();
  const { toast } = useToast();

  const { data: requests, isLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    refetchInterval: 15000,
  });

  const request = requests?.find((r) => r.id === requestId);

  const { data: insights } = useQuery<{
    stage: string;
    progress: number;
    eta: string | null;
    slaHours: number;
    lastUpdateAt: string | null;
  }>({
    queryKey: ["/api/requests", requestId, "insights"],
    enabled: !!requestId,
    queryFn: async () => {
      const res = await fetch(`/api/requests/${requestId}/insights`);
      if (!res.ok) {
        throw new Error("Failed to load insights");
      }
      return res.json();
    },
    refetchInterval: 15000,
  });

  const { data: history = [] } = useQuery<RequestHistory[]>({
    queryKey: ["/api/requests", requestId, "history"],
    enabled: !!requestId,
    queryFn: async () => {
      const res = await fetch(`/api/requests/${requestId}/history`);
      if (!res.ok) {
        throw new Error("Failed to load history");
      }
      return res.json();
    },
    refetchInterval: 15000,
  });

  const { data: attachments = [] } = useQuery<RequestAttachment[]>({
    queryKey: ["/api/requests", requestId, "attachments"],
    enabled: !!requestId,
    queryFn: async () => {
      const res = await fetch(`/api/requests/${requestId}/attachments`);
      if (!res.ok) {
        throw new Error("Failed to load attachments");
      }
      return res.json();
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async ({ files, documentType }: { files: FileList; documentType: string }) => {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("files", file));
      formData.append("documentType", documentType);
      const res = await fetch(`/api/requests/${requestId}/attachments`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Upload failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "تم رفع المستندات",
        description: "تم حفظ المستندات وإضافتها للطلب",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/requests", requestId, "attachments"] });
    },
    onError: () => {
      toast({
        title: "تعذر رفع المستندات",
        description: "تأكد من نوع الملف أو حجمه ثم حاول مرة أخرى",
        variant: "destructive",
      });
    },
  });

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "طلب أبشر",
          text: "تفاصيل الطلب",
          url,
        });
      } catch {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast({
        title: "تم نسخ الرابط",
        description: "تم نسخ رابط الطلب للحافظة",
      });
    }
  };

  const getServiceTitle = (type: string) => {
    const titles: Record<string, string> = {
      vehicle_registration: "تسجيل المركبة",
      remove_vehicle_hold: "إزالة حجز مركبة",
      vehicle_transfer: "نقل ملكية مركبة",
      pay_violations: "تسديد مخالفات",
      id_card_request: "استخراج هوية",
      driving_license: "رخصة قيادة",
      remove_service_suspension: "إزالة إيقاف خدمات",
    };
    return titles[type] || type;
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return {
          label: "قيد المراجعة",
          icon: Timer,
          color: "text-yellow-600 dark:text-yellow-400",
          bgColor: "bg-yellow-100 dark:bg-yellow-900/50",
          variant: "secondary" as const,
        };
      case "approved":
        return {
          label: "تمت الموافقة",
          icon: CheckCircle2,
          color: "text-green-600 dark:text-green-400",
          bgColor: "bg-green-100 dark:bg-green-900/50",
          variant: "default" as const,
        };
      case "rejected":
        return {
          label: "مرفوض",
          icon: XCircle,
          color: "text-red-600 dark:text-red-400",
          bgColor: "bg-red-100 dark:bg-red-900/50",
          variant: "destructive" as const,
        };
      default:
        return {
          label: status,
          icon: Timer,
          color: "text-muted-foreground",
          bgColor: "bg-muted",
          variant: "outline" as const,
        };
    }
  };

  const getTimelineSteps = (status: string) => {
    const steps = [
      {
        id: "submitted",
        title: "تم إرسال الطلب",
        description: "تم استلام طلبك بنجاح",
        icon: Send,
        completed: true,
      },
      {
        id: "review",
        title: "قيد المراجعة",
        description: "يتم مراجعة طلبك من قبل الفريق المختص",
        icon: Eye,
        completed: status !== "pending",
        active: status === "pending",
      },
      {
        id: "decision",
        title: status === "approved" ? "تمت الموافقة" : status === "rejected" ? "تم الرفض" : "في انتظار القرار",
        description: status === "approved" 
          ? "تمت الموافقة على طلبك"
          : status === "rejected"
          ? "تم رفض طلبك"
          : "سيتم إبلاغك بالقرار قريباً",
        icon: ClipboardCheck,
        completed: status === "approved" || status === "rejected",
        rejected: status === "rejected",
      },
    ];
    return steps;
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </MainLayout>
    );
  }

  if (!request) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FileText className="h-16 w-16 text-muted-foreground/50" />
          <h2 className="mt-4 text-2xl font-bold">الطلب غير موجود</h2>
          <p className="mt-2 text-muted-foreground">
            لم يتم العثور على الطلب المطلوب
          </p>
          <Link href="/">
            <Button className="mt-4">العودة للرئيسية</Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const statusInfo = getStatusInfo(request.status);
  const timelineSteps = getTimelineSteps(request.status);
  const StatusIcon = statusInfo.icon;

  let requestData: Record<string, string> = {};
  try {
    requestData = JSON.parse(request.data || "{}");
  } catch {
    requestData = {};
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1 px-2">
              <ArrowRight className="h-4 w-4" />
              الرئيسية
            </Button>
          </Link>
          <span>/</span>
          <span className="text-foreground">متابعة الطلب</span>
        </div>

        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${statusInfo.bgColor}`}>
                  <StatusIcon className={`h-7 w-7 ${statusInfo.color}`} />
                </div>
                <div>
                  <CardTitle className="text-xl" data-testid="text-request-title">
                    {getServiceTitle(request.type)}
                  </CardTitle>
                  <CardDescription>
                    رقم الطلب: {request.id.slice(0, 8).toUpperCase()}
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={statusInfo.variant} className="text-sm px-3 py-1">
                  {statusInfo.label}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 print:hidden">
              <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2" data-testid="button-print">
                <Printer className="h-4 w-4" />
                طباعة
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare} className="gap-2" data-testid="button-share">
                <Share2 className="h-4 w-4" />
                مشاركة
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-6">
            {insights && (
              <div className="mb-8 rounded-lg border p-4 bg-muted/40">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted-foreground">المرحلة الحالية</p>
                    <p className="text-lg font-semibold">{insights.stage}</p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {insights.eta
                      ? `الوقت المتوقع للإنهاء: ${new Date(insights.eta).toLocaleDateString("ar-SA")}`
                      : "تم إنهاء الطلب"}
                  </div>
                </div>
                <div className="mt-4">
                  <Progress value={insights.progress} />
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>تم إنجاز {insights.progress}%</span>
                    <span>مدة الخدمة المتوقعة: {insights.slaHours} ساعة</span>
                  </div>
                </div>
              </div>
            )}
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">الخط الزمني للطلب</h3>
              <div className="relative">
                {timelineSteps.map((step, index) => {
                  const StepIcon = step.icon;
                  const isLast = index === timelineSteps.length - 1;
                  
                  return (
                    <div key={step.id} className="relative flex gap-4 pb-8 last:pb-0">
                      {!isLast && (
                        <div 
                          className={`absolute right-5 top-10 h-full w-0.5 ${
                            step.completed ? "bg-primary" : "bg-muted"
                          }`}
                        />
                      )}
                      <div
                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          step.rejected
                            ? "bg-red-100 dark:bg-red-900/50"
                            : step.completed
                            ? "bg-primary text-primary-foreground"
                            : step.active
                            ? "bg-yellow-100 dark:bg-yellow-900/50 border-2 border-yellow-500"
                            : "bg-muted"
                        }`}
                      >
                        <StepIcon
                          className={`h-5 w-5 ${
                            step.rejected
                              ? "text-red-600 dark:text-red-400"
                              : step.completed
                              ? ""
                              : step.active
                              ? "text-yellow-600 dark:text-yellow-400"
                              : "text-muted-foreground"
                          }`}
                        />
                      </div>
                      <div className="flex-1 pt-1.5">
                        <p
                          className={`font-medium ${
                            step.rejected
                              ? "text-red-600 dark:text-red-400"
                              : step.completed
                              ? "text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">تاريخ التقديم</p>
                  <p className="font-medium">
                    {request.createdAt
                      ? new Date(request.createdAt).toLocaleDateString("ar-SA", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : "غير محدد"}
                  </p>
                </div>
              </div>

              {insights?.lastUpdateAt && (
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
                  <Timer className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">آخر تحديث</p>
                    <p className="font-medium">
                      {new Date(insights.lastUpdateAt).toLocaleString("ar-SA")}
                    </p>
                  </div>
                </div>
              )}

              {requestData.discordUsername && (
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">يوزر الديسكورد</p>
                    <p className="font-medium" dir="ltr">{requestData.discordUsername}</p>
                  </div>
                </div>
              )}
            </div>

            {request.reviewNote && (
              <div className="mt-6 rounded-lg border p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquare className="h-5 w-5 text-muted-foreground" />
                  <p className="font-medium">ملاحظات المراجع</p>
                </div>
                <p className="text-muted-foreground">{request.reviewNote}</p>
              </div>
            )}

            <div className="mt-8 rounded-lg border p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <UploadCloud className="h-5 w-5 text-muted-foreground" />
                  <p className="font-medium">مركز المستندات</p>
                </div>
                <div className="text-xs text-muted-foreground">PDF, JPG, PNG - حد أقصى 10MB</div>
              </div>

              <div className="mt-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    className="h-9 rounded-md border bg-background px-3 text-sm"
                    defaultValue="general"
                    id="documentType"
                  >
                    <option value="general">مستند عام</option>
                    <option value="id_front">هوية - وجه أمامي</option>
                    <option value="id_back">هوية - وجه خلفي</option>
                    <option value="license">رخصة</option>
                    <option value="ownership">ملكية</option>
                  </select>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="text-sm"
                    onChange={(e) => {
                      const files = e.target.files;
                      if (!files || files.length === 0) return;
                      const documentType = (document.getElementById("documentType") as HTMLSelectElement)?.value || "general";
                      uploadMutation.mutate({ files, documentType });
                      e.currentTarget.value = "";
                    }}
                  />
                  {uploadMutation.isPending && (
                    <span className="text-xs text-muted-foreground">جارٍ الرفع...</span>
                  )}
                </div>

                {attachments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">لا توجد مستندات مرفوعة بعد.</p>
                ) : (
                  <div className="space-y-3">
                    {attachments.map((attachment) => (
                      <div key={attachment.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border px-3 py-2">
                        <div>
                          <p className="text-sm font-medium">{attachment.originalName}</p>
                          <p className="text-xs text-muted-foreground">
                            {attachment.documentType} · نسخة {attachment.version} · {Math.round(attachment.size / 1024)}KB
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <ShieldCheck className="h-4 w-4" />
                            تم التحقق
                          </div>
                          <Button asChild size="sm" variant="outline" className="gap-2">
                            <a href={`/api/attachments/${attachment.id}`} target="_blank" rel="noreferrer">
                              <Download className="h-4 w-4" />
                              تنزيل
                            </a>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {history.length > 0 && (
              <div className="mt-8 rounded-lg border p-4">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <p className="font-medium">سجل التحديثات الحي</p>
                </div>
                <div className="space-y-3">
                  {history.map((entry) => (
                    <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                      <div>
                        <p className="font-medium">{entry.details || entry.action}</p>
                        {entry.previousStatus && entry.newStatus && (
                          <p className="text-xs text-muted-foreground">
                            {entry.previousStatus} → {entry.newStatus}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {entry.createdAt ? new Date(entry.createdAt).toLocaleString("ar-SA") : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}          </CardContent>
        </Card>

        <div className="flex justify-center">
          <Link href="/">
            <Button variant="outline" className="gap-2">
              <ArrowRight className="h-4 w-4" />
              العودة للرئيسية
            </Button>
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}



