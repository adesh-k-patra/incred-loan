import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAuthHeaders } from "@/lib/auth";
import { 
  ArrowLeft,
  BookOpen,
  Play,
  Clock,
  Star,
  Users,
  Calendar,
  TrendingUp,
  Award,
  Video,
  FileText,
  User,
  ChevronRight,
  Bookmark,
  Eye,
  Heart,
  Share2,
  Crown
} from "lucide-react";

interface ContentItem {
  id: string;
  title: string;
  description: string;
  type: "video" | "article" | "course";
  duration: string;
  creator: {
    name: string;
    avatar: string;
    verified: boolean;
  };
  rating: number;
  views: number;
  category: string;
  thumbnail: string;
  ctaText?: string;
  isBookmarked?: boolean;
  price?: number;
  originalPrice?: number;
  isPaid?: boolean;
  isTrial?: boolean;
}

interface CreatorVideo {
  id: string;
  title: string;
  creator: {
    name: string;
    avatar: string;
    followers: string;
    expertise: string;
  };
  duration: string;
  views: string;
  thumbnail: string;
  linkedinOptimized: boolean;
}

interface LiveSession {
  id: string;
  title: string;
  creator: string;
  scheduledAt: Date;
  duration: string;
  participants: number;
  maxParticipants: number;
  isPremium: boolean;
}

export default function Learn() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Mock creator videos data
  const creatorVideos: CreatorVideo[] = [
    {
      id: "video-1",
      title: "5 Credit Score Hacks That Actually Work",
      creator: {
        name: "Karan Anand",
        avatar: "KA",
        followers: "2.1M",
        expertise: "Credit Expert & Financial Coach"
      },
      duration: "0:58",
      views: "1.2M",
      thumbnail: "📈",
      linkedinOptimized: true
    },
    {
      id: "video-2", 
      title: "EMI vs Lump Sum - What Banks Don't Tell You",
      creator: {
        name: "Priya Sharma",
        avatar: "PS",
        followers: "890K",
        expertise: "Investment Strategist"
      },
      duration: "1:02",
      views: "567K",
      thumbnail: "💰",
      linkedinOptimized: true
    },
    {
      id: "video-3",
      title: "How I Increased My Credit Score by 200 Points",
      creator: {
        name: "Rohit Agarwal", 
        avatar: "RA",
        followers: "1.5M",
        expertise: "Personal Finance Guru"
      },
      duration: "0:55",
      views: "2.3M",
      thumbnail: "🚀",
      linkedinOptimized: true
    }
  ];

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, authLoading, navigate]);

  const { data: content = [], isLoading } = useQuery({
    queryKey: ["/api/learn/content", selectedCategory],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch(`/api/learn/content?category=${selectedCategory}`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch content");
      return response.json();
    },
  });

  const { data: liveSessions = [] } = useQuery({
    queryKey: ["/api/learn/sessions"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/learn/sessions", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch sessions");
      return response.json();
    },
  });

  const categories = [
    { id: "all", name: "All", count: content.length },
    { id: "credit", name: "Credit Building", count: content.filter((c: any) => c.category === 'credit').length },
    { id: "loans", name: "Smart Loans", count: content.filter((c: any) => c.category === 'loans').length },
    { id: "savings", name: "Savings", count: content.filter((c: any) => c.category === 'savings').length },
    { id: "investment", name: "Investment", count: content.filter((c: any) => c.category === 'investment').length },
    { id: "budget", name: "Budgeting", count: content.filter((c: any) => c.category === 'budget').length }
  ];

  const getContentIcon = (type: string) => {
    switch (type) {
      case "video": return Video;
      case "article": return FileText;
      case "course": return BookOpen;
      default: return BookOpen;
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-orange-500 pt-8 pb-6 px-4">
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
            <h1 className="text-white text-xl font-bold">Learn & Earn</h1>
            <p className="text-white/80 text-sm">Build wealth with knowledge</p>
          </div>
        </div>

        <GlassmorphicCard className="bg-white/10 backdrop-blur-lg border border-white/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-white font-semibold">Top Trusted Creators Content</p>
              <p className="text-white/80 text-sm">Expert financial guidance for India</p>
            </div>
          </div>
        </GlassmorphicCard>
      </div>

      {/* Creators' Short Videos Section */}
      <div className="px-4 py-4 -mt-2">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-red-500 rounded-full flex items-center justify-center">
                <Video className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">Creator Shorts</h2>
                <p className="text-sm text-gray-600">1-min finance wisdom for YouTube</p>
              </div>
            </div>
            <Badge className="bg-red-100 text-red-800 border border-red-200">
              YouTube Ready
            </Badge>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-4">
            {creatorVideos.map((video) => (
              <div key={video.id} className="flex-shrink-0 w-72">
                <GlassmorphicCard className="bg-gradient-to-br from-white to-pink-50/30 border-2 border-pink-200/50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]">
                  <div className="relative">
                    <div className="w-full h-40 bg-gradient-to-br from-pink-100 to-red-100 rounded-lg flex items-center justify-center text-6xl border border-pink-200 shadow-inner">
                      {video.thumbnail}
                    </div>
                    <div className="absolute top-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded-full">
                      {video.duration}
                    </div>
                    <div className="absolute bottom-2 left-2 bg-white/90 text-pink-600 text-xs px-2 py-1 rounded-full font-semibold">
                      {video.views} views
                    </div>
                    {video.linkedinOptimized && (
                      <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        YouTube Ready
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-3">
                    <h3 className="font-bold text-gray-900 text-sm mb-2">{video.title}</h3>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {video.creator.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{video.creator.name}</p>
                        <p className="text-xs text-gray-600">{video.creator.followers} followers</p>
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-600 mb-3">{video.creator.expertise}</p>
                    
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs" data-testid={`button-watch-${video.id}`}>
                        <Play className="h-3 w-3 mr-1" />
                        Watch on YouTube
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 border-red-200 text-red-600 hover:bg-red-50 text-xs" data-testid={`button-share-${video.id}`}>
                        <Share2 className="h-3 w-3 mr-1" />
                        Share
                      </Button>
                    </div>
                  </div>
                </GlassmorphicCard>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Sessions Banner */}
      {liveSessions.length > 0 && (
        <div className="px-4 py-4 -mt-2">
          <GlassmorphicCard className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <div>
                  <p className="font-semibold text-gray-800">Live Session Today</p>
                  <p className="text-sm text-gray-600">{liveSessions[0].title}</p>
                </div>
              </div>
              <Button size="sm" className="bg-red-500 hover:bg-red-600 text-white">
                Join Live
              </Button>
            </div>
          </GlassmorphicCard>
        </div>
      )}

      <div className="px-4 py-4">
        {/* Categories */}
        <div className="mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-gray-600 border border-gray-200"
                }`}
              >
                {category.name}
                {category.count > 0 && (
                  <span className="ml-1 opacity-70">({category.count})</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Content */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Trending Now</h2>
            <Button variant="ghost" size="sm" className="text-indigo-600">
              View All
            </Button>
          </div>

          {isLoading ? (
            <div className="grid gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg p-4 shadow-sm animate-pulse">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {content.map((item: ContentItem) => {
                const Icon = getContentIcon(item.type);
                return (
                  <GlassmorphicCard 
                    key={item.id} 
                    className="bg-white shadow-lg border-2 border-orange-100/80 hover:border-orange-300 transition-all duration-300 transform hover:scale-[1.01] cursor-pointer"
                    onClick={() => {
                      if (item.type === "course") {
                        navigate(`/course/${item.id}`);
                      } else if (item.ctaText === "Get your personalized roadmap with InCredible Wealth.") {
                        navigate("/myreport");
                      }
                    }}
                  >
                    <div className="flex gap-4">
                      {/* Enhanced Thumbnail with Icon */}
                      <div className="relative">
                        <div className="w-24 h-24 bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-orange-200/50 shadow-lg">
                          <Icon className="h-10 w-10 text-orange-600" />
                        </div>
                        
                        {/* Pricing Badge */}
                        {item.type === "course" && (
                          <div className="absolute -top-2 -right-2">
                            {!item.isPaid ? (
                              <Badge className="bg-green-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                                FREE
                              </Badge>
                            ) : item.isTrial ? (
                              <Badge className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                                FREE TRIAL
                              </Badge>
                            ) : (
                              <Badge className="bg-purple-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                                ₹{item.price}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                      
                      {/* Enhanced Content Info */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-900 text-base leading-tight mb-1">
                              {item.title}
                            </h3>
                            {/* Pricing Info for Courses */}
                            {item.type === "course" && (
                              <div className="flex items-center gap-2 mb-2">
                                {!item.isPaid ? (
                                  <span className="text-green-600 font-bold text-sm">Free Course</span>
                                ) : item.isTrial ? (
                                  <div className="flex items-center gap-2">
                                    <span className="text-blue-600 font-bold text-sm">Free Trial</span>
                                    <span className="text-gray-500 text-xs line-through">₹{item.originalPrice}</span>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="text-purple-600 font-bold text-sm">₹{item.price}</span>
                                    {item.originalPrice && item.originalPrice > (item.price || 0) && (
                                      <span className="text-gray-500 text-xs line-through">₹{item.originalPrice}</span>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <Button variant="ghost" size="sm" className="p-1 text-orange-500 hover:text-orange-600">
                            <Bookmark className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                          {item.description}
                        </p>
                        
                        {/* Enhanced Creator & Meta */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                              {item.creator?.name ? item.creator.name.split(' ').map(n => n[0]).join('') : 'U'}
                            </div>
                            <div>
                              <span className="text-xs font-semibold text-gray-800">{item.creator?.name || "Unknown Creator"}</span>
                              {item.creator?.verified && (
                                <Badge className="bg-blue-100 text-blue-800 text-xs px-1 ml-1">
                                  ✓
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{item.duration}</span>
                            </div>
                            <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-full">
                              <Star className="h-3 w-3 text-yellow-500" />
                              <span className="text-yellow-700 font-semibold">{item.rating}</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Enhanced CTA */}
                        <div className="space-y-2">
                          <Button
                            size="sm"
                            className={`w-full justify-between ${
                              item.type === "course" ? 
                                !item.isPaid ? "bg-green-500 hover:bg-green-600 text-white" :
                                item.isTrial ? "bg-blue-500 hover:bg-blue-600 text-white" :
                                "bg-purple-500 hover:bg-purple-600 text-white"
                              : "bg-orange-500 hover:bg-orange-600 text-white"
                            }`}
                            onClick={() => {
                              if (item.type === "course") {
                                navigate(`/course/${item.id}`);
                              } else if (item.ctaText === "Get your personalized roadmap with InCredible Wealth.") {
                                navigate("/myreport");
                              }
                            }}
                            data-testid={`button-${item.type}-${item.id}`}
                          >
                            <span className="font-semibold">
                              {item.type === "video" ? "Watch Now" : 
                               item.type === "article" ? "Read Article" : 
                               !item.isPaid ? "Start Free Course" :
                               item.isTrial ? "Start Free Trial" :
                               "Join Course"}
                            </span>
                            {item.type === "course" && !item.isPaid && <Crown className="h-4 w-4 text-yellow-300" />}
                            {item.type !== "course" && <ChevronRight className="h-4 w-4" />}
                          </Button>
                          
                          {/* Course Benefits */}
                          {item.type === "course" && (
                            <div className="flex items-center gap-4 text-xs text-gray-600">
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                <span>{Math.floor(item.views / 100)}K enrolled</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Award className="h-3 w-3" />
                                <span>Certificate included</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </GlassmorphicCard>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming Live Sessions */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Sessions</h3>
          <div className="space-y-3">
            {liveSessions.map((session: LiveSession) => (
              <GlassmorphicCard key={session.id} className="bg-white shadow-sm border border-orange-100/80 hover:border-orange-200 transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-xl flex items-center justify-center border border-purple-200/50 shadow-sm">
                      <Calendar className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-800">{session.title}</h4>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span>{session.creator}</span>
                        <span>•</span>
                        <span>{session.duration}</span>
                        {session.isPremium && (
                          <Badge className="bg-purple-100 text-purple-800 text-xs">
                            Premium
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-800">
                      {session.scheduledAt ? new Date(session.scheduledAt).toLocaleDateString() : 'TBD'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {session.participants}/{session.maxParticipants} joined
                    </p>
                  </div>
                </div>
                
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      if (session.isPremium) {
                        navigate("/myreport");
                      }
                    }}
                  >
                    {session.isPremium ? "Subscribe to Join" : "Book Free Session"}
                  </Button>
                </div>
              </GlassmorphicCard>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <GlassmorphicCard className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-200/80 shadow-lg">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg border border-white/20">
              <TrendingUp className="h-8 w-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-800 mb-2">Ready for Personalized Advice?</h4>
            <p className="text-sm text-gray-600 mb-4">
              Get your custom financial roadmap with CreditPro Report
            </p>
            <Button
              onClick={() => navigate("/myreport")}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              Upgrade to Premium
            </Button>
          </div>
        </GlassmorphicCard>
      </div>

      <BottomNavigation />
    </div>
  );
}