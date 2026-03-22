"use client";

import { useState, useRef, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { BookOpen, Send, User, Bot, Lightbulb } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_QUESTIONS = [
  "מה תדירות בדיקת מעלית?",
  "מה חובות ועד הבית לפי תקן 1525?",
  "כמה פעמים בשנה צריך לבדוק מטפי כיבוי?",
  "מה הדרישות לתרגיל פינוי בניין?",
  "מה תקופת החידוש לרישיון הפעלה של מעלית?",
];

export default function RegulationsPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendQuestion = async (question: string) => {
    if (!question.trim() || loading) return;
    setInput("");
    setLoading(true);

    const userMessage: Message = { role: "user", content: question };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);

    try {
      const res = await fetch("/api/regulations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: messages,
        }),
      });

      if (!res.ok) throw new Error("שגיאה בקבלת תשובה");

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      // Add empty assistant message
      setMessages([...newMessages, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantContent += decoder.decode(value);
        setMessages([
          ...newMessages,
          { role: "assistant", content: assistantContent },
        ]);
      }
    } catch (err) {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "מצטער, אירעה שגיאה. אנא נסה שוב.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout
      title="רגולציה ותקנים"
      subtitle="שאלות על תקן 1525, כיבוי אש ובטיחות"
    >
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Quick questions */}
        {messages.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-brand-gold" />
                שאלות נפוצות
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendQuestion(q)}
                    className="text-sm bg-gray-50 hover:bg-brand-blue hover:text-white border border-gray-200 hover:border-brand-blue text-gray-700 rounded-full px-4 py-1.5 transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Messages */}
        {messages.length > 0 && (
          <Card>
            <CardContent className="p-4 space-y-4 max-h-[500px] overflow-y-auto">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                >
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      msg.role === "user"
                        ? "bg-brand-blue text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <BookOpen className="w-4 h-4" />
                    )}
                  </div>
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm max-w-[85%] whitespace-pre-wrap leading-relaxed ${
                      msg.role === "user"
                        ? "bg-brand-blue text-white rounded-tr-sm"
                        : "bg-gray-50 border border-gray-200 text-gray-800 rounded-tl-sm"
                    }`}
                  >
                    {msg.content || (
                      <span className="animate-pulse">מנתח...</span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </CardContent>
          </Card>
        )}

        {/* Input */}
        <Card>
          <CardContent className="pt-4">
            <div className="flex gap-2">
              <Textarea
                placeholder="שאל שאלה על תקנות בנייה, תקן 1525, כיבוי אש..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendQuestion(input);
                  }
                }}
                rows={2}
                className="flex-1"
                disabled={loading}
              />
              <Button
                onClick={() => sendQuestion(input)}
                loading={loading}
                disabled={!input.trim()}
                className="self-end"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Enter לשליחה | Shift+Enter לשורה חדשה
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
