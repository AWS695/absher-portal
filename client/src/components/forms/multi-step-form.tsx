import { useState, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, ChevronLeft, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormStep {
  id: string;
  title: string;
  fields: string[];
}

interface MultiStepFormProps {
  steps: FormStep[];
  children: ReactNode[];
  onSubmit: () => void;
  isSubmitting?: boolean;
  onValidateStep?: (stepIndex: number) => Promise<boolean> | boolean;
  onCancel?: () => void;
}

export function MultiStepForm({
  steps,
  children,
  onSubmit,
  isSubmitting = false,
  onValidateStep,
  onCancel,
}: MultiStepFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;
  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleNext = async () => {
    if (onValidateStep) {
      const isValid = await onValidateStep(currentStep);
      if (!isValid) return;
    }
    
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }
    
    if (isLastStep) {
      onSubmit();
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const goToStep = (index: number) => {
    if (index < currentStep || completedSteps.includes(index - 1) || index === 0) {
      setCurrentStep(index);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>الخطوة {currentStep + 1} من {steps.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isComplete = completedSteps.includes(index);
          const isAccessible = index < currentStep || completedSteps.includes(index - 1) || index === 0;
          
          return (
            <button
              key={step.id}
              onClick={() => goToStep(index)}
              disabled={!isAccessible}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap",
                isActive && "bg-primary text-primary-foreground",
                !isActive && isComplete && "bg-primary/10 text-primary hover:bg-primary/20",
                !isActive && !isComplete && isAccessible && "bg-muted hover:bg-muted/80",
                !isActive && !isComplete && !isAccessible && "bg-muted/50 text-muted-foreground cursor-not-allowed"
              )}
              data-testid={`step-${step.id}`}
            >
              <span className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                isActive && "bg-white/20",
                !isActive && isComplete && "bg-primary text-white",
                !isActive && !isComplete && "bg-muted-foreground/20"
              )}>
                {isComplete ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              <span className="hidden sm:inline">{step.title}</span>
            </button>
          );
        })}
      </div>

      <div className="min-h-[200px]">
        {children[currentStep]}
      </div>

      <div className="flex items-center justify-between gap-4 border-t pt-6">
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handlePrev}
            disabled={isFirstStep || isSubmitting}
            className="gap-2"
            data-testid="button-prev-step"
          >
            <ChevronRight className="h-4 w-4" />
            السابق
          </Button>
          {onCancel && (
            <Button
              type="button"
              variant="ghost"
              onClick={onCancel}
              disabled={isSubmitting}
              data-testid="button-cancel"
            >
              إلغاء
            </Button>
          )}
        </div>
        <Button
          type="button"
          onClick={handleNext}
          disabled={isSubmitting}
          className="gap-2"
          data-testid={isLastStep ? "button-submit" : "button-next-step"}
        >
          {isLastStep ? "إرسال الطلب" : "التالي"}
          {!isLastStep && <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}
