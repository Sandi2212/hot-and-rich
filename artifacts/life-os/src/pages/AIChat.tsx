import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useListOpenaiConversations, useCreateOpenaiConversation, useGetOpenaiConversation, useListOpenaiMessages } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Send, Bot, User } from "lucide-react";
import { motion } from "framer-motion";

export default function AIChat() {
  const [, setLocation] = useLocation();
  const { data: conversations, isLoading: loadingConvos } = useListOpenaiConversations();
  const createConversation = useCreateOpenaiConversation();
  
  const [activeId, setActiveId] = useState<number | null>(null);

  const handleCreate = () => {
    createConversation.mutate({ data: { title: "New Conversation" } }, {
      onSuccess: (data) => {
        setActiveId(data.id);
      }
    });
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col md:flex-row">
      {/* Sidebar for conversations */}
      <div className="w-full md:w-64 border-r bg-card flex flex-col hidden md:flex">
        <div className="p-4 border-b">
          <Button onClick={handleCreate} className="w-full gap-2" variant="outline">
            <Plus className="w-4 h-4" /> New Chat
          </Button>
        </div>
        <ScrollArea className="flex-1">
          {loadingConvos ? (
            <div className="p-4 text-sm text-muted-foreground">Loading...</div>
          ) : (
            <div className="flex flex-col gap-1 p-2">
              {conversations?.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={`text-left px-3 py-2 text-sm rounded-md transition-colors ${activeId === c.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                >
                  {c.title}
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col bg-background relative">
        {activeId ? (
          <ChatInterface conversationId={activeId} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Bot className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-xl font-serif mb-2">Your Strategist</h2>
            <p className="text-muted-foreground text-sm max-w-md">
              Ask strategic questions about your career, goals, or current bottlenecks.
            </p>
            <Button onClick={handleCreate} className="mt-6">Start a Conversation</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ChatInterface({ conversationId }: { conversationId: number }) {
  const { data: conversation } = useGetOpenaiConversation(conversationId, { query: { enabled: !!conversationId, queryKey: ['/api/openai/conversations', conversationId] } });
  const { data: initialMessages } = useListOpenaiMessages(conversationId, { query: { enabled: !!conversationId, queryKey: ['/api/openai/conversations', conversationId, 'messages'] } });
  
  const [messages, setMessages] = useState<Array<{role: string, content: string, id: string}>>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialMessages) {
      setMessages(initialMessages.map(m => ({
        id: String(m.id),
        role: m.role,
        content: m.content
      })));
    }
  }, [initialMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMessage = { id: Date.now().toString(), role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsStreaming(true);

    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: assistantMsgId, role: "assistant", content: "" }]);

    try {
      const res = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMessage.content })
      });

      if (!res.ok) throw new Error("Failed to send");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let currentText = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");
          
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  currentText += data.content;
                  setMessages(prev => prev.map(m => 
                    m.id === assistantMsgId ? { ...m, content: currentText } : m
                  ));
                }
              } catch (e) {}
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="border-b p-4 flex items-center justify-between bg-background/95 backdrop-blur z-10">
        <h3 className="font-medium text-sm">{conversation?.title || "Chat"}</h3>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((m, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={m.id || i}
            className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
              {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
              m.role === 'user' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-card border shadow-sm text-card-foreground leading-relaxed whitespace-pre-wrap'
            }`}>
              {m.content || <span className="animate-pulse">...</span>}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="p-4 bg-background border-t">
        <form onSubmit={handleSubmit} className="flex gap-2 max-w-3xl mx-auto">
          <Input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Ask a strategic question..." 
            className="flex-1 bg-muted/50 border-none focus-visible:ring-1"
            disabled={isStreaming}
          />
          <Button type="submit" size="icon" disabled={!input.trim() || isStreaming}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
