import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { vehicleRegistrationSchema, type VehicleRegistrationData } from "@shared/schema";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { MultiStepForm, type FormStep } from "./multi-step-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Car, CheckCircle } from "lucide-react";

const formSteps: FormStep[] = [
  { id: "personal", title: "البيانات الشخصية", fields: ["discordUsername", "nationalId"] },
  { id: "vehicle", title: "بيانات المركبة", fields: ["vehicleType", "vehicleModel", "vehicleYear", "chassisNumber"] },
  { id: "confirm", title: "التأكيد", fields: [] },
];

export function VehicleRegistrationForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<VehicleRegistrationData>({
    resolver: zodResolver(vehicleRegistrationSchema),
    defaultValues: {
      discordUsername: "",
      nationalId: "",
      vehicleType: "",
      vehicleModel: "",
      vehicleYear: "",
      chassisNumber: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: VehicleRegistrationData) => {
      return apiRequest("POST", "/api/requests", {
        type: "vehicle_registration",
        data: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "تم إرسال الطلب بنجاح",
        description: "سيتم مراجعة طلبك في أقرب وقت",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/requests"] });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "حدث خطأ",
        description: "فشل في إرسال الطلب، يرجى المحاولة مرة أخرى",
        variant: "destructive",
      });
    },
  });

  const validateStep = async (stepIndex: number): Promise<boolean> => {
    const step = formSteps[stepIndex];
    const result = await form.trigger(step.fields as (keyof VehicleRegistrationData)[]);
    return result;
  };

  const onSubmit = () => {
    const data = form.getValues();
    mutation.mutate(data);
  };

  const values = form.watch();

  return (
    <Form {...form}>
      <MultiStepForm
        steps={formSteps}
        onSubmit={onSubmit}
        isSubmitting={mutation.isPending}
        onValidateStep={validateStep}
        onCancel={() => setLocation("/services")}
      >
        {/* Step 1: Personal Information */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-primary mb-4">
            <User className="h-5 w-5" />
            <h3 className="font-semibold">البيانات الشخصية</h3>
          </div>
          
          <FormField
            control={form.control}
            name="discordUsername"
            render={({ field }) => (
              <FormItem>
                <FormLabel>يوزر الديسكورد</FormLabel>
                <FormControl>
                  <Input
                    placeholder="أدخل يوزر الديسكورد"
                    {...field}
                    dir="ltr"
                    data-testid="input-discord-username"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="nationalId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>رقم الهوية</FormLabel>
                <FormControl>
                  <Input
                    placeholder="أدخل رقم الهوية الوطنية"
                    {...field}
                    data-testid="input-national-id"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Step 2: Vehicle Information */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-primary mb-4">
            <Car className="h-5 w-5" />
            <h3 className="font-semibold">بيانات المركبة</h3>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="vehicleType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نوع المركبة</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="مثال: سيارة، شاحنة، دراجة نارية"
                      {...field}
                      data-testid="input-vehicle-type"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="vehicleModel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>موديل المركبة</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="مثال: تويوتا كامري"
                      {...field}
                      data-testid="input-vehicle-model"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="vehicleYear"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>سنة الصنع</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="مثال: 2024"
                      {...field}
                      data-testid="input-vehicle-year"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="chassisNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>رقم الهيكل</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="أدخل رقم الهيكل (VIN)"
                      {...field}
                      dir="ltr"
                      data-testid="input-chassis-number"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Step 3: Confirmation */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-primary mb-4">
            <CheckCircle className="h-5 w-5" />
            <h3 className="font-semibold">مراجعة البيانات</h3>
          </div>
          
          <p className="text-muted-foreground text-sm mb-4">
            يرجى مراجعة البيانات قبل إرسال الطلب
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <User className="h-4 w-4" />
                  البيانات الشخصية
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">يوزر الديسكورد:</span>
                  <span className="font-medium" dir="ltr">{values.discordUsername || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">رقم الهوية:</span>
                  <span className="font-medium">{values.nationalId || "-"}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Car className="h-4 w-4" />
                  بيانات المركبة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">نوع المركبة:</span>
                  <span className="font-medium">{values.vehicleType || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الموديل:</span>
                  <span className="font-medium">{values.vehicleModel || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">سنة الصنع:</span>
                  <span className="font-medium">{values.vehicleYear || "-"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">رقم الهيكل:</span>
                  <span className="font-medium" dir="ltr">{values.chassisNumber || "-"}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </MultiStepForm>
    </Form>
  );
}
