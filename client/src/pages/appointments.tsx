import { useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  CalendarDays, 
  Clock, 
  Plus, 
  X, 
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { format, isBefore, startOfDay } from "date-fns";
import { ar } from "date-fns/locale";
import { serviceTypes } from "@shared/schema";
import type { Appointment } from "@shared/schema";

export default function AppointmentsPage() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [selectedService, setSelectedService] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const { data: appointments = [], isLoading } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
  });

  const { data: availableSlots, isLoading: slotsLoading } = useQuery<{
    availableSlots: string[];
    bookedSlots: string[];
  }>({
    queryKey: ["/api/appointments/available", selectedDate?.toISOString()],
    enabled: !!selectedDate,
    queryFn: async () => {
      const response = await fetch(`/api/appointments/available/${selectedDate?.toISOString()}`);
      if (!response.ok) throw new Error("Failed to fetch slots");
      return response.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/appointments", {
        serviceType: selectedService,
        date: selectedDate?.toISOString(),
        timeSlot: selectedSlot,
        notes: notes || null,
      });
    },
    onSuccess: () => {
      toast({
        title: "تم حجز الموعد بنجاح",
        description: "سيتم إشعارك قبل الموعد",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      setIsBookingOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "فشل في حجز الموعد",
        description: "يرجى المحاولة مرة أخرى",
        variant: "destructive",
      });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/appointments/${id}/cancel`, {});
    },
    onSuccess: () => {
      toast({
        title: "تم إلغاء الموعد",
        description: "تم إلغاء الموعد بنجاح",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
    },
    onError: () => {
      toast({
        title: "فشل في إلغاء الموعد",
        description: "يرجى المحاولة مرة أخرى",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedDate(undefined);
    setSelectedSlot("");
    setSelectedService("");
    setNotes("");
  };

  const getServiceTitle = (type: string) => {
    return serviceTypes.find((s) => s.id === type)?.title || type;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400">مجدول</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400">مكتمل</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400">ملغي</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const upcomingAppointments = appointments.filter(
    (a) => a.status === "scheduled" && new Date(a.date) >= startOfDay(new Date())
  );

  const pastAppointments = appointments.filter(
    (a) => a.status !== "scheduled" || new Date(a.date) < startOfDay(new Date())
  );

  const isDateDisabled = (date: Date) => {
    return isBefore(date, startOfDay(new Date())) || date.getDay() === 5;
  };

  return (
    <MainLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-appointments-title">المواعيد</h1>
            <p className="mt-1 text-muted-foreground">
              حجز وإدارة مواعيد الخدمات الحكومية
            </p>
          </div>
          <Button onClick={() => setIsBookingOpen(true)} className="gap-2" data-testid="button-book-appointment">
            <Plus className="h-4 w-4" />
            حجز موعد جديد
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upcoming Appointments */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" />
                <CardTitle>المواعيد القادمة</CardTitle>
              </div>
              <CardDescription>المواعيد المجدولة لديك</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : upcomingAppointments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                  <CalendarDays className="h-12 w-12 mb-2 opacity-50" />
                  <p>لا توجد مواعيد قادمة</p>
                  <Button 
                    variant="ghost" 
                    onClick={() => setIsBookingOpen(true)}
                    className="mt-2"
                  >
                    احجز موعد الآن
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingAppointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex items-center justify-between gap-4 rounded-lg border p-4"
                      data-testid={`appointment-${appointment.id}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <CalendarDays className="h-6 w-6" />
                        </div>
                        <div>
                          <p className="font-medium">{getServiceTitle(appointment.serviceType)}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>{format(new Date(appointment.date), "EEEE dd MMMM yyyy", { locale: ar })}</span>
                            <span>-</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {appointment.timeSlot}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(appointment.status)}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => cancelMutation.mutate(appointment.id)}
                          disabled={cancelMutation.isPending}
                          data-testid={`button-cancel-${appointment.id}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Calendar Preview */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                <CardTitle>التقويم</CardTitle>
              </div>
              <CardDescription>عرض المواعيد في التقويم</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  setSelectedDate(date);
                  if (date) setIsBookingOpen(true);
                }}
                disabled={isDateDisabled}
                className="rounded-md border"
              />
            </CardContent>
          </Card>
        </div>

        {/* Past Appointments */}
        {pastAppointments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>سجل المواعيد السابقة</CardTitle>
              <CardDescription>المواعيد المكتملة أو الملغاة</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pastAppointments.slice(0, 5).map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex items-center justify-between gap-4 rounded-lg bg-muted/50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        {appointment.status === "completed" ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{getServiceTitle(appointment.serviceType)}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(appointment.date), "dd MMMM yyyy", { locale: ar })} - {appointment.timeSlot}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(appointment.status)}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Booking Dialog */}
      <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>حجز موعد جديد</DialogTitle>
            <DialogDescription>
              اختر الخدمة والتاريخ والوقت المناسب
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">نوع الخدمة</label>
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger data-testid="select-service-type">
                  <SelectValue placeholder="اختر الخدمة" />
                </SelectTrigger>
                <SelectContent>
                  {serviceTypes.map((service) => (
                    <SelectItem key={service.id} value={service.id}>
                      {service.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">التاريخ</label>
              <div className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={isDateDisabled}
                  className="rounded-md border"
                />
              </div>
            </div>

            {selectedDate && (
              <div className="space-y-2">
                <label className="text-sm font-medium">الوقت</label>
                {slotsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {availableSlots?.availableSlots.map((slot) => (
                      <Button
                        key={slot}
                        type="button"
                        variant={selectedSlot === slot ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedSlot(slot)}
                        data-testid={`slot-${slot}`}
                      >
                        {slot}
                      </Button>
                    ))}
                    {availableSlots?.availableSlots.length === 0 && (
                      <p className="col-span-4 text-center text-sm text-muted-foreground py-4">
                        لا توجد مواعيد متاحة في هذا اليوم
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">ملاحظات (اختياري)</label>
              <Textarea
                placeholder="أضف أي ملاحظات..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                data-testid="input-notes"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBookingOpen(false)}>
              إلغاء
            </Button>
            <Button
              onClick={() => createMutation.mutate()}
              disabled={!selectedService || !selectedDate || !selectedSlot || createMutation.isPending}
              data-testid="button-confirm-booking"
            >
              {createMutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              تأكيد الحجز
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
