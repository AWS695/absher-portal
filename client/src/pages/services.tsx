import { useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { ServiceCard } from "@/components/ui/service-card";
import { serviceTypes, serviceCategories } from "@shared/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Car, IdCard, CreditCard, LayoutGrid } from "lucide-react";

const categoryIcons: Record<string, typeof Car> = {
  all: LayoutGrid,
  vehicles: Car,
  identity: IdCard,
  licenses: CreditCard,
};

export default function ServicesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredServices = serviceTypes.filter((service) => {
    const matchesSearch =
      service.title.includes(searchQuery) ||
      service.description.includes(searchQuery);
    const matchesCategory =
      activeCategory === "all" || service.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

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

        <div className="flex flex-wrap gap-2">
          {serviceCategories.map((category) => {
            const Icon = categoryIcons[category.id] || LayoutGrid;
            return (
              <Button
                key={category.id}
                variant={activeCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(category.id)}
                className="gap-2"
                data-testid={`button-category-${category.id}`}
              >
                <Icon className="h-4 w-4" />
                {category.label}
              </Button>
            );
          })}
        </div>

        {filteredServices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Search className="h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">لم يتم العثور على نتائج</h3>
            <p className="mt-1 text-muted-foreground">
              جرب البحث بكلمات مختلفة أو اختر فئة أخرى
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
