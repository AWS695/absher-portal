import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, X, Send, Bot, User, Sparkles, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  content: string;
  isBot: boolean;
  timestamp: Date;
}

const FAQ_DATA = [
  {
    keywords: ["تسجيل", "مركبة", "سيارة", "تسجل"],
    answer: "لتسجيل مركبة جديدة، اذهب لصفحة الخدمات واختر 'تسجيل المركبة'. ستحتاج لرقم الهوية، نوع المركبة، الموديل، سنة الصنع، ورقم الهيكل.",
  },
  {
    keywords: ["رخصة", "قيادة", "رخصه"],
    answer: "للحصول على رخصة قيادة، اختر خدمة 'طلب رخصة قيادة' من صفحة الخدمات. ستحتاج لتقديم رقم الهوية وتاريخ الميلاد ونوع الرخصة المطلوبة.",
  },
  {
    keywords: ["حجز", "إزالة", "ازالة", "مركبة"],
    answer: "لإزالة حجز عن مركبة، اختر خدمة 'طلب إزالة حجز مركبة' وقدم المستندات المطلوبة مع توضيح سبب طلب الإزالة.",
  },
  {
    keywords: ["هوية", "بطاقة", "استخراج"],
    answer: "لاستخراج أو تجديد بطاقة الهوية، اختر خدمة 'طلب استخراج هوية' وحدد نوع الطلب (جديد/تجديد/بدل فاقد).",
  },
  {
    keywords: ["مخالفات", "مخالفة", "تسديد", "غرامة"],
    answer: "لتسديد المخالفات، اذهب لخدمة 'تسديد مخالفات' وأدخل رقم المخالفة ونوعها والمبلغ المطلوب.",
  },
  {
    keywords: ["إيقاف", "ايقاف", "خدمات", "suspension"],
    answer: "لإزالة إيقاف الخدمات، اختر خدمة 'طلب إزالة إيقاف خدمات' وقدم نوع الإيقاف وسببه مع توضيح سبب طلب الإزالة.",
  },
  {
    keywords: ["نقل", "ملكية", "بيع", "شراء"],
    answer: "لنقل ملكية مركبة، اختر خدمة 'نقل ملكية مركبة' وأدخل بيانات المالك الجديد مع المستندات المطلوبة.",
  },
  {
    keywords: ["حالة", "طلب", "متابعة", "تتبع"],
    answer: "يمكنك متابعة حالة طلباتك من الصفحة الرئيسية في قسم 'لوحة حالة الطلبات'. اضغط على أي طلب لرؤية التفاصيل والخط الزمني.",
  },
  {
    keywords: ["وقت", "كم", "مدة", "يستغرق"],
    answer: "عادة ما تتم مراجعة الطلبات خلال 24-48 ساعة عمل. ستصلك إشعارات عند تحديث حالة طلبك.",
  },
  {
    keywords: ["رفض", "مرفوض", "لماذا"],
    answer: "إذا تم رفض طلبك، يمكنك معرفة السبب من صفحة تفاصيل الطلب. يمكنك تقديم طلب جديد بعد تصحيح الأخطاء أو التواصل مع الدعم الفني.",
  },
  {
    keywords: ["دعم", "مساعدة", "تواصل", "اتصال"],
    answer: "يمكنك التواصل مع فريق الدعم الفني عبر سيرفر الديسكورد. اضغط على زر 'انضم للدعم الفني' في الصفحة الرئيسية.",
  },
  {
    keywords: ["مرحبا", "اهلا", "السلام", "هاي", "هلا"],
    answer: "أهلاً بك! أنا المساعد الذكي لمنصة أبشر. كيف يمكنني مساعدتك اليوم؟ يمكنك سؤالي عن أي خدمة أو إجراء.",
  },
];

const QUICK_ACTIONS = [
  "كيف أسجل مركبة؟",
  "كيف أتابع طلبي؟",
  "ما هي الخدمات المتاحة؟",
  "كيف أتواصل مع الدعم؟",
];

function findAnswer(query: string): string {
  const normalizedQuery = query.toLowerCase().trim();
  
  for (const faq of FAQ_DATA) {
    if (faq.keywords.some((keyword) => normalizedQuery.includes(keyword))) {
      return faq.answer;
    }
  }
  
  return "عذراً، لم أفهم سؤالك جيداً. يمكنك سؤالي عن:\n• تسجيل المركبات\n• رخص القيادة\n• استخراج الهوية\n• المخالفات\n• متابعة الطلبات\n• أو التواصل مع الدعم الفني";
}

export function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      content: "أهلاً بك! أنا المساعد الذكي لمنصة أبشر. كيف يمكنني مساعدتك اليوم؟",
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSend = async (text?: string) => {
    const messageText = text || inputValue.trim();
    if (!messageText) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: messageText,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Simulate typing delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    const answer = findAnswer(messageText);
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      content: answer,
      isBot: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botMessage]);
    setIsTyping(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 left-6 z-50"
          >
            <Button
              onClick={() => setIsOpen(true)}
              size="lg"
              className="h-14 w-14 rounded-full shadow-lg"
              data-testid="button-open-chat"
            >
              <MessageCircle className="h-6 w-6" />
            </Button>
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center bg-red-500 text-[10px]"
            >
              1
            </Badge>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 left-6 z-50 w-[380px] max-w-[calc(100vw-48px)]"
          >
            <Card className="shadow-2xl border-2">
              {/* Header */}
              <CardHeader className="bg-primary text-primary-foreground rounded-t-lg py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base">المساعد الذكي</CardTitle>
                      <div className="flex items-center gap-1.5 text-xs opacity-80">
                        <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                        <span>متصل الآن</span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-primary-foreground hover:bg-white/20"
                    onClick={() => setIsOpen(false)}
                    data-testid="button-close-chat"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="p-0">
                <ScrollArea className="h-[350px] p-4" ref={scrollRef}>
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex gap-2 ${message.isBot ? "" : "flex-row-reverse"}`}
                      >
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                            message.isBot
                              ? "bg-primary/10 text-primary"
                              : "bg-muted"
                          }`}
                        >
                          {message.isBot ? (
                            <Bot className="h-4 w-4" />
                          ) : (
                            <User className="h-4 w-4" />
                          )}
                        </div>
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                            message.isBot
                              ? "bg-muted"
                              : "bg-primary text-primary-foreground"
                          }`}
                        >
                          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                        </div>
                      </motion.div>
                    ))}

                    {isTyping && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex gap-2"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <Bot className="h-4 w-4" />
                        </div>
                        <div className="rounded-2xl bg-muted px-4 py-3">
                          <div className="flex gap-1">
                            <span className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                            <span className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                            <span className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </ScrollArea>

                {/* Quick Actions */}
                <div className="border-t px-4 py-2">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Sparkles className="h-3 w-3 text-primary" />
                    <span className="text-xs text-muted-foreground">اقتراحات سريعة</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_ACTIONS.map((action) => (
                      <Button
                        key={action}
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => handleSend(action)}
                        data-testid={`button-quick-${action.slice(0, 10)}`}
                      >
                        {action}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Input */}
                <div className="border-t p-3">
                  <div className="flex gap-2">
                    <Input
                      ref={inputRef}
                      placeholder="اكتب سؤالك هنا..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="flex-1"
                      data-testid="input-chat-message"
                    />
                    <Button
                      onClick={() => handleSend()}
                      disabled={!inputValue.trim() || isTyping}
                      size="icon"
                      data-testid="button-send-message"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
