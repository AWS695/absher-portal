import { useAuth } from "@/lib/auth";
import { MainLayout } from "@/components/layout/main-layout";
import { ServiceCard } from "@/components/ui/service-card";
import { serviceTypes } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, CheckCircle, Clock, XCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<{
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  }>({
    queryKey: ["/api/requests/stats"],
    enabled: !!user,
  });

  const statItems = [
    { label: "إجمالي الطلبات", value: stats?.total ?? 0, icon: FileText, color: "text-blue-600 dark:text-blue-400" },
    { label: "قيد المراجعة", value: stats?.pending ?? 0, icon: Clock, color: "text-yellow-600 dark:text-yellow-400" },
    { label: "تمت الموافقة", value: stats?.approved ?? 0, icon: CheckCircle, color: "text-green-600 dark:text-green-400" },
    { label: "مرفوض", value: stats?.rejected ?? 0, icon: XCircle, color: "text-red-600 dark:text-red-400" },
  ];

  return (
    <MainLayout>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-primary/90 to-primary p-8 text-primary-foreground md:p-12">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
          <div className="relative z-10">
            <h1 className="text-3xl font-bold md:text-4xl" data-testid="text-welcome">
              مرحباً {user?.username || "بك"}
            </h1>
            <p className="mt-2 text-lg opacity-90">
              نرحب بك في منصة أبشر للخدمات الحكومية الإلكترونية
            </p>
          </div>
        </section>

        <section>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {statItems.map((item) => (
              <Card key={item.label} className="text-center">
                <CardContent className="pt-6">
                  {statsLoading ? (
                    <Skeleton className="mx-auto h-8 w-16" />
                  ) : (
                    <>
                      <item.icon className={`mx-auto h-8 w-8 ${item.color}`} />
                      <p className="mt-2 text-2xl font-bold" data-testid={`stat-${item.label}`}>
                        {item.value}
                      </p>
                      <p className="text-sm text-muted-foreground">{item.label}</p>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold">الخدمات المتاحة</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {serviceTypes.map((service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                title={service.title}
                description={service.description}
                icon={service.icon}
              />
            ))}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
