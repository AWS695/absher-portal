import { useAuth } from "@/lib/auth";
import { MainLayout } from "@/components/layout/main-layout";
import { ServiceCard } from "@/components/ui/service-card";
import { serviceTypes } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Clock, CheckCircle, FileText } from "lucide-react";

export default function HomePage() {
  const { user } = useAuth();

  const features = [
    { icon: Shield, title: "آمن وموثوق", description: "حماية بياناتك أولويتنا" },
    { icon: Clock, title: "متاح 24/7", description: "خدمات على مدار الساعة" },
    { icon: CheckCircle, title: "سريع وسهل", description: "إنجاز معاملاتك بسهولة" },
    { icon: FileText, title: "خدمات متكاملة", description: "جميع الخدمات في مكان واحد" },
  ];

  return (
    <MainLayout>
      <div className="space-y-10">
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

        <section>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">الخدمات المتاحة</h2>
              <p className="text-muted-foreground">اختر الخدمة التي تريد التقديم عليها</p>
            </div>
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

        <section className="rounded-2xl border bg-card p-6 md:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
              <span className="text-2xl font-bold text-primary-foreground">أ</span>
            </div>
            <h3 className="text-xl font-bold">هل تحتاج مساعدة؟</h3>
            <p className="mt-2 text-muted-foreground max-w-md">
              فريق الدعم الفني متاح لمساعدتك على مدار الساعة. لا تتردد في التواصل معنا.
            </p>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
