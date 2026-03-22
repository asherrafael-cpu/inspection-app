import Link from "next/link";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import {
  ClipboardList,
  BookOpen,
  TrendingUp,
  Bell,
  MessageSquare,
  ArrowLeft,
  Building2,
  ShieldCheck,
  Zap,
} from "lucide-react";

const features = [
  {
    href: "/inspection",
    icon: ClipboardList,
    title: "דוח סיור",
    description:
      "הפק דוחות מקצועיים מממצאי בדיקה. סיווג אוטומטי לפי דחיפות וייצוא PDF.",
    color: "bg-blue-50 text-blue-600",
    badge: "AI",
    badgeColor: "bg-blue-100 text-blue-700",
  },
  {
    href: "/regulations",
    icon: BookOpen,
    title: "רגולציה ותקנים",
    description:
      "תשובות מיידיות על תקן 1525, כיבוי אש ובטיחות. ציטוט מדויק של הסעיף הרלוונטי.",
    color: "bg-purple-50 text-purple-600",
    badge: "תקן 1525",
    badgeColor: "bg-purple-100 text-purple-700",
  },
  {
    href: "/pricing",
    icon: TrendingUp,
    title: "השוואת מחירים",
    description:
      "בדוק האם הצעת המחיר מהספק הוגנת. השוואה למחירי שוק 2026 בכל קטגוריה.",
    color: "bg-green-50 text-green-600",
    badge: "שוק 2026",
    badgeColor: "bg-green-100 text-green-700",
  },
  {
    href: "/maintenance",
    icon: Bell,
    title: "תחזוקה מונעת",
    description:
      "נתח מגמות צריכה ותקלות. קבל התראות לפני שמערכת קורסת.",
    color: "bg-orange-50 text-orange-600",
    badge: "ניבוי",
    badgeColor: "bg-orange-100 text-orange-700",
  },
  {
    href: "/chat",
    icon: MessageSquare,
    title: "שובל AI",
    description:
      "עוזר אישי חכם לכל שאלה בניהול הבניין. זמין 24/7, עונה בעברית.",
    color: "bg-indigo-50 text-indigo-600",
    badge: "24/7",
    badgeColor: "bg-indigo-100 text-indigo-700",
  },
];

const stats = [
  {
    icon: ShieldCheck,
    label: "אפס טעויות",
    desc: "סטנדרט ניהול",
    color: "text-green-600",
  },
  {
    icon: Zap,
    label: "AI מתקדם",
    desc: "Claude Sonnet",
    color: "text-brand-gold",
  },
  {
    icon: Building2,
    label: "ניהול חכם",
    desc: "מתחמים ובניינים",
    color: "text-brand-blue",
  },
];

export default function Dashboard() {
  return (
    <AppLayout
      title="לוח בקרה"
      subtitle="שובל פרימיום AI - ניהול מתחמים בסטנדרט אפס טעויות"
    >
      {/* Hero */}
      <div className="bg-gradient-to-l from-brand-blue to-brand-blue-light rounded-2xl p-6 mb-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-white/10 rounded-xl p-2.5">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">ברוך הבא לשובל פרימיום AI</h2>
            <p className="text-white/70 text-sm">
              מערכת ניהול מתחמים חכמה | ישראל 2026
            </p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="bg-white/10 rounded-xl p-3 text-center"
              >
                <Icon className={`w-5 h-5 mx-auto mb-1 ${stat.color}`} />
                <div className="text-sm font-bold">{stat.label}</div>
                <div className="text-xs text-white/60">{stat.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Features grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link key={feature.href} href={feature.href} className="group">
              <Card className="h-full hover:shadow-md hover:border-brand-blue/30 transition-all duration-200 cursor-pointer">
                <CardContent className="pt-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`rounded-xl p-2.5 ${feature.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${feature.badgeColor}`}
                    >
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1.5 group-hover:text-brand-blue transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed mb-3">
                    {feature.description}
                  </p>
                  <div className="flex items-center gap-1 text-xs font-medium text-brand-blue opacity-0 group-hover:opacity-100 transition-opacity">
                    פתח
                    <ArrowLeft className="w-3 h-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </AppLayout>
  );
}
