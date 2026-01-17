import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun, Shield, Lock, Zap, Globe, CheckCircle2, Loader2, Eye, EyeOff, UserPlus } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { SiDiscord } from "react-icons/si";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest, queryClient } from "@/lib/queryClient";

const loginSchema = z.object({
  username: z.string().min(2, "اسم المستخدم مطلوب"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

type LoginFormData = z.infer<typeof loginSchema>;

const features = [
  {
    icon: Shield,
    title: "حماية متقدمة",
    description: "تشفير عالي المستوى لحماية بياناتك"
  },
  {
    icon: Zap,
    title: "سرعة فائقة",
    description: "إنجاز معاملاتك في دقائق"
  },
  {
    icon: Globe,
    title: "خدمة شاملة",
    description: "أكثر من 7 خدمات حكومية متكاملة"
  },
  {
    icon: Lock,
    title: "خصوصية تامة",
    description: "معلوماتك في أمان دائم"
  }
];

const stats = [
  { value: "10K+", label: "مستخدم نشط" },
  { value: "50K+", label: "طلب منجز" },
  { value: "99.9%", label: "نسبة الاستقرار" },
];

function FloatingParticle({ delay, duration, size, left, top }: { delay: number; duration: number; size: number; left: string; top: string }) {
  return (
    <motion.div
      className="absolute rounded-full bg-white/10"
      style={{ width: size, height: size, left, top }}
      animate={{
        y: [0, -30, 0],
        opacity: [0.3, 0.6, 0.3],
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    />
  );
}

export default function LoginPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [isDiscordLoading, setIsDiscordLoading] = useState(false);
  const [, setLocation] = useLocation();
  const search = useSearch();
  const { toast } = useToast();
  const [currentFeature, setCurrentFeature] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    if (user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const error = params.get("error");
    if (error) {
      const errorMessages: Record<string, string> = {
        invalid_state: "خطأ في التحقق، يرجى المحاولة مرة أخرى",
        no_code: "لم يتم الحصول على رمز التفويض",
        oauth_not_configured: "نظام Discord غير مكوّن",
        token_exchange_failed: "فشل في تبادل الرمز",
        user_info_failed: "فشل في الحصول على معلومات المستخدم",
        oauth_failed: "فشل في تسجيل الدخول عبر Discord",
        invalid_credentials: "اسم المستخدم أو كلمة المرور غير صحيحة",
        account_pending: "الحساب غير مفعل",
        account_disabled: "هذا الحساب معطل",
      };
      toast({
        title: "خطأ في تسجيل الدخول",
        description: errorMessages[error] || "حدث خطأ غير متوقع",
        variant: "destructive",
      });
    }
  }, [search, toast]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  function handleDiscordLogin() {
    setIsDiscordLoading(true);
    window.location.href = "/api/auth/discord";
  }

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/login", data);
      const result = await response.json();
      
      if (result.needsActivation) {
        toast({
          title: "الحساب غير مفعل",
          description: "يرجى تفعيل حسابك أولاً",
          variant: "destructive",
        });
        setLocation(`/activate?username=${encodeURIComponent(result.username)}`);
        return;
      }
      
      if (result.user) {
        await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        toast({
          title: "تم تسجيل الدخول",
          description: `مرحباً ${result.user.username}`,
        });
        setLocation("/");
      }
    } catch (error: any) {
      const errorMessage = error.message || "حدث خطأ أثناء تسجيل الدخول";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex relative overflow-hidden">
      <div className="absolute left-4 top-4 z-20">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          className="backdrop-blur-sm bg-background/50"
          data-testid="button-theme-toggle-login"
        >
          {theme === "light" ? (
            <Moon className="h-5 w-5" />
          ) : (
            <Sun className="h-5 w-5" />
          )}
        </Button>
      </div>

      <div className="hidden lg:flex lg:w-[55%] bg-gradient-to-br from-primary via-primary to-emerald-700 dark:from-primary dark:via-emerald-700 dark:to-emerald-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTMwIDBMMzAgNjBNMCA2MEw2MCAwIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
          
          <FloatingParticle delay={0} duration={4} size={8} left="10%" top="20%" />
          <FloatingParticle delay={0.5} duration={5} size={12} left="25%" top="60%" />
          <FloatingParticle delay={1} duration={4.5} size={6} left="40%" top="30%" />
          <FloatingParticle delay={1.5} duration={5.5} size={10} left="60%" top="70%" />
          <FloatingParticle delay={2} duration={4} size={8} left="75%" top="40%" />
          <FloatingParticle delay={2.5} duration={5} size={14} left="85%" top="15%" />
          <FloatingParticle delay={0.3} duration={6} size={6} left="15%" top="80%" />
          <FloatingParticle delay={1.8} duration={4.2} size={10} left="50%" top="50%" />
          
          <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        </div>
        
        <div className="relative z-10 flex flex-col justify-between p-12 text-primary-foreground w-full">
          <div>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-4 mb-12"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm border border-white/10 shadow-xl">
                <span className="text-3xl font-bold">أ</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold">أبشر</h1>
                <p className="text-sm opacity-80">منصة الخدمات الإلكترونية</p>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h2 className="text-4xl font-bold mb-4 leading-tight">
                خدماتك الحكومية
                <br />
                <span className="text-white/80">في مكان واحد</span>
              </h2>
              <p className="text-lg opacity-80 max-w-md">
                أنجز معاملاتك بكل سهولة وأمان. منصة متكاملة تقدم لك أفضل الخدمات الإلكترونية.
              </p>
            </motion.div>
          </div>
          
          <div className="space-y-8">
            <div className="h-32 relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentFeature}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0"
                >
                  <div className="flex items-start gap-4 rounded-2xl bg-white/10 p-6 backdrop-blur-sm border border-white/10">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20">
                      {(() => {
                        const Icon = features[currentFeature].icon;
                        return <Icon className="h-6 w-6" />;
                      })()}
                    </div>
                    <div>
                      <p className="font-semibold text-lg mb-1">{features[currentFeature].title}</p>
                      <p className="text-sm opacity-80">{features[currentFeature].description}</p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            
            <div className="flex items-center gap-2">
              {features.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentFeature(index)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentFeature ? "w-8 bg-white" : "w-2 bg-white/40"
                  }`}
                />
              ))}
            </div>
            
            <div className="flex items-center gap-8 pt-4 border-t border-white/10">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                >
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <p className="text-sm opacity-70">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-background via-background to-muted/20 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
        </div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md relative z-10"
        >
          <Card className="border shadow-2xl shadow-primary/5">
            <CardContent className="pt-8 pb-8">
              <div className="text-center mb-6">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.6 }}
                  className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-600 lg:hidden shadow-lg shadow-primary/30"
                >
                  <span className="text-3xl font-bold text-primary-foreground">أ</span>
                </motion.div>
                <h2 className="text-2xl font-bold mb-2" data-testid="text-login-title">سجّل الدخول إلى حسابك</h2>
                <p className="text-muted-foreground text-sm">
                  اختر طريقة تسجيل الدخول المفضلة لديك
                </p>
              </div>

              <Button 
                onClick={handleDiscordLogin}
                disabled={isDiscordLoading}
                className="w-full h-14 text-lg gap-3 bg-[#5865F2] hover:bg-[#4752C4] text-white mb-4"
                data-testid="button-discord-login"
              >
                {isDiscordLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <>
                    <SiDiscord className="h-6 w-6" />
                    الدخول عبر Discord
                  </>
                )}
              </Button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">أو</span>
                </div>
              </div>

              {!showPasswordForm ? (
                <div className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full gap-2"
                    onClick={() => setShowPasswordForm(true)}
                    data-testid="button-show-password-form"
                  >
                    <Lock className="h-4 w-4" />
                    الدخول باسم المستخدم وكلمة المرور
                  </Button>
                  
                  <Button 
                    variant="ghost" 
                    className="w-full gap-2"
                    onClick={() => setLocation("/register")}
                    data-testid="button-register"
                  >
                    <UserPlus className="h-4 w-4" />
                    إنشاء حساب جديد
                  </Button>
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <SiDiscord className="h-4 w-4" />
                            يوزر الديسكورد
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="أدخل يوزر الديسكورد"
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

                    <div className="flex gap-2">
                      <Button 
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => setShowPasswordForm(false)}
                      >
                        رجوع
                      </Button>
                      <Button 
                        type="submit" 
                        className="flex-1"
                        disabled={isLoading}
                        data-testid="button-login"
                      >
                        {isLoading ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          "تسجيل الدخول"
                        )}
                      </Button>
                    </div>

                    <div className="text-center">
                      <button 
                        type="button"
                        className="text-sm text-primary hover:underline"
                        onClick={() => setLocation("/register")}
                      >
                        ليس لديك حساب؟ إنشاء حساب جديد
                      </button>
                    </div>
                  </form>
                </Form>
              )}

              <div className="mt-6 grid grid-cols-2 gap-3">
                {features.slice(0, 4).map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    <span className="text-muted-foreground text-xs">{feature.title}</span>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 text-center">
                <p className="text-xs text-muted-foreground">
                  بتسجيل الدخول، أنت توافق على{" "}
                  <button className="text-primary hover:underline">شروط الاستخدام</button>
                  {" "}و{" "}
                  <button className="text-primary hover:underline">سياسة الخصوصية</button>
                </p>
              </div>
            </CardContent>
          </Card>
          
          <p className="text-center text-xs text-muted-foreground mt-6">
            وزارة الداخلية - المملكة العربية السعودية
          </p>
        </motion.div>
      </div>
    </div>
  );
}
