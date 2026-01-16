import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { vehicleRegistrationSchema, type VehicleRegistrationData } from "@shared/schema";
import { Button } from "@/components/ui/button";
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
import { Loader2 } from "lucide-react";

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

  const onSubmit = (data: VehicleRegistrationData) => {
    mutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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

        <div className="flex gap-4 pt-4">
          <Button
            type="submit"
            className="flex-1"
            disabled={mutation.isPending}
            data-testid="button-submit"
          >
            {mutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            إرسال الطلب
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setLocation("/services")}
            data-testid="button-cancel"
          >
            إلغاء
          </Button>
        </div>
      </form>
    </Form>
  );
}
