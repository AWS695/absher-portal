import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { violationCertificateSchema, violationTypes, type ViolationCertificateData } from "@shared/schema";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Loader2 } from "lucide-react";

export function ViolationCertificateForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<ViolationCertificateData>({
    resolver: zodResolver(violationCertificateSchema),
    defaultValues: {
      violationNumber: "",
      violationDate: "",
      violationType: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: ViolationCertificateData) => {
      return apiRequest("POST", "/api/requests", {
        type: "violation_certificate",
        data: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "تم إرسال الطلب بنجاح",
        description: "طلبك في انتظار المراجعة",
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

  const onSubmit = (data: ViolationCertificateData) => {
    mutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="violationNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>رقم المخالفة</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل رقم المخالفة"
                  {...field}
                  data-testid="input-violation-number"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="violationDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>تاريخ المخالفة</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  {...field}
                  data-testid="input-violation-date"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="violationType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>نوع المخالفة</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-violation-type">
                    <SelectValue placeholder="اختر نوع المخالفة" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {violationTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
