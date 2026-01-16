import { useParams, useLocation } from "wouter";
import { MainLayout } from "@/components/layout/main-layout";
import { VehicleTransferForm } from "@/components/forms/vehicle-transfer-form";
import { RemoveReservationForm } from "@/components/forms/remove-reservation-form";
import { DrivingLicenseForm } from "@/components/forms/driving-license-form";
import { ViolationCertificateForm } from "@/components/forms/violation-certificate-form";
import { serviceTypes } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Car, FileX, CreditCard, FileWarning, LucideIcon } from "lucide-react";
import { Link } from "wouter";

const iconMap: Record<string, LucideIcon> = {
  Car,
  FileX,
  CreditCard,
  FileWarning,
};

const formComponents: Record<string, React.ComponentType> = {
  vehicle_transfer: VehicleTransferForm,
  remove_reservation: RemoveReservationForm,
  driving_license: DrivingLicenseForm,
  violation_certificate: ViolationCertificateForm,
};

export default function ServiceFormPage() {
  const { serviceId } = useParams<{ serviceId: string }>();
  const [, setLocation] = useLocation();

  const service = serviceTypes.find((s) => s.id === serviceId);
  const FormComponent = serviceId ? formComponents[serviceId] : null;

  if (!service || !FormComponent) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <h2 className="text-2xl font-bold">الخدمة غير موجودة</h2>
          <p className="mt-2 text-muted-foreground">
            لم يتم العثور على الخدمة المطلوبة
          </p>
          <Link href="/services">
            <Button className="mt-4">العودة للخدمات</Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const IconComponent = iconMap[service.icon] || Car;

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1 px-2">
              <ArrowRight className="h-4 w-4" />
              الرئيسية
            </Button>
          </Link>
          <span>/</span>
          <Link href="/services">
            <Button variant="ghost" size="sm" className="px-2">
              الخدمات
            </Button>
          </Link>
          <span>/</span>
          <span className="text-foreground">{service.title}</span>
        </div>

        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <IconComponent className="h-7 w-7" />
              </div>
              <div>
                <CardTitle className="text-xl" data-testid="text-form-title">
                  {service.title}
                </CardTitle>
                <CardDescription>{service.description}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <FormComponent />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
