import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { removeReservationSchema, type RemoveReservationData } from "@shared/schema";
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

export function RemoveReservationForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<RemoveReservationData>({
    resolver: zodResolver(removeReservationSchema),
    defaultValues: {
      reservationNumber: "",
      requestNumber: "",
      reason: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: RemoveReservationData) => {
      return apiRequest("POST", "/api/requests", {
        type: "remove_reservation",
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

  const onSubmit = (data: RemoveReservationData) => {
    mutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="reservationNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>رقم الحجز</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل رقم الحجز"
                  {...field}
                  data-testid="input-reservation-number"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="requestNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>رقم الطلب</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل رقم الطلب"
                  {...field}
                  data-testid="input-request-number"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>سبب إزالة الحجز</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="اشرح سبب طلب إزالة الحجز بالتفصيل"
                  rows={4}
                  {...field}
                  data-testid="input-reason"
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
