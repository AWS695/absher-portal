import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { idCardRequestSchema, idRequestTypes, type IdCardRequestData } from "@shared/schema";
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

export function IdCardRequestForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<IdCardRequestData>({
    resolver: zodResolver(idCardRequestSchema),
    defaultValues: {
      discordUsername: "",
      fullName: "",
      birthDate: "",
      birthPlace: "",
      currentIdNumber: "",
      requestType: undefined,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: IdCardRequestData) => {
      return apiRequest("POST", "/api/requests", {
        type: "id_card_request",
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

  const onSubmit = (data: IdCardRequestData) => {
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
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>الاسم الكامل</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل اسمك الكامل"
                  {...field}
                  data-testid="input-full-name"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="birthDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>تاريخ الميلاد</FormLabel>
              <FormControl>
                <Input
                  type="date"
                  {...field}
                  data-testid="input-birth-date"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="birthPlace"
          render={({ field }) => (
            <FormItem>
              <FormLabel>مكان الميلاد</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل مكان الميلاد"
                  {...field}
                  data-testid="input-birth-place"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="currentIdNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>رقم الهوية الحالي (إن وجد)</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل رقم الهوية الحالي إن وجد"
                  {...field}
                  data-testid="input-current-id"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="requestType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>نوع الطلب</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-request-type">
                    <SelectValue placeholder="اختر نوع الطلب" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {idRequestTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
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
