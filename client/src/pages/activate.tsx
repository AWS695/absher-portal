import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, Eye, EyeOff, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const activateSchema = z.object({
  username: z.string().min(2, "اسم المستخدم مطلوب"),
  password: z.string().min(6, "كلمة المرور مطلوبة"),
  activationToken: z.string().min(1, "رمز التفعيل مطلوب"),
});

type ActivateFormData = z.infer<typeof activateSchema>;

export default function Activate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [activationSuccess, setActivationSuccess] = useState(false);

  // Get username from URL query params
  const urlParams = new URLSearchParams(window.location.search);
  const usernameFromUrl = urlParams.get("username") || "";

  const form = useForm<ActivateFormData>({
    resolver: zodResolver(activateSchema),
    defaultValues: {
      username: usernameFromUrl,
      password: "",
      activationToken: "",
    },
  });

  useEffect(() => {
    if (usernameFromUrl) {
      form.setValue("username", usernameFromUrl);
    }
  }, [usernameFromUrl, form]);

  async function onSubmit(data: ActivateFormData) {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/activate", data);
      const result = await response.json();
      
      if (result.success) {
        setActivationSuccess(true);
        toast({
          title: "تم تفعيل الحساب",
          description: "تم تفعيل حسابك بنجاح، سيتم توجيهك للصفحة الرئيسية",
        });
        setTimeout(() => {
          setLocation("/");
        }, 2000);
      }
    } catch (error: any) {
      const errorMessage = error.message || "حدث خطأ أثناء التفعيل";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  if (activationSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background" dir="rtl">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-xl">تم تفعيل الحساب بنجاح</CardTitle>
            <CardDescription>
              جاري توجيهك للصفحة الرئيسية...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background" dir="rtl">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-xl">تفعيل الحساب</CardTitle>
          <CardDescription>
            أدخل رمز التفعيل وكلمة المرور لتفعيل حسابك
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>اسم المستخدم</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="أدخل اسم المستخدم"
                        {...field}
                        dir="ltr"
                        data-testid="input-username"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="activationToken"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>رمز التفعيل</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="أدخل رمز التفعيل"
                        {...field}
                        dir="ltr"
                        className="text-center font-mono text-lg tracking-widest"
                        data-testid="input-activation-token"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>كلمة المرور</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="أدخل كلمة المرور"
                          {...field}
                          data-testid="input-password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute left-1 top-1/2 -translate-y-1/2 h-7 w-7"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
                data-testid="button-activate"
              >
                {isLoading ? "جاري التفعيل..." : "تفعيل الحساب"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-muted-foreground">
              لم تحصل على رمز التفعيل؟{" "}
              <Button variant="ghost" className="p-0 h-auto" onClick={() => setLocation("/register")} data-testid="link-register">
                إنشاء حساب جديد
              </Button>
            </p>
            <p className="text-sm text-muted-foreground">
              <Button variant="ghost" className="p-0 h-auto" onClick={() => setLocation("/login")} data-testid="link-login">
                العودة لتسجيل الدخول
              </Button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
