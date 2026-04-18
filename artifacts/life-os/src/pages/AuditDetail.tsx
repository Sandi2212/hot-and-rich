import { useRoute } from "wouter";
import { useGetAudit } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

export default function AuditDetail() {
  const [, params] = useRoute("/audit/:id");
  const id = Number(params?.id);
  
  const { data: audit, isLoading } = useGetAudit(id, { 
    query: { enabled: !!id, queryKey: ['/api/audits', id] } 
  });

  if (isLoading || !audit) {
    return (
      <Layout>
        <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-10">
        <header>
          <p className="text-sm font-medium tracking-widest uppercase text-muted-foreground mb-3">
            Audit Results • {format(new Date(audit.createdAt), "MMMM d, yyyy")}
          </p>
          <h1 className="text-4xl font-serif mb-4">{audit.seasonLabel}</h1>
          <p className="text-lg text-muted-foreground leading-relaxed">{audit.seasonDescription}</p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-muted/30 p-6 rounded-xl text-center">
            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-2">Career</p>
            <p className="text-4xl font-serif">{audit.careerScore}</p>
          </div>
          <div className="bg-muted/30 p-6 rounded-xl text-center">
            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-2">Money</p>
            <p className="text-4xl font-serif">{audit.moneyScore}</p>
          </div>
          <div className="bg-muted/30 p-6 rounded-xl text-center">
            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-2">Energy</p>
            <p className="text-4xl font-serif">{audit.energyScore}</p>
          </div>
          <div className="bg-muted/30 p-6 rounded-xl text-center">
            <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-2">Identity</p>
            <p className="text-4xl font-serif">{audit.identityScore}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <section className="space-y-4">
            <h2 className="text-xl font-serif border-b pb-2">Bottlenecks to Resolve</h2>
            <ul className="space-y-3">
              {audit.topBottlenecks.map((b, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0 mt-2" />
                  <span className="text-foreground leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-serif border-b pb-2">Leverage Points</h2>
            <ul className="space-y-3">
              {audit.topStrengths.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
                  <span className="text-foreground leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

      </div>
    </Layout>
  );
}