import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useCreateAudit, useListAudits } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { ArrowRight, History } from "lucide-react";
import { format } from "date-fns";

export default function Audit() {
  const [, setLocation] = useLocation();
  const [isCreating, setIsCreating] = useState(false);
  const { data: audits, isLoading } = useListAudits();
  const createAudit = useCreateAudit();

  const [form, setForm] = useState({
    careerScore: 5,
    moneyScore: 5,
    energyScore: 5,
    identityScore: 5,
    careerNotes: "",
    moneyNotes: "",
    energyNotes: "",
    identityNotes: ""
  });

  const handleSubmit = () => {
    createAudit.mutate({ data: form }, {
      onSuccess: (data) => {
        setLocation(`/audit/${data.id}`);
      }
    });
  };

  if (!isCreating && audits?.length) {
    return (
      <Layout>
        <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
          <header className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-serif">Life Audit</h1>
              <p className="text-muted-foreground mt-2">A ruthless assessment of your current reality.</p>
            </div>
            <Button onClick={() => setIsCreating(true)}>New Audit</Button>
          </header>

          <div className="grid gap-4">
            {audits.map((audit) => (
              <Link key={audit.id} href={`/audit/${audit.id}`}>
                <Card className="hover:border-primary transition-colors cursor-pointer group">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <History className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">
                            {format(new Date(audit.createdAt), "MMMM d, yyyy")}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl">{audit.seasonLabel}</h3>
                      </div>
                      <div className="flex gap-4 text-sm">
                        <div className="text-center"><span className="block text-muted-foreground text-xs uppercase">Career</span><span className="font-medium">{audit.careerScore}</span></div>
                        <div className="text-center"><span className="block text-muted-foreground text-xs uppercase">Money</span><span className="font-medium">{audit.moneyScore}</span></div>
                        <div className="text-center"><span className="block text-muted-foreground text-xs uppercase">Energy</span><span className="font-medium">{audit.energyScore}</span></div>
                        <div className="text-center"><span className="block text-muted-foreground text-xs uppercase">Identity</span><span className="font-medium">{audit.identityScore}</span></div>
                      </div>
                      <ArrowRight className="hidden md:block w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-2xl mx-auto space-y-12">
        <header>
          <h1 className="text-3xl font-serif mb-2">Run Audit</h1>
          <p className="text-muted-foreground">Rate your current reality. 1 = Crisis. 10 = Flow.</p>
        </header>

        <div className="space-y-10">
          <section className="space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-medium">Career & Impact</h2>
              <span className="text-2xl font-serif text-primary">{form.careerScore}</span>
            </div>
            <Slider 
              value={[form.careerScore]} 
              min={1} max={10} step={1}
              onValueChange={([v]) => setForm({ ...form, careerScore: v })}
            />
            <Textarea 
              placeholder="What feels misaligned in your career right now?"
              value={form.careerNotes}
              onChange={(e) => setForm({ ...form, careerNotes: e.target.value })}
              className="resize-none"
            />
          </section>

          <section className="space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-medium">Money & Resources</h2>
              <span className="text-2xl font-serif text-primary">{form.moneyScore}</span>
            </div>
            <Slider 
              value={[form.moneyScore]} 
              min={1} max={10} step={1}
              onValueChange={([v]) => setForm({ ...form, moneyScore: v })}
            />
            <Textarea 
              placeholder="Where is your financial strategy leaking?"
              value={form.moneyNotes}
              onChange={(e) => setForm({ ...form, moneyNotes: e.target.value })}
              className="resize-none"
            />
          </section>

          <section className="space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-medium">Energy & Health</h2>
              <span className="text-2xl font-serif text-primary">{form.energyScore}</span>
            </div>
            <Slider 
              value={[form.energyScore]} 
              min={1} max={10} step={1}
              onValueChange={([v]) => setForm({ ...form, energyScore: v })}
            />
            <Textarea 
              placeholder="What is draining your energy the most?"
              value={form.energyNotes}
              onChange={(e) => setForm({ ...form, energyNotes: e.target.value })}
              className="resize-none"
            />
          </section>

          <section className="space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="text-xl font-medium">Identity & Relationships</h2>
              <span className="text-2xl font-serif text-primary">{form.identityScore}</span>
            </div>
            <Slider 
              value={[form.identityScore]} 
              min={1} max={10} step={1}
              onValueChange={([v]) => setForm({ ...form, identityScore: v })}
            />
            <Textarea 
              placeholder="Are you acting in alignment with who you are becoming?"
              value={form.identityNotes}
              onChange={(e) => setForm({ ...form, identityNotes: e.target.value })}
              className="resize-none"
            />
          </section>
        </div>

        <div className="flex items-center gap-4 pt-4 border-t">
          <Button 
            onClick={handleSubmit} 
            disabled={createAudit.isPending}
            size="lg" 
            className="w-full"
          >
            {createAudit.isPending ? "Processing..." : "Generate Analysis"}
          </Button>
          {audits?.length ? (
            <Button variant="ghost" onClick={() => setIsCreating(false)}>Cancel</Button>
          ) : null}
        </div>
      </div>
    </Layout>
  );
}