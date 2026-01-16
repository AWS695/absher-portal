import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun, Loader2 } from "lucide-react";
import { SiDiscord } from "react-icons/si";

export default function LoginPage() {
  const { loginWithDiscord } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 p-4">
      <div className="absolute left-4 top-4">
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

      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
            <span className="text-2xl font-bold text-primary-foreground">أ</span>
          </div>
          <CardTitle className="text-2xl" data-testid="text-login-title">أبشر</CardTitle>
          <CardDescription>
            منصة الخدمات الحكومية الإلكترونية
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            className="w-full gap-2 bg-[#5865F2] hover:bg-[#4752C4]"
            onClick={loginWithDiscord}
            data-testid="button-discord-login"
          >
            <SiDiscord className="h-5 w-5" />
            تسجيل الدخول عبر Discord
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            يجب تسجيل الدخول بحساب Discord للوصول إلى الخدمات
          </p>

          <p className="text-center text-xs text-muted-foreground">
            بتسجيل الدخول، أنت توافق على شروط الاستخدام وسياسة الخصوصية
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
