import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAuthHeaders } from "@/lib/auth";
import { 
  ArrowLeft,
  MessageCircle,
  Send,
  Sparkles,
  User,
  Bot,
  TrendingUp,
  Calculator,
  CreditCard,
  Target,
  BookOpen,
  Clock,
  Copy,
  ThumbsUp,
  ThumbsDown,
  MoreVertical,
  Star,
  Zap,
  Brain,
  Shield,
  PiggyBank,
  Lightbulb,
  Download,
  RotateCcw
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isTyping?: boolean;
}

export default function Coach() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load chat history
  const { data: chatHistory } = useQuery({
    queryKey: ["/api/coach/history"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/coach/history", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch chat history");
      const data = await response.json();
      if (data.messages) {
        setMessages(data.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })));
      }
      return data;
    },
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await fetch("/api/coach/chat", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });
      if (!response.ok) throw new Error("Failed to send message");
      return response.json();
    },
    onSuccess: (response) => {
      setMessages(prev => [
        ...prev.filter(m => !m.isTyping),
        {
          id: Date.now().toString(),
          role: "assistant",
          content: response.response,
          timestamp: new Date(),
        }
      ]);
    }
  });

  const handleSendMessage = () => {
    if (!message.trim() || sendMessageMutation.isPending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: message,
      timestamp: new Date(),
    };

    const typingMessage: ChatMessage = {
      id: "typing",
      role: "assistant",
      content: "Analyzing your financial situation...",
      timestamp: new Date(),
      isTyping: true,
    };

    setMessages(prev => [...prev, userMessage, typingMessage]);
    sendMessageMutation.mutate(message);
    setMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const quickQuestions = [
    {
      text: "How can I improve my credit score?",
      icon: TrendingUp,
      color: "bg-green-100 text-green-700",
      category: "Credit"
    },
    {
      text: "Calculate EMI for ₹5L loan",
      icon: Calculator,
      color: "bg-blue-100 text-blue-700",
      category: "Loans"
    },
    {
      text: "Which loan is best for me?",
      icon: Target,
      color: "bg-purple-100 text-purple-700",
      category: "Loans"
    },
    {
      text: "How to reduce debt faster?",
      icon: CreditCard,
      color: "bg-orange-100 text-orange-700",
      category: "Debt"
    },
    {
      text: "Best investment strategies for beginners",
      icon: PiggyBank,
      color: "bg-emerald-100 text-emerald-700",
      category: "Investment"
    },
    {
      text: "How to build emergency fund?",
      icon: Shield,
      color: "bg-cyan-100 text-cyan-700",
      category: "Savings"
    }
  ];
  
  const smartSuggestions = [
    "Tell me about my loan eligibility",
    "Compare personal vs business loans",
    "What's my debt-to-income ratio?",
    "When should I refinance?"
  ];
  
  const copyToClipboard = async (text: string, messageId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };
  
  const handleQuickReaction = (messageId: string, reaction: 'like' | 'dislike') => {
    // In real app, this would send feedback to backend
    console.log(`Reaction ${reaction} for message ${messageId}`);
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 flex flex-col">
      {/* Header */}
      <div className="bg-orange-500 pt-8 pb-6 px-4 flex-shrink-0">
        <div className="flex items-center gap-3 mb-4">
          <Button
            onClick={() => navigate("/")}
            variant="ghost"
            size="sm"
            className="text-white p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-white text-xl font-bold">AI Coach</h1>
            <p className="text-white/80 text-sm">Your 24/7 financial advisor</p>
          </div>
        </div>

        <GlassmorphicCard className="bg-white/10 backdrop-blur-lg border border-white/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-pink-500 rounded-full flex items-center justify-center relative">
                <Brain className="h-6 w-6 text-white" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <p className="text-white font-semibold">AI Coach Online</p>
                <p className="text-white/80 text-sm">Powered by your financial data</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-white/80 hover:text-white p-1"
                onClick={() => setMessages([])}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-white/80 hover:text-white p-1"
                onClick={() => alert('Chat history exported!')}
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </GlassmorphicCard>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 px-4 py-6 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bot className="h-8 w-8 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              Hi {user?.name || "there"}! 👋
            </h3>
            <p className="text-gray-600 mb-6">
              I'm your AI financial coach. Ask me anything about loans, credit, or your financial goals!
            </p>

            {/* Enhanced Quick Questions */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-700 text-center">Popular Questions</h4>
              <div className="grid grid-cols-1 gap-3">
                {quickQuestions.map((question, index) => {
                  const Icon = question.icon;
                  return (
                    <GlassmorphicCard
                      key={index}
                      className="bg-white shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer border border-gray-100"
                      onClick={() => {
                        setMessage(question.text);
                        setTimeout(() => handleSendMessage(), 100);
                      }}
                    >
                      <div className="flex items-center gap-3 p-3">
                        <div className={`w-10 h-10 rounded-xl ${question.color} flex items-center justify-center`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm text-gray-800 font-medium">{question.text}</span>
                          </div>
                          <Badge variant="outline" className="text-xs">{question.category}</Badge>
                        </div>
                        <Zap className="h-4 w-4 text-orange-500" />
                      </div>
                    </GlassmorphicCard>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="h-4 w-4 text-orange-600" />
                  </div>
                )}
                
                <div className="relative group">
                  <div
                    className={`max-w-[85%] p-4 rounded-2xl ${
                      msg.role === "user"
                        ? "bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg"
                        : "bg-white shadow-md text-gray-800 border border-gray-100"
                    }`}
                  >
                    <p className="text-sm leading-relaxed">
                      {msg.isTyping ? (
                        <div className="flex items-center gap-2">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          </div>
                          <span className="text-gray-600">{msg.content}</span>
                        </div>
                      ) : (
                        msg.content
                      )}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs opacity-70">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {!msg.isTyping && msg.role === 'assistant' && (
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-6 w-6 p-0"
                            onClick={() => copyToClipboard(msg.content, msg.id)}
                          >
                            <Copy className={`h-3 w-3 ${copiedMessageId === msg.id ? 'text-green-600' : 'text-gray-400'}`} />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-6 w-6 p-0"
                            onClick={() => handleQuickReaction(msg.id, 'like')}
                          >
                            <ThumbsUp className="h-3 w-3 text-gray-400 hover:text-green-600" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="h-6 w-6 p-0"
                            onClick={() => handleQuickReaction(msg.id, 'dislike')}
                          >
                            <ThumbsDown className="h-3 w-3 text-gray-400 hover:text-red-600" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                  {copiedMessageId === msg.id && (
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded">
                      Copied!
                    </div>
                  )}
                </div>

                {msg.role === "user" && (
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-blue-600" />
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Enhanced Input Area */}
      <div className="bg-white border-t border-gray-200 flex-shrink-0">
        {/* Smart Suggestions */}
        {showSuggestions && messages.length > 0 && (
          <div className="px-4 pt-3 pb-2 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="h-4 w-4 text-orange-500" />
              <span className="text-xs font-medium text-gray-600">Suggested follow-ups:</span>
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-4 w-4 p-0 ml-auto"
                onClick={() => setShowSuggestions(false)}
              >
                ×
              </Button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {smartSuggestions.map((suggestion, index) => (
                <Button 
                  key={index}
                  size="sm" 
                  variant="outline" 
                  className="text-xs whitespace-nowrap"
                  onClick={() => {
                    setMessage(suggestion);
                    setTimeout(() => handleSendMessage(), 100);
                  }}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        )}
        
        <div className="p-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me anything about loans, credit, investments, or financial planning..."
                className="w-full p-4 border border-gray-200 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent pr-12 transition-all duration-200"
                rows={1}
                data-testid="input-coach-message"
              />
              {message.trim() && (
                <div className="absolute right-3 top-3 text-xs text-gray-400">
                  {message.length}/500
                </div>
              )}
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || sendMessageMutation.isPending}
              className={`bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-4 rounded-2xl transition-all duration-200 ${
                message.trim() ? 'scale-100' : 'scale-95'
              }`}
              data-testid="button-send-message"
            >
              {sendMessageMutation.isPending ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          
          {/* Enhanced Features Notice */}
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                <span>AI Online</span>
              </div>
              <div className="flex items-center gap-1">
                <Star className="h-3 w-3 text-yellow-500" />
                <span>Personalized advice</span>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 text-xs border border-purple-200">
              <Sparkles className="h-3 w-3 mr-1" />
              Pro features enabled
            </Badge>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}