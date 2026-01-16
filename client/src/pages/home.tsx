import { useAuth } from "@/lib/auth";
import { MainLayout } from "@/components/layout/main-layout";
import { ServiceCard } from "@/components/ui/service-card";
import { serviceTypes } from "@shared/schema";

export default function HomePage() {
  const { user } = useAuth();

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
