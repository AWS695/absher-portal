import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { MainLayout } from "@/components/layout/main-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { DigitalIdCard } from "@shared/schema";
import QRCode from "qrcode";
import { ShieldCheck, Share2 } from "lucide-react";
import sealImage from "@/assets/seal.webp";

export default function WalletPage() {
  const { toast } = useToast();
  const [qrMap, setQrMap] = useState<Record<string, string>>({});

  const { data: cards = [], isLoading } = useQuery<DigitalIdCard[]>({
    queryKey: ["/api/wallet/cards"],
  });

  const shareMutation = useMutation({
    mutationFn: async (cardId: string) => {
      const res = await apiRequest("POST", `/api/wallet/cards/${cardId}/share`, {});
      return res.json();
    },
    onSuccess: async (data: { shareUrl: string }, cardId) => {
      const fullUrl = `${window.location.origin}${data.shareUrl}`;
      const qr = await QRCode.toDataURL(fullUrl, { margin: 1, width: 220 });
      setQrMap((prev) => ({ ...prev, [cardId]: qr }));
      toast({
        title: "تم إنشاء رابط المشاركة",
        description: "يمكنك مشاركة QR المؤقت أو فتح الرابط",
      });
    },
    onError: () => {
      toast({
        title: "تعذر إنشاء رابط المشاركة",
        description: "حاول مرة أخرى بعد قليل",
        variant: "destructive",
      });
    },
  });

  const getCardLabel = (type: string) =>
    type === "driving_license" ? "رخصة قيادة رقمية" : "هوية وطنية رقمية";

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold">المحفظة الحكومية الرقمية</h1>
            <p className="text-sm text-muted-foreground">بطاقات رسمية تجريبية للعرض والتحقق الداخلي</p>
          </div>
          <Badge variant="secondary" className="gap-2">
            <ShieldCheck className="h-4 w-4" />
            مصادق عليها
          </Badge>
        </div>

        {cards.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              لا توجد بطاقات رقمية حتى الآن. سيتم إنشاء البطاقة بعد اعتماد الطلب.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {cards.map((card) => (
              <Card key={card.id} className="overflow-hidden">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-800 to-emerald-900 text-white">
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute -left-8 -top-8 h-40 w-40 rounded-full border-2 border-white/40" />
                      <div className="absolute -right-10 bottom-6 h-48 w-48 rounded-full border-2 border-white/20" />
                    </div>
                    <img
                      src={sealImage}
                      alt="ختم رسمي"
                      className="absolute left-6 top-6 h-20 w-20 opacity-15"
                    />

                    <div className="relative p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs uppercase tracking-widest text-white/70">وزارة الداخلية</p>
                          <h2 className="text-lg font-semibold">{getCardLabel(card.type)}</h2>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50">
                          <span className="text-xl font-bold">أ</span>
                        </div>
                      </div>

                      <div className="mt-5 grid grid-cols-[72px_1fr] gap-4 items-center">
                        <div className="h-20 w-16 overflow-hidden rounded-md border border-white/40 bg-white/10">
                          {card.photoAttachmentId ? (
                            <img
                              src={`/api/attachments/${card.photoAttachmentId}/preview`}
                              alt="صورة الهوية"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs text-white/60">
                              بدون صورة
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <div>
                            <p className="text-xs text-white/70">الاسم الكامل</p>
                            <p className="text-sm font-semibold">{card.fullName}</p>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-white/70">
                            <span>رقم الهوية: {card.idNumber}</span>
                            <span>الحالة: {card.status === "active" ? "سارية" : "غير سارية"}</span>
                          </div>
                          <div className="flex items-center gap-4 text-[11px] text-white/70">
                            <span>الإصدار: {new Date(card.issueDate).toLocaleDateString("ar-SA")}</span>
                            <span>الانتهاء: {new Date(card.expiresAt).toLocaleDateString("ar-SA")}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-2 left-3 text-[10px] text-white/60">
                      نسخة تجريبية - غير صالحة للاستخدام الرسمي
                    </div>
                    <div className="absolute right-3 bottom-2 text-[10px] text-white/60">
                      ID: {card.id.slice(0, 8).toUpperCase()}
                    </div>
                    <div className="absolute top-10 right-8 rotate-[-12deg] text-4xl font-black text-white/10">
                      DEMO
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        onClick={() => shareMutation.mutate(card.id)}
                        disabled={shareMutation.isPending}
                      >
                        <Share2 className="h-4 w-4" />
                        إنشاء QR مؤقت
                      </Button>
                    </div>

                    {qrMap[card.id] && (
                      <div className="mt-4 rounded-lg border p-3 text-center">
                        <img src={qrMap[card.id]} alt="QR" className="mx-auto" />
                        <p className="mt-2 text-xs text-muted-foreground">صالح لمدة 10 دقائق</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
