import { Link } from "wouter";
import { Car, CarFront, ArrowLeftRight, Banknote, IdCard, CreditCard, ShieldOff, LucideIcon } from "lucide-react";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const iconMap: Record<string, LucideIcon> = {
  Car,
  CarFront,
  ArrowLeftRight,
  Banknote,
  IdCard,
  CreditCard,
  ShieldOff,
};

interface ServiceCardProps {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export function ServiceCard({ id, title, description, icon }: ServiceCardProps) {
  const IconComponent = iconMap[icon] || Car;

  return (
    <Card className="group transition-all duration-300 hover-elevate" data-testid={`card-service-${id}`}>
      <CardHeader className="flex flex-row items-start gap-4 pb-2">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
          <IconComponent className="h-7 w-7" />
        </div>
        <div className="flex-1">
          <CardTitle className="text-lg leading-tight">{title}</CardTitle>
          <CardDescription className="mt-1 line-clamp-2">{description}</CardDescription>
        </div>
      </CardHeader>
      <CardFooter className="pt-4">
        <Link href={`/service/${id}`} className="w-full">
          <Button className="w-full" data-testid={`button-apply-${id}`}>
            تقديم الطلب
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
