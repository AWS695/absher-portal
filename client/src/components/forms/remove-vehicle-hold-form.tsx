import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { removeVehicleHoldSchema, type RemoveVehicleHoldData } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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

export function RemoveVehicleHoldForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<RemoveVehicleHoldData>({
    resolver: zodResolver(removeVehicleHoldSchema),
    defaultValues: {
      discordUsername: "",
      nationalId: "",
      vehicleNumber: "",
      holdReason: "",
      requestReason: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: RemoveVehicleHoldData) => {
      return apiRequest("POST", "/api/requests", {
        type: "remove_vehicle_hold",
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

  const onSubmit = (data: RemoveVehicleHoldData) => {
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
          name="vehicleNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>رقم المركبة</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل رقم لوحة المركبة"
                  {...field}
                  data-testid="input-vehicle-number"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="holdReason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>سبب الحجز</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل سبب الحجز الحالي"
                  {...field}
                  data-testid="input-hold-reason"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="requestReason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>سبب طلب إزالة الحجز</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="اشرح سبب طلب إزالة الحجز بالتفصيل"
                  rows={4}
                  {...field}
                  data-testid="input-request-reason"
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
