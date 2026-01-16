import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { removeServiceSuspensionSchema, suspensionTypes, type RemoveServiceSuspensionData } from "@shared/schema";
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

export function RemoveServiceSuspensionForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<RemoveServiceSuspensionData>({
    resolver: zodResolver(removeServiceSuspensionSchema),
    defaultValues: {
      discordUsername: "",
      nationalId: "",
      suspensionType: "",
      suspensionReason: "",
      requestReason: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: RemoveServiceSuspensionData) => {
      return apiRequest("POST", "/api/requests", {
        type: "remove_service_suspension",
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

  const onSubmit = (data: RemoveServiceSuspensionData) => {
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
          name="suspensionType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>نوع الإيقاف</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-suspension-type">
                    <SelectValue placeholder="اختر نوع الإيقاف" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {suspensionTypes.map((type) => (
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

        <FormField
          control={form.control}
          name="suspensionReason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>سبب الإيقاف</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل سبب الإيقاف"
                  {...field}
                  data-testid="input-suspension-reason"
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
              <FormLabel>سبب طلب إزالة الإيقاف</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="اشرح سبب طلب إزالة إيقاف الخدمات بالتفصيل"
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
