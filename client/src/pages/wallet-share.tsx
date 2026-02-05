import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/main-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function WalletSharePage() {
  const { token } = useParams<{ token: string }>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["/api/wallet/share", token],
    enabled: !!token,
    queryFn: async () => {
      const res = await fetch(`/api/wallet/share/${token}`);
      if (!res.ok) {
        throw new Error("Share token invalid");
      }
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </MainLayout>
    );
  }

  if (isError || !data) {
    return (
      <MainLayout>
        <Card className="mx-auto max-w-md">
          <CardContent className="py-10 text-center text-muted-foreground">
            رابط المشاركة غير صالح أو منتهي.
          </CardContent>
        </Card>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{data.type === "driving_license" ? "رخصة قيادة رقمية" : "هوية رقمية"}</span>
              <Badge variant="secondary">مشاركة مؤقتة</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">الاسم الكامل</p>
              <p className="font-medium">{data.fullName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">رقم الهوية</p>
              <p className="font-medium">{data.idNumber}</p>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>الإصدار: {new Date(data.issueDate).toLocaleDateString("ar-SA")}</span>
              <span>الانتهاء: {new Date(data.expiresAt).toLocaleDateString("ar-SA")}</span>
            </div>
            <Link href="/">
              <Button className="w-full" variant="outline">العودة للرئيسية</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
