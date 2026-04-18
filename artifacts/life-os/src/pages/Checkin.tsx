import { useState } from "react";
import { useCreateCheckin, useListCheckins, useGetCheckinStreak } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Flame, Target, Ban, Zap } from "lucide-react";
import { format } from "date-fns";

export default function Checkin() {
  const { data: checkins, refetch } = useListCheckins();
  const { data: streak } = useGetCheckinStreak();
  const createCheckin = useCreateCheckin();

  const [form, setForm] = useState({
    completed: "",
    blocked: "",
    energyLevel: 5
  });

  const handleSubmit = () => {
    if (!form.completed) return;
    createCheckin.mutate({ data: form }, {
      onSuccess: () => {
        setForm({ completed: "", blocked: "", energyLevel: 5 });
        refetch();
      }
    });
  };

  const todayStr = format(new Date(), "yyyy-MM-dd");
  const checkedInToday = checkins?.some(c => c.date === todayStr);

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-10">
        
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-serif mb-2">Daily Check-in</h1>
            <p className="text-muted-foreground">Accountability over motivation.</p>
          </div>
          {streak && (
            <div className="flex items-center gap-3 bg-muted/50 px-4 py-2 rounded-full">
              <Flame className={`w-5 h-5 ${streak.currentStreak > 0 ? "text-orange-500" : "text-muted-foreground"}`} />
              <span className="font-medium text-sm">{streak.currentStreak} Day Streak</span>
            </div>
          )}
        </header>

        {!checkedInToday ? (
          <Card className="border-primary/20 shadow-md">
            <CardContent className="p-6 md:p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-primary">
                  <Target className="w-5 h-5" />
                  <h3 className="font-medium text-lg">What got done today?</h3>
                </div>
                <Textarea 
                  value={form.completed}
                  onChange={e => setForm({...form, completed: e.target.value})}
                  placeholder="List the needle-moving tasks you completed."
                  className="min-h-[100px] resize-none"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-destructive">
                  <Ban className="w-5 h-5" />
                  <h3 className="font-medium text-lg">What caused friction?</h3>
                </div>
                <Textarea 
                  value={form.blocked}
                  onChange={e => setForm({...form, blocked: e.target.value})}
                  placeholder="Identify where you stalled or got distracted."
                  className="min-h-[100px] resize-none"
                />
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-500">
                    <Zap className="w-5 h-5" />
                    <h3 className="font-medium text-lg">Energy Level</h3>
                  </div>
                  <span className="text-2xl font-serif">{form.energyLevel}</span>
                </div>
                <Slider 
                  value={[form.energyLevel]}
                  min={1} max={10} step={1}
                  onValueChange={([v]) => setForm({...form, energyLevel: v})}
                />
              </div>

              <Button 
                onClick={handleSubmit} 
                disabled={!form.completed.trim() || createCheckin.isPending}
                size="lg" className="w-full"
              >
                {createCheckin.isPending ? "Logging..." : "Complete Check-in"}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="bg-primary/5 text-primary border border-primary/20 rounded-xl p-8 text-center">
            <h2 className="text-xl font-serif mb-2">Check-in Complete</h2>
            <p className="opacity-80">You've logged your progress for today. Rest and reset for tomorrow.</p>
          </div>
        )}

        {checkins && checkins.length > 0 && (
          <section className="space-y-6 pt-8">
            <h2 className="text-xl font-serif border-b pb-2">Recent History</h2>
            <div className="space-y-4">
              {checkins.slice(0, 7).map(checkin => (
                <Card key={checkin.id} className="bg-muted/10">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between border-b pb-3 mb-4">
                      <span className="font-medium text-sm">{format(new Date(checkin.date), "EEEE, MMM d")}</span>
                      <span className="text-sm font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full">Energy: {checkin.energyLevel}/10</span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Completed</p>
                        <p className="text-sm whitespace-pre-wrap">{checkin.completed}</p>
                      </div>
                      {checkin.blocked && (
                        <div>
                          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2 text-destructive/80">Friction</p>
                          <p className="text-sm whitespace-pre-wrap">{checkin.blocked}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

      </div>
    </Layout>
  );
}