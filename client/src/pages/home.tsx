import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/main-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Shield, 
  Clock, 
  CheckCircle, 
  FileText, 
  ArrowLeft, 
  ClipboardList,
  MessageCircle,
  HelpCircle,
  ExternalLink,
  Loader2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Timer
} from "lucide-react";
import { SiDiscord } from "react-icons/si";
import type { Request } from "@shared/schema";

const DISCORD_SUPPORT_LINK = "https://discord.gg/sWyAstg7Cn";

export default function HomePage() {
  const { user } = useAuth();

  const { data: userRequests = [], isLoading } = useQuery<Request[]>({
    queryKey: ["/api/requests"],
    enabled: !!user,
  });
  const pendingRequests = userRequests.filter((r) => r.status === "pending");
  const approvedRequests = userRequests.filter((r) => r.status === "approved");
  const rejectedRequests = userRequests.filter((r) => r.status === "rejected");

  const features = [
    { icon: Shield, title: "آمن وموثوق", description: "حماية بياناتك أولويتنا" },
    { icon: Clock, title: "متاح 24/7", description: "خدمات على مدار الساعة" },
    { icon: CheckCircle, title: "سريع وسهل", description: "إنجاز معاملاتك بسهولة" },
    { icon: FileText, title: "خدمات متكاملة", description: "جميع الخدمات في مكان واحد" },
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Timer className="h-4 w-4 text-yellow-500" />;
      case "approved":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "قيد المراجعة";
      case "approved":
        return "تمت الموافقة";
      case "rejected":
        return "مرفوض";
      default:
        return status;
    }
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case "pending":
        return "secondary";
      case "approved":
        return "default";
      case "rejected":
        return "destructive";
      default:
        return "outline";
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

  return (
    <MainLayout>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-primary to-primary/80 p-8 text-primary-foreground md:p-12">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTMwIDBMMzAgNjBNMCA2MEw2MCAwIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-block rounded-full bg-white/20 px-4 py-1 text-sm backdrop-blur">
              وزارة الداخلية
            </div>
            <h1 className="text-3xl font-bold md:text-4xl lg:text-5xl" data-testid="text-welcome">
              أهلاً بك في أبشر
            </h1>
            <p className="mt-4 text-lg opacity-90 leading-relaxed">
              منصة الخدمات الإلكترونية الحكومية - نقدم لك خدمات رقمية متكاملة لإنجاز معاملاتك بكل سهولة وأمان
            </p>
            {user && (
              <div className="mt-6 flex items-center gap-3 rounded-xl bg-white/10 p-3 backdrop-blur">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                  <span className="text-lg font-bold">{user.username.slice(0, 1).toUpperCase()}</span>
                </div>
                <div>
                  <p className="text-sm opacity-80">مرحباً</p>
                  <p className="font-semibold">{user.username}</p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 bg-muted/50">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        {user && (
          <section>
            <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-2xl font-bold">لوحة حالة الطلبات</h2>
                <p className="text-muted-foreground">تابع حالة طلباتك المقدمة</p>
              </div>
              <Link href="/services">
                <Button className="gap-2" data-testid="button-go-to-services">
                  تقديم طلب جديد
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 mb-6">
              <Card className="border-yellow-200 dark:border-yellow-900 bg-yellow-50 dark:bg-yellow-950/30">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-100 dark:bg-yellow-900/50">
                    <Timer className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">{pendingRequests.length}</p>
                    <p className="text-sm text-yellow-600 dark:text-yellow-500">طلبات معلقة</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-950/30">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 dark:bg-green-900/50">
                    <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-700 dark:text-green-400">{approvedRequests.length}</p>
                    <p className="text-sm text-green-600 dark:text-green-500">طلبات موافق عليها</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/50">
                    <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-700 dark:text-red-400">{rejectedRequests.length}</p>
                    <p className="text-sm text-red-600 dark:text-red-500">طلبات مرفوضة</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="flex flex-row items-center gap-2 pb-4">
                <ClipboardList className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">آخر الطلبات</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : userRequests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <ClipboardList className="h-12 w-12 text-muted-foreground/50" />
                    <p className="mt-4 text-muted-foreground">لا توجد طلبات مقدمة حتى الآن</p>
                    <Link href="/services">
                      <Button variant="outline" className="mt-4 gap-2" data-testid="button-submit-first-request">
                        قدم طلبك الأول
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userRequests.slice(0, 5).map((request) => (
                      <Link key={request.id} href={`/request/${request.id}`}>
                        <div
                          className="flex items-center justify-between gap-4 rounded-lg border p-4 hover-elevate cursor-pointer"
                          data-testid={`request-item-${request.id}`}
                        >
                          <div className="flex items-center gap-3">
                            {getStatusIcon(request.status)}
                            <div>
                              <p className="font-medium">{getServiceTitle(request.type)}</p>
                              <p className="text-sm text-muted-foreground">
                                {request.createdAt
                                  ? new Date(request.createdAt).toLocaleDateString("ar-SA")
                                  : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={getStatusVariant(request.status)}>
                              {getStatusLabel(request.status)}
                            </Badge>
                            <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        )}

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5865F2]/10">
                  <SiDiscord className="h-5 w-5 text-[#5865F2]" />
                </div>
                <div>
                  <CardTitle className="text-lg">الدعم الفني</CardTitle>
                  <CardDescription>تواصل معنا عبر الديسكورد</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-4 text-sm text-muted-foreground">
                فريق الدعم الفني متاح لمساعدتك على مدار الساعة. انضم لسيرفر الديسكورد للحصول على المساعدة.
              </p>
              <a
                href={DISCORD_SUPPORT_LINK}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="w-full gap-2" data-testid="button-discord-support">
                  <SiDiscord className="h-4 w-4" />
                  انضم للدعم الفني
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                  <HelpCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-lg">الأسئلة الشائعة</CardTitle>
                  <CardDescription>إجابات لأكثر الأسئلة شيوعاً</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="font-medium text-sm">كيف أتابع حالة طلبي؟</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    يمكنك متابعة حالة طلباتك من لوحة حالة الطلبات في الصفحة الرئيسية.
                  </p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="font-medium text-sm">كم يستغرق مراجعة الطلب؟</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    عادة ما تتم المراجعة خلال 24-48 ساعة عمل.
                  </p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="font-medium text-sm">ماذا أفعل إذا رُفض طلبي؟</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    يمكنك تقديم طلب جديد بعد مراجعة سبب الرفض أو التواصل مع الدعم الفني.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="flex justify-center">
          <Link href="/services">
            <Button size="lg" className="gap-2" data-testid="button-browse-all-services">
              <FileText className="h-5 w-5" />
              استعراض جميع الخدمات
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
        </section>
      </div>
    </MainLayout>
  );
}
