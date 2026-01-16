import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { vehicleTransferSchema, type VehicleTransferData } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Loader2, Upload } from "lucide-react";

export function VehicleTransferForm() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [files, setFiles] = useState<string[]>([]);

  const form = useForm<VehicleTransferData>({
    resolver: zodResolver(vehicleTransferSchema),
    defaultValues: {
      discordUsername: "",
      nationalId: "",
      vehicleNumber: "",
      newOwnerName: "",
      newOwnerNationalId: "",
      documents: [],
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: VehicleTransferData) => {
      return apiRequest("POST", "/api/requests", {
        type: "vehicle_transfer",
        data: JSON.stringify({ ...data, documents: files }),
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

  const onSubmit = (data: VehicleTransferData) => {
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
          name="newOwnerName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>اسم المالك الجديد</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل اسم المالك الجديد بالكامل"
                  {...field}
                  data-testid="input-new-owner"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="newOwnerNationalId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>رقم هوية المالك الجديد</FormLabel>
              <FormControl>
                <Input
                  placeholder="أدخل رقم هوية المالك الجديد"
                  {...field}
                  data-testid="input-new-owner-id"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          <Label>إرفاق المستندات</Label>
          <div className="rounded-lg border-2 border-dashed p-6 text-center transition-colors hover:border-primary/50">
            <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm text-muted-foreground">
              اسحب الملفات هنا أو اضغط للتحميل
            </p>
            <p className="text-xs text-muted-foreground">
              صورة الهوية، شهادة المبايعة (PDF, JPG, PNG)
            </p>
            <Input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png"
              className="mt-2"
              onChange={(e) => {
                const fileNames = Array.from(e.target.files || []).map(f => f.name);
                setFiles(fileNames);
              }}
              data-testid="input-documents"
            />
          </div>
          {files.length > 0 && (
            <p className="text-sm text-muted-foreground">
              الملفات المرفقة: {files.join("، ")}
            </p>
          )}
        </div>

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
