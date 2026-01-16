import { useParams } from "wouter";
import { MainLayout } from "@/components/layout/main-layout";
import { VehicleRegistrationForm } from "@/components/forms/vehicle-registration-form";
import { RemoveVehicleHoldForm } from "@/components/forms/remove-vehicle-hold-form";
import { VehicleTransferForm } from "@/components/forms/vehicle-transfer-form";
import { PayViolationsForm } from "@/components/forms/pay-violations-form";
import { IdCardRequestForm } from "@/components/forms/id-card-request-form";
import { DrivingLicenseForm } from "@/components/forms/driving-license-form";
import { RemoveServiceSuspensionForm } from "@/components/forms/remove-service-suspension-form";
import { serviceTypes } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Car, CarFront, ArrowLeftRight, Banknote, IdCard, CreditCard, ShieldOff, LucideIcon } from "lucide-react";
import { Link } from "wouter";

const iconMap: Record<string, LucideIcon> = {
  Car,
  CarFront,
  ArrowLeftRight,
  Banknote,
  IdCard,
  CreditCard,
  ShieldOff,
};

const formComponents: Record<string, React.ComponentType> = {
  vehicle_registration: VehicleRegistrationForm,
  remove_vehicle_hold: RemoveVehicleHoldForm,
  vehicle_transfer: VehicleTransferForm,
  pay_violations: PayViolationsForm,
  id_card_request: IdCardRequestForm,
  driving_license: DrivingLicenseForm,
  remove_service_suspension: RemoveServiceSuspensionForm,
};

export default function ServiceFormPage() {
  const { serviceId } = useParams<{ serviceId: string }>();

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
