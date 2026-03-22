"use client";

import { useState, useRef, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Send, Bot, User, Sparkles } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const STARTER_PROMPTS = [
  "איך אני מכין תכנית תחזוקה שנתית לבניין?",
  "מה לבדוק לפני חתימה על חוזה עם חברת מעליות?",
  "איך לנהל מחלוקת עם ספק שלא עמד בהתחייבויות?",
  "כיצד לחסוך בעלויות חשמל בבניין?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setInput("");
    setLoading(true);

    const userMsg: Message = { role: "user", content: text };
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationId,
          history,
        }),
      });

      if (!res.ok) throw new Error("שגיאה");

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";

      setMessages([...newMessages, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);

        // Extract conv ID marker
        if (chunk.includes("__CONV_ID__")) {
          const match = chunk.match(/__CONV_ID__(.+?)__END__/);
          if (match) {
            setConversationId(match[1]);
            assistantContent += chunk.replace(/__CONV_ID__(.+?)__END__/, "");
          } else {
            assistantContent += chunk;
          }
        } else {
          assistantContent += chunk;
        }

        setMessages([
          ...newMessages,
          { role: "assistant", content: assistantContent },
        ]);
      }
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "מצטער, אירעה שגיאה. אנא נסה שוב." },
      ]);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  return (
    <AppLayout
      title="שובל AI"
      subtitle="עוזר אישי חכם לניהול הבניין"
    >
      <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-140px)]">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
          {messages.length === 0 ? (
            <div className="text-center py-8 space-y-6">
              <div className="inline-flex bg-brand-blue/10 rounded-2xl p-4">
                <Sparkles className="w-8 h-8 text-brand-blue" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  שלום! אני שובל AI
                </h2>
                <p className="text-gray-500 mt-1 text-sm">
                  עוזר אישי לניהול בניינים ומתחמים בישראל
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-right">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="text-sm bg-white border border-gray-200 hover:border-brand-blue hover:bg-brand-blue/5 text-gray-700 hover:text-brand-blue rounded-xl px-4 py-3 text-right transition-all shadow-sm"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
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
                    <Bot className="w-4 h-4" />
                  )}
                </div>
                <div
                  className={`rounded-2xl px-4 py-3 text-sm max-w-[85%] whitespace-pre-wrap leading-relaxed ${
                    msg.role === "user"
                      ? "bg-brand-blue text-white rounded-tr-sm"
                      : "bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm"
                  }`}
                >
                  {msg.content || (
                    <span className="flex items-center gap-1.5 text-gray-400">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <Card className="flex-shrink-0">
          <CardContent className="pt-3 pb-3">
            <div className="flex gap-2">
              <Textarea
                ref={textareaRef}
                placeholder="שאל אותי כל שאלה על ניהול הבניין..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                rows={2}
                className="flex-1"
                disabled={loading}
              />
              <Button
                onClick={() => sendMessage(input)}
                loading={loading}
                disabled={!input.trim()}
                className="self-end"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
