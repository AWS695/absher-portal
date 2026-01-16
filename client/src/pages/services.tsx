import { useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { ServiceCard } from "@/components/ui/service-card";
import { serviceTypes } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function ServicesPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredServices = serviceTypes.filter(
    (service) =>
      service.title.includes(searchQuery) ||
      service.description.includes(searchQuery)
  );

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-services-title">
              خدمات أبشر
            </h1>
            <p className="mt-1 text-muted-foreground">
              استعرض جميع الخدمات المتاحة وقدم طلباتك بسهولة
            </p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="ابحث عن خدمة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              data-testid="input-search-services"
            />
          </div>
        </div>

        {filteredServices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Search className="h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">لم يتم العثور على نتائج</h3>
            <p className="mt-1 text-muted-foreground">
              جرب البحث بكلمات مختلفة
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                title={service.title}
                description={service.description}
                icon={service.icon}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
