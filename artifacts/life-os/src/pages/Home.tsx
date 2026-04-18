import { Link, useLocation } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Home() {
  const { data: user, isLoading, isPending } = useGetMe();
  const [, setLocation] = useLocation();

  if (isLoading && isPending) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-foreground/20 border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (user?.onboardingComplete) {
    setLocation("/dashboard");
    return null;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="w-16 h-16 bg-foreground text-background flex items-center justify-center font-serif text-3xl italic mx-auto mb-8 rounded-sm">
            L
          </div>
          <h1 className="text-4xl md:text-6xl font-serif leading-tight mb-6 text-balance">
            Cut through the noise.<br />Design a life of consequence.
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed">
            A quiet, decisive space for the multifaceted woman. Not motivational quotes — strategic clarity. What matters now?
          </p>
          <Link href="/onboarding">
            <Button size="lg" className="rounded-full px-8 h-14 text-base font-medium shadow-lg hover:scale-105 transition-transform duration-300">
              Begin Your Design
            </Button>
          </Link>
        </motion.div>
      </main>
    </div>
  );
}