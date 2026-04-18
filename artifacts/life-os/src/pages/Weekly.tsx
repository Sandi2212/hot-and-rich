import { useGetLatestReview, useGenerateWeeklyReview, useListReviews } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, AlertCircle, ArrowUpRight, Zap } from "lucide-react";
import { format } from "date-fns";

export default function Weekly() {
  const { data: latestReview, isLoading, refetch } = useGetLatestReview();
  const { data: history } = useListReviews();
  const generateReview = useGenerateWeeklyReview();

  const handleGenerate = () => {
    generateReview.mutate({}, {
      onSuccess: () => refetch()
    });
  };

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-10">
        
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif mb-2">Weekly Review</h1>
            <p className="text-muted-foreground text-lg">Synthesize the week. Course correct. Move forward.</p>
          </div>
          <Button onClick={handleGenerate} disabled={generateReview.isPending} size="lg">
            {generateReview.isPending ? "Synthesizing..." : "Generate Weekly Review"}
          </Button>
        </header>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : latestReview ? (
          <div className="space-y-8">
            <div className="text-sm font-medium tracking-widest uppercase text-muted-foreground border-b pb-2">
              Week of {format(new Date(latestReview.weekStartDate), "MMMM d, yyyy")}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-l-4 border-l-primary/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4 text-primary">
                    <CheckCircle2 className="w-5 h-5" />
                    <h3 className="font-serif text-xl">What Worked</h3>
                  </div>
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">{latestReview.whatWorked}</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-destructive/50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4 text-destructive">
                    <AlertCircle className="w-5 h-5" />
                    <h3 className="font-serif text-xl">What Slipped</h3>
                  </div>
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">{latestReview.whatSlipped}</p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-primary text-primary-foreground border-none shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start gap-4">
                  <ArrowUpRight className="w-6 h-6 mt-1 opacity-80" />
                  <div>
                    <h3 className="text-sm font-medium uppercase tracking-wider opacity-80 mb-2">Highest Leverage Move for Next Week</h3>
                    <p className="text-2xl font-serif leading-snug">{latestReview.leverageMove}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
              <Zap className="w-5 h-5 text-amber-500" />
              <span className="text-sm text-muted-foreground uppercase tracking-wider">Updated Focus Area:</span>
              <span className="font-medium capitalize">{latestReview.updatedFocusArea}</span>
            </div>
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="p-12 text-center">
              <p className="text-lg text-muted-foreground mb-4">No weekly review generated yet.</p>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Generate your first review to synthesize your daily check-ins into strategic clarity for the week ahead.
              </p>
            </CardContent>
          </Card>
        )}

      </div>
    </Layout>
  );
}