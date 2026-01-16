import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun, Loader2, Shield, Lock, User2 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [username, setUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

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
    <div className="min-h-screen flex">
      <div className="absolute left-4 top-4 z-10">
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          data-testid="button-theme-toggle-login"
        >
          {theme === "light" ? (
            <Moon className="h-5 w-5" />
          ) : (
            <Sun className="h-5 w-5" />
          )}
        </Button>
      </div>

      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTMwIDBMMzAgNjBNMCA2MEw2MCAwIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
        <div className="relative z-10 flex flex-col justify-center p-12 text-primary-foreground">
          <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
            <span className="text-4xl font-bold">أ</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">أبشر</h1>
          <p className="text-xl opacity-90 mb-2">منصة الخدمات الإلكترونية</p>
          <p className="text-lg opacity-70">وزارة الداخلية</p>
          
          <div className="mt-12 space-y-4">
            <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 backdrop-blur">
              <Shield className="h-6 w-6" />
              <div>
                <p className="font-semibold">آمن وموثوق</p>
                <p className="text-sm opacity-80">حماية بياناتك أولويتنا</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/10 p-4 backdrop-blur">
              <Lock className="h-6 w-6" />
              <div>
                <p className="font-semibold">خصوصية تامة</p>
                <p className="text-sm opacity-80">معلوماتك في أمان</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-background to-muted/30">
        <Card className="w-full max-w-md border-0 shadow-lg">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary lg:hidden">
              <span className="text-2xl font-bold text-primary-foreground">أ</span>
            </div>
            <CardTitle className="text-2xl" data-testid="text-login-title">تسجيل الدخول</CardTitle>
            <CardDescription>
              أدخل اسم المستخدم للوصول إلى الخدمات
            </CardDescription>
          </CardHeader>
          <CardContent>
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
                    className="pr-10"
                    dir="ltr"
                    data-testid="input-username"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || !username.trim()}
                data-testid="button-login"
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin ml-2" />
                ) : null}
                تسجيل الدخول
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-muted-foreground">
                بتسجيل الدخول، أنت توافق على شروط الاستخدام وسياسة الخصوصية
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
