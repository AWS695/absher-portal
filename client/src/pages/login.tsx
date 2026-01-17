import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun, Loader2, Shield, Lock, User2, Zap, Globe, CheckCircle2, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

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
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentFeature, setCurrentFeature] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setIsLoading(true);
    try {
      await login(username.trim());
      setLocation("/");
    } catch (error) {
      toast({
        title: "خطأ في تسجيل الدخول",
        description: "الرجاء المحاولة مرة أخرى",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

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
            <CardHeader className="text-center pb-2">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", duration: 0.6 }}
                className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-600 lg:hidden shadow-lg shadow-primary/30"
              >
                <span className="text-3xl font-bold text-primary-foreground">أ</span>
              </motion.div>
              <CardTitle className="text-2xl" data-testid="text-login-title">مرحباً بك</CardTitle>
              <CardDescription className="text-base">
                سجّل دخولك للوصول إلى خدماتك
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-sm font-medium">اسم المستخدم</Label>
                  <div className="relative">
                    <User2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      id="username"
                      type="text"
                      placeholder="أدخل اسم المستخدم"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="pr-10 h-12 text-base"
                      dir="ltr"
                      data-testid="input-username"
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base gap-2 shadow-lg shadow-primary/20"
                  disabled={isLoading || !username.trim()}
                  data-testid="button-login"
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      تسجيل الدخول
                      <ArrowLeft className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-8 space-y-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">مميزات المنصة</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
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
