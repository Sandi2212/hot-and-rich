import { Link, useLocation } from "wouter";
import { LayoutDashboard, CheckSquare, MessageSquare, Target, Activity } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Brief" },
    { href: "/audit", icon: Target, label: "Audit" },
    { href: "/checkin", icon: CheckSquare, label: "Check-in" },
    { href: "/ai", icon: MessageSquare, label: "Strategist" },
    { href: "/progress", icon: Activity, label: "Progress" },
  ];

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col md:flex-row max-w-7xl mx-auto border-x border-border/50 shadow-2xl shadow-black/5 relative">
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">{children}</main>

      {/* Bottom Nav for Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur z-50 md:hidden">
        <div className="flex items-center justify-around p-2 pb-safe">
          {navItems.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className="flex-1">
                <div className={`flex flex-col items-center py-2 px-1 gap-1 transition-colors ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                  <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Side Nav for Desktop */}
      <nav className="hidden md:flex flex-col w-64 border-l bg-card/50 px-4 py-8 gap-8 shrink-0">
        <div className="font-serif text-2xl px-4 italic font-semibold">Life OS</div>
        <div className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = location.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive ? "bg-primary text-primary-foreground font-medium shadow-md" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
                  <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-sm">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}