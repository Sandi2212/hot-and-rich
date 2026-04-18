import { useGetProgress } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from "date-fns";

export default function Progress() {
  const { data: progress, isLoading } = useGetProgress();

  return (
    <Layout>
      <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-10">
        <header>
          <h1 className="text-3xl md:text-4xl font-serif mb-2">Trajectory</h1>
          <p className="text-muted-foreground text-lg">Measure execution, not just intention.</p>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : progress ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-primary text-primary-foreground border-none shadow-md">
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <p className="text-sm font-medium uppercase tracking-wider opacity-80 mb-4">Execution Score</p>
                  <div className="flex items-end gap-2">
                    <span className="text-5xl font-serif leading-none">{progress.executionScore}</span>
                    <span className="text-lg opacity-80 pb-1">/100</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card">
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-4">Alignment Score</p>
                  <div className="flex items-end gap-2">
                    <span className="text-5xl font-serif leading-none">{progress.alignmentScore}</span>
                    <span className="text-lg text-muted-foreground pb-1">/100</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card">
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground mb-4">Consistency</p>
                  <div className="flex items-end gap-2">
                    <span className="text-5xl font-serif leading-none">{progress.consistencyCount}</span>
                    <span className="text-lg text-muted-foreground pb-1">Days</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {progress.auditHistory && progress.auditHistory.length > 0 && (
              <section className="pt-8">
                <h2 className="text-xl font-serif border-b pb-2 mb-6">Audit Trajectory</h2>
                <Card className="p-6">
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={progress.auditHistory.map(d => ({
                        ...d,
                        dateFormatted: format(new Date(d.date), 'MMM d')
                      }))} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis 
                          dataKey="dateFormatted" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                          dy={10}
                        />
                        <YAxis 
                          domain={[0, 10]} 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                          dx={-10}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                          itemStyle={{ fontSize: '14px' }}
                          labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '8px' }}
                        />
                        <Line type="monotone" dataKey="overallScore" name="Overall" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--primary))' }} activeDot={{ r: 6 }} />
                        <Line type="monotone" dataKey="careerScore" name="Career" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="moneyScore" name="Money" stroke="#10b981" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="energyScore" name="Energy" stroke="#f59e0b" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </section>
            )}
          </>
        ) : null}
      </div>
    </Layout>
  );
}