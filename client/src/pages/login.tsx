import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/components/theme-provider";
import { Moon, Sun } from "lucide-react";
import { SiDiscord } from "react-icons/si";

export default function LoginPage() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [demoUsername, setDemoUsername] = useState("");

  const handleDiscordLogin = async () => {
    setIsLoading(true);
    const mockDiscordId = `discord_${Date.now()}`;
    const mockUsername = demoUsername || "مستخدم";
    await login(mockDiscordId, mockUsername);
    setLocation("/");
    setIsLoading(false);
  };

  const handleAdminDemo = async () => {
    setIsLoading(true);
    await login("admin_demo", "المسؤول");
    setLocation("/");
    setIsLoading(false);
  };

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
          <div className="space-y-2">
            <Label htmlFor="username">اسم المستخدم (اختياري)</Label>
            <Input
              id="username"
              placeholder="أدخل اسمك"
              value={demoUsername}
              onChange={(e) => setDemoUsername(e.target.value)}
              data-testid="input-username"
            />
          </div>

          <Button
            className="w-full gap-2 bg-[#5865F2] hover:bg-[#4752C4]"
            onClick={handleDiscordLogin}
            disabled={isLoading}
            data-testid="button-discord-login"
          >
            <SiDiscord className="h-5 w-5" />
            تسجيل الدخول عبر Discord
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">أو</span>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full"
            onClick={handleAdminDemo}
            disabled={isLoading}
            data-testid="button-admin-demo"
          >
            الدخول كمسؤول (تجريبي)
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            بتسجيل الدخول، أنت توافق على شروط الاستخدام وسياسة الخصوصية
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
