import { Link } from "wouter";
import { useGetTodayBrief, useGenerateBrief, useGetLatestAudit } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Target, AlertTriangle, XCircle, ArrowRight, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: brief, isLoading: briefLoading, refetch: refetchBrief } = useGetTodayBrief();
  const generateBrief = useGenerateBrief();
  const { data: audit, isLoading: auditLoading } = useGetLatestAudit();

  const handleGenerate = () => {
    generateBrief.mutate({}, {
      onSuccess: () => refetchBrief()
    });
  };

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-10">
        
        <header className="flex flex-col gap-2">
          <p className="text-sm font-medium tracking-widest uppercase text-muted-foreground">Daily Briefing</p>
          <h1 className="text-4xl md:text-5xl font-serif">What matters today.</h1>
        </header>

        {briefLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : brief ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="bg-primary text-primary-foreground border-none shadow-xl">
              <CardContent className="p-8">
                <div className="flex items-start gap-4 mb-4">
                  <Target className="w-6 h-6 mt-1 opacity-80" />
                  <div>
                    <p className="text-sm font-medium uppercase tracking-wider opacity-80 mb-2">The Main Move</p>
                    <p className="text-2xl font-serif leading-snug">{brief.mainMove}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-destructive/20 bg-destructive/5">
                <CardContent className="p-6 flex gap-4">
                  <XCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium uppercase tracking-wider text-destructive mb-1">Ignore This</p>
                    <p className="text-foreground">{brief.ignoreThis}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-muted/50 border-none">
                <CardContent className="p-6 flex gap-4">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium uppercase tracking-wider text-amber-600 mb-1">Risk to Watch</p>
                    <p className="text-foreground">{brief.riskToWatch}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="py-6 border-y text-center">
              <p className="font-serif text-xl md:text-2xl italic text-muted-foreground leading-relaxed">
                "{brief.identityLine}"
              </p>
            </div>
          </motion.div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="p-12 flex flex-col items-center justify-center text-center">
              <p className="text-lg text-muted-foreground mb-6">No briefing generated for today.</p>
              <Button onClick={handleGenerate} disabled={generateBrief.isPending} size="lg">
                {generateBrief.isPending ? "Analyzing..." : "Generate Today's Brief"}
              </Button>
            </CardContent>
          </Card>
        )}

        <section className="pt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-serif">Strategic Overview</h2>
            <Link href="/audit">
              <Button variant="link" className="group">
                View Audit <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>

          {auditLoading ? (
             <Skeleton className="h-32 w-full" />
          ) : audit ? (
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Career</p>
                    <p className="text-3xl font-serif">{audit.careerScore}<span className="text-lg text-muted-foreground">/10</span></p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Money</p>
                    <p className="text-3xl font-serif">{audit.moneyScore}<span className="text-lg text-muted-foreground">/10</span></p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Energy</p>
                    <p className="text-3xl font-serif">{audit.energyScore}<span className="text-lg text-muted-foreground">/10</span></p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Identity</p>
                    <p className="text-3xl font-serif">{audit.identityScore}<span className="text-lg text-muted-foreground">/10</span></p>
                  </div>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-2">Current Season</p>
                  <p className="font-medium text-lg">{audit.seasonLabel}</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground mb-4">You haven't completed a Life Audit yet.</p>
                <Link href="/audit">
                  <Button variant="outline">Run Life Audit</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </section>

        <section className="pt-8 pb-12">
          <Link href="/checkin">
            <Card className="hover:border-primary transition-colors cursor-pointer group">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium text-lg">Daily Check-in</h3>
                    <p className="text-sm text-muted-foreground">Log completed moves and friction points.</p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </CardContent>
            </Card>
          </Link>
        </section>

      </div>
    </Layout>
  );
}