import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getAuthHeaders } from "@/lib/auth";
import { 
  ArrowLeft,
  Activity,
  Target,
  Trophy,
  Users,
  Gift,
  Calendar,
  Zap,
  Award,
  TrendingUp,
  Clock,
  Star
} from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  duration: string;
  reward: number;
  type: "steps" | "workout" | "streak";
  status: "active" | "completed" | "upcoming";
}

interface LeaderboardEntry {
  rank: number;
  name: string;
  points: number;
  streak: number;
  isCurrentUser: boolean;
}

export default function Fitness() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [selectedTab, setSelectedTab] = useState<"challenges" | "leaderboard" | "rewards">("challenges");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, authLoading, navigate]);

  const { data: fitnessData, isLoading } = useQuery({
    queryKey: ["/api/fitness"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/fitness", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch fitness data");
      return response.json();
    },
  });

  const { data: challenges = [] } = useQuery({
    queryKey: ["/api/fitness/challenges"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/fitness/challenges", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch challenges");
      return response.json();
    },
  });

  const { data: leaderboard = [] } = useQuery({
    queryKey: ["/api/fitness/leaderboard"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/fitness/leaderboard", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch leaderboard");
      return response.json();
    },
  });

  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      const response = await fetch("/api/fitness/challenges/join", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ challengeId }),
      });
      if (!response.ok) throw new Error("Failed to join challenge");
      return response.json();
    }
  });

  const connectAppMutation = useMutation({
    mutationFn: async (appType: "google_fit" | "apple_health") => {
      const response = await fetch("/api/fitness/connect", {
        method: "POST",
        headers: {
          ...getAuthHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ appType }),
      });
      if (!response.ok) throw new Error("Failed to connect app");
      return response.json();
    }
  });

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return "bg-green-500";
    if (progress >= 75) return "bg-blue-500";
    if (progress >= 50) return "bg-yellow-500";
    return "bg-gray-300";
  };

  const getChallengeIcon = (type: string) => {
    switch (type) {
      case "steps": return Activity;
      case "workout": return Zap;
      case "streak": return Target;
      default: return Activity;
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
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
            <h1 className="text-white text-xl font-bold">InCredFit</h1>
            <p className="text-white/80 text-sm">Run for your credit</p>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-3 gap-4">
          <GlassmorphicCard className="bg-white/10 backdrop-blur-lg border border-white/20 text-center">
            <Gift className="h-6 w-6 text-white mx-auto mb-1" />
            <p className="text-white text-lg font-bold">{fitnessData?.totalPoints || 0}</p>
            <p className="text-white/80 text-xs">Total Points</p>
          </GlassmorphicCard>
          
          <GlassmorphicCard className="bg-white/10 backdrop-blur-lg border border-white/20 text-center">
            <Target className="h-6 w-6 text-white mx-auto mb-1" />
            <p className="text-white text-lg font-bold">{fitnessData?.activeStreak || 0}</p>
            <p className="text-white/80 text-xs">Day Streak</p>
          </GlassmorphicCard>
          
          <GlassmorphicCard className="bg-white/10 backdrop-blur-lg border border-white/20 text-center">
            <Trophy className="h-6 w-6 text-white mx-auto mb-1" />
            <p className="text-white text-lg font-bold">#{fitnessData?.rank || "--"}</p>
            <p className="text-white/80 text-xs">Leaderboard</p>
          </GlassmorphicCard>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="px-4 py-4 -mt-2">
        <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
          <button
            onClick={() => setSelectedTab("challenges")}
            className={`flex-1 text-center py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              selectedTab === "challenges"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600"
            }`}
          >
            Challenges
          </button>
          <button
            onClick={() => setSelectedTab("leaderboard")}
            className={`flex-1 text-center py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              selectedTab === "leaderboard"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600"
            }`}
          >
            Leaderboard
          </button>
          <button
            onClick={() => setSelectedTab("rewards")}
            className={`flex-1 text-center py-2 px-4 rounded-md text-sm font-medium transition-colors ${
              selectedTab === "rewards"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600"
            }`}
          >
            Rewards
          </button>
        </div>

        {/* Challenges Tab */}
        {selectedTab === "challenges" && (
          <div>
            {!fitnessData?.isConnected && (
              <GlassmorphicCard className="bg-blue-50 border border-blue-200 mb-6">
                <div className="text-center">
                  <Activity className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                  <h3 className="font-semibold text-gray-800 mb-2">Connect Your Fitness App</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Link Google Fit or Apple Health to start earning points
                  </p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => connectAppMutation.mutate("google_fit")}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                      disabled={connectAppMutation.isPending}
                    >
                      Connect Google Fit
                    </Button>
                    <Button
                      onClick={() => connectAppMutation.mutate("apple_health")}
                      variant="outline"
                      className="flex-1"
                      disabled={connectAppMutation.isPending}
                    >
                      Apple Health
                    </Button>
                  </div>
                </div>
              </GlassmorphicCard>
            )}

            <div className="space-y-4">
              {challenges.map((challenge: Challenge) => {
                const Icon = getChallengeIcon(challenge.type);
                const progress = Math.min((challenge.current / challenge.target) * 100, 100);
                
                return (
                  <GlassmorphicCard key={challenge.id} className="bg-white shadow-md">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          challenge.status === "completed" ? "bg-green-100" : "bg-blue-100"
                        }`}>
                          <Icon className={`h-6 w-6 ${
                            challenge.status === "completed" ? "text-green-600" : "text-blue-600"
                          }`} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">{challenge.title}</h3>
                          <p className="text-sm text-gray-600">{challenge.description}</p>
                        </div>
                      </div>
                      <Badge className={
                        challenge.status === "completed"
                          ? "bg-green-100 text-green-800"
                          : challenge.status === "active"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }>
                        {challenge.status}
                      </Badge>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-medium">
                          {challenge.current.toLocaleString()} / {challenge.target.toLocaleString()} {challenge.unit}
                        </span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{challenge.duration}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Gift className="h-4 w-4" />
                          <span>{challenge.reward} points</span>
                        </div>
                      </div>
                      
                      {challenge.status === "upcoming" && (
                        <Button
                          onClick={() => joinChallengeMutation.mutate(challenge.id)}
                          size="sm"
                          disabled={joinChallengeMutation.isPending}
                        >
                          Join Challenge
                        </Button>
                      )}
                    </div>
                  </GlassmorphicCard>
                );
              })}
            </div>
          </div>
        )}

        {/* Leaderboard Tab */}
        {selectedTab === "leaderboard" && (
          <div>
            <GlassmorphicCard className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 mb-6">
              <div className="text-center">
                <Trophy className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-800 mb-1">Cultfit Partnership</h3>
                <p className="text-sm text-gray-600">
                  Top weekly performer wins 1-year Cultfit subscription!
                </p>
              </div>
            </GlassmorphicCard>

            <div className="space-y-3">
              {leaderboard.map((entry: LeaderboardEntry, index: number) => (
                <GlassmorphicCard 
                  key={index} 
                  className={`bg-white shadow-sm ${entry.isCurrentUser ? 'ring-2 ring-blue-500' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        entry.rank === 1 ? "bg-yellow-100 text-yellow-800" :
                        entry.rank === 2 ? "bg-gray-100 text-gray-800" :
                        entry.rank === 3 ? "bg-orange-100 text-orange-800" :
                        "bg-blue-100 text-blue-800"
                      }`}>
                        {entry.rank === 1 ? "👑" : entry.rank}
                      </div>
                      <div>
                        <p className={`font-medium ${entry.isCurrentUser ? 'text-blue-600' : 'text-gray-800'}`}>
                          {entry.name} {entry.isCurrentUser && "(You)"}
                        </p>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span>{entry.points} points</span>
                          <span>•</span>
                          <span>{entry.streak} day streak</span>
                        </div>
                      </div>
                    </div>
                    {entry.rank <= 3 && (
                      <Award className={`h-5 w-5 ${
                        entry.rank === 1 ? "text-yellow-500" :
                        entry.rank === 2 ? "text-gray-500" :
                        "text-orange-500"
                      }`} />
                    )}
                  </div>
                </GlassmorphicCard>
              ))}
            </div>
          </div>
        )}

        {/* Rewards Tab */}
        {selectedTab === "rewards" && (
          <div>
            <GlassmorphicCard className="bg-green-50 border border-green-200 mb-6">
              <div className="text-center">
                <Gift className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-800 mb-1">Available Points</h3>
                <p className="text-2xl font-bold text-green-600 mb-2">
                  {fitnessData?.availablePoints || 0}
                </p>
                <p className="text-sm text-gray-600">Ready to redeem</p>
              </div>
            </GlassmorphicCard>

            <div className="space-y-4">
              <GlassmorphicCard className="bg-white shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">Interest Rate Boost</h3>
                      <p className="text-sm text-gray-600">0.25% off on next loan</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600">500 pts</p>
                    <Button size="sm" variant="outline">Redeem</Button>
                  </div>
                </div>
              </GlassmorphicCard>

              <GlassmorphicCard className="bg-white shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <Star className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">MyReport Pro Month</h3>
                      <p className="text-sm text-gray-600">Free premium subscription</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-purple-600">1000 pts</p>
                    <Button size="sm" variant="outline">Redeem</Button>
                  </div>
                </div>
              </GlassmorphicCard>

              <GlassmorphicCard className="bg-white shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Users className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">1-on-1 Coach Session</h3>
                      <p className="text-sm text-gray-600">30-min personal consultation</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-orange-600">1500 pts</p>
                    <Button size="sm" variant="outline">Redeem</Button>
                  </div>
                </div>
              </GlassmorphicCard>
            </div>
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}