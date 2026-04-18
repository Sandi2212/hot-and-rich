import { useState } from "react";
import { useLocation } from "wouter";
import { useUpsertMe } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";
import { Checkbox } from "@/components/ui/checkbox";

const focusAreasOptions = ["career", "money", "energy", "identity"];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const upsertMe = useUpsertMe();
  const [step, setStep] = useState(0);
  
  const [data, setData] = useState({
    name: "",
    goals90Days: "",
    frustrations: "",
    focusAreas: [] as string[],
    lifeVision: ""
  });

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else {
      upsertMe.mutate(
        { data: { ...data, onboardingComplete: true } },
        { onSuccess: () => setLocation("/dashboard") }
      );
    }
  };

  const handleBack = () => setStep(Math.max(0, step - 1));

  const steps = [
    {
      title: "What should I call you?",
      description: "Let's establish our working relationship.",
      content: (
        <Input 
          autoFocus
          value={data.name} 
          onChange={e => setData({ ...data, name: e.target.value })}
          placeholder="Your name"
          className="text-lg py-6 border-b-2 border-t-0 border-l-0 border-r-0 rounded-none bg-transparent focus-visible:ring-0 focus-visible:border-primary px-0 shadow-none placeholder:text-muted"
        />
      ),
      isValid: data.name.trim().length > 0
    },
    {
      title: "What are you optimizing for in the next 90 days?",
      description: "Be specific. Vague goals yield vague results.",
      content: (
        <Textarea 
          autoFocus
          value={data.goals90Days} 
          onChange={e => setData({ ...data, goals90Days: e.target.value })}
          placeholder="e.g., Transitioning to a VP role while working 40 hours a week, and fixing my sleep schedule."
          className="text-lg py-4 min-h-[150px] resize-none border-2 bg-transparent focus-visible:ring-0 focus-visible:border-primary"
        />
      ),
      isValid: data.goals90Days.trim().length > 5
    },
    {
      title: "What is your biggest current bottleneck?",
      description: "Name the friction. What feels harder than it should?",
      content: (
        <Textarea 
          autoFocus
          value={data.frustrations} 
          onChange={e => setData({ ...data, frustrations: e.target.value })}
          placeholder="e.g., I'm constantly context switching and have zero deep work time."
          className="text-lg py-4 min-h-[150px] resize-none border-2 bg-transparent focus-visible:ring-0 focus-visible:border-primary"
        />
      ),
      isValid: data.frustrations.trim().length > 5
    },
    {
      title: "Select your active arenas.",
      description: "Choose up to 2 areas that demand your immediate strategic focus.",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {focusAreasOptions.map(area => (
            <div 
              key={area} 
              onClick={() => {
                if (data.focusAreas.includes(area)) {
                  setData({ ...data, focusAreas: data.focusAreas.filter(a => a !== area) });
                } else if (data.focusAreas.length < 2) {
                  setData({ ...data, focusAreas: [...data.focusAreas, area] });
                }
              }}
              className={`p-6 border-2 cursor-pointer transition-all duration-200 capitalize text-lg font-medium flex items-center justify-between ${data.focusAreas.includes(area) ? 'border-primary bg-primary/5 text-primary' : 'border-muted hover:border-primary/50'}`}
            >
              {area}
              {data.focusAreas.includes(area) && <div className="w-3 h-3 rounded-full bg-primary" />}
            </div>
          ))}
        </div>
      ),
      isValid: data.focusAreas.length > 0 && data.focusAreas.length <= 2
    },
    {
      title: "What is the ultimate vision?",
      description: "When you look back in 5 years, what must be true for you to feel you succeeded?",
      content: (
        <Textarea 
          autoFocus
          value={data.lifeVision} 
          onChange={e => setData({ ...data, lifeVision: e.target.value })}
          placeholder="e.g., Complete financial autonomy, operating at a high level without burning out, and deep peace with my choices."
          className="text-lg py-4 min-h-[150px] resize-none border-2 bg-transparent focus-visible:ring-0 focus-visible:border-primary"
        />
      ),
      isValid: data.lifeVision.trim().length > 5
    }
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <div className="w-full bg-muted/30 h-1.5">
        <motion.div 
          className="h-full bg-primary" 
          initial={{ width: 0 }}
          animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
        />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            <h1 className="text-3xl md:text-4xl font-serif mb-3 leading-tight text-foreground">{steps[step].title}</h1>
            <p className="text-muted-foreground mb-10 text-lg">{steps[step].description}</p>
            
            <div className="mb-12">
              {steps[step].content}
            </div>

            <div className="flex justify-between items-center mt-8">
              {step > 0 ? (
                <Button variant="ghost" onClick={handleBack} className="text-muted-foreground hover:text-foreground">
                  Back
                </Button>
              ) : <div></div>}
              
              <Button 
                onClick={handleNext} 
                disabled={!steps[step].isValid || upsertMe.isPending}
                size="lg"
                className="px-8"
              >
                {upsertMe.isPending ? "Finalizing..." : step === steps.length - 1 ? "Complete Design" : "Next"}
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}