import { useEffect, useState } from "react";
import { GlassCard } from "../components/Glasscard";
import { SentimentBadge } from "../components/SentimentBadge";
import { supabase } from "../integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import {
  Trash2,
  Shield,
  TrendingUp,
  TrendingDown,
  Minus,
  LogOut,
  Home,
} from "lucide-react";
import { useToast } from "../hooks/use-toast";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import MagicBento from "../components/MagicBento";

interface Feedback {
  id: string;
  content: string;
  sentiment: "positive" | "negative" | "neutral";
  sentiment_score: number;
  created_at: string;
  user_id: string | null;
  category?: string | null; // Add category field
}

// Define colors for sentiment types
const SENTIMENT_COLORS = {
  positive: "#5AD0E6",
  negative: "#F06292",
  neutral: "#9CA3AF",
};

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const sentimentCounts = {
    positive: feedbacks.filter((f) => f.sentiment === "positive").length,
    negative: feedbacks.filter((f) => f.sentiment === "negative").length,
    neutral: feedbacks.filter((f) => f.sentiment === "neutral").length,
  };

  const chartData = [
    {
      name: "Positive",
      value: sentimentCounts.positive,
      color: SENTIMENT_COLORS.positive,
    },
    {
      name: "Negative",
      value: sentimentCounts.negative,
      color: SENTIMENT_COLORS.negative,
    },
    {
      name: "Neutral",
      value: sentimentCounts.neutral,
      color: SENTIMENT_COLORS.neutral,
    },
  ];

  const barChartData = [
    {
      name: "Ratings",
      positive: sentimentCounts.positive,
      negative: sentimentCounts.negative,
      neutral: sentimentCounts.neutral,
    },
  ];

  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setSession(session);

      // If no session, redirect to login immediately
      if (!session) {
        navigate("/admin-login");
        setIsLoading(false);
        return;
      }

      // If we have a session, check admin privileges
      checkAdminPrivileges(session.user.id);
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        navigate("/admin-login");
      } else {
        checkAdminPrivileges(session.user.id);
      }
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [navigate]);

  const checkAdminPrivileges = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();

      if (error || !data) {
        toast({
          title: "Access Denied",
          description: "You don't have admin privileges.",
          variant: "destructive",
        });
        navigate("/admin-login");
        setIsAdmin(false);
      } else {
        setIsAdmin(true);
        loadFeedbacks();
      }
    } catch (err) {
      toast({
        title: "Error",
        description:
          "An unexpected error occurred while checking permissions.",
        variant: "destructive",
      });
      navigate("/admin-login");
      setIsAdmin(false);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFeedbacks = async () => {
    const { data, error } = await supabase
      .from("feedback")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load feedback data.",
        variant: "destructive",
      });
    } else {
      setFeedbacks((data || []) as Feedback[]);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("feedback").delete().eq("id", id);
    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete feedback.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Feedback deleted successfully.",
      });
      loadFeedbacks();
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    // Set intentional logout flag before signing out
    localStorage.setItem('intentionalLogout', 'true');
    await supabase.auth.signOut();
    // Force a full page reload to ensure clean state and redirect to home
    window.location.href = "/";
  };

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If not admin, don't render the dashboard
  if (!isAdmin) {
    return null;
  }

  return (
    <MagicBento enableSpotlight={true}>
      <div className="min-h-screen bg-gradient-hero">
        {/* Navbar with custom Sign Out button */}
        <div className="fixed top-0 left-0 w-full z-50 backdrop-blur-xl bg-white/10 border-b border-white/10 flex justify-between items-center px-8 py-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => navigate("/")}
              className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-5 py-2 rounded-xl shadow-lg hover:opacity-90 transition-all flex items-center gap-2"
            >
              <Home className="w-5 h-5" /> Home
            </Button>
            <Button
              onClick={handleLogout}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-5 py-2 rounded-xl shadow-lg hover:opacity-90 transition-all flex items-center gap-2"
            >
              <LogOut className="w-5 h-5" /> Sign Out
            </Button>
          </div>
        </div>

        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-40 left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
        </div>

        <main className="container mx-auto px-4 pt-32 pb-12 relative z-10">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Shield className="w-8 h-8 text-primary" />
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Feedback Analysis
              </h1>
            </div>
            <p className="text-muted-foreground">
              Feedback analysis and management
            </p>
          </div>

          {/* Rating Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <GlassCard className="p-6" enableTilt={true} enableMagnetism={true}>
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-500/20">
                  <TrendingUp className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Positive Ratings</p>
                  <p className="text-2xl font-bold text-green-500">
                    {sentimentCounts.positive}
                  </p>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6" enableTilt={true} enableMagnetism={true}>
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-red-500/20">
                  <TrendingDown className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Negative Ratings</p>
                  <p className="text-2xl font-bold text-red-500">
                    {sentimentCounts.negative}
                  </p>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6" enableTilt={true} enableMagnetism={true}>
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-gray-500/20">
                  <Minus className="w-6 h-6 text-gray-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Neutral Ratings</p>
                  <p className="text-2xl font-bold text-gray-500">
                    {sentimentCounts.neutral}
                  </p>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <GlassCard className="p-6" enableTilt={true} enableMagnetism={true}>
              <h2 className="text-xl font-semibold mb-4">
                Sentiment Distribution (Bar Chart)
              </h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="positive"
                      fill={SENTIMENT_COLORS.positive}
                      name="Positive"
                    />
                    <Bar
                      dataKey="negative"
                      fill={SENTIMENT_COLORS.negative}
                      name="Negative"
                    />
                    <Bar
                      dataKey="neutral"
                      fill={SENTIMENT_COLORS.neutral}
                      name="Neutral"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            <GlassCard className="p-6" enableTilt={true} enableMagnetism={true}>
              <h2 className="text-xl font-semibold mb-4">
                Sentiment Distribution (Pie Chart)
              </h2>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name}: ${(percent as number * 100).toFixed(0)}%`
                      }
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          {/* Recent Feedback */}
          <GlassCard className="mb-8" enableTilt={true} enableMagnetism={true}>
            <div className="flex items-center justify-between mb-6 p-6 pb-0">
              <h2 className="text-2xl font-semibold">Recent Feedback</h2>
              <div className="text-sm text-muted-foreground">
                Total: {feedbacks.length} submissions
              </div>
            </div>

            {feedbacks.length === 0 ? (
              <div className="p-6 text-center text-muted-foreground">
                No feedback submissions yet.
              </div>
            ) : (
              <div className="space-y-4 p-6 pt-0">
                {feedbacks.slice(0, 5).map((feedback) => (
                  <div
                    key={feedback.id}
                    className="p-4 rounded-xl bg-card/30 border border-glass-border/30 hover:bg-card/40 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <SentimentBadge
                          sentiment={feedback.sentiment}
                          score={feedback.sentiment_score}
                        />
                        <span className="text-xs text-muted-foreground">
                          {new Date(feedback.created_at).toLocaleString()}
                        </span>
                        {/* Display category if available */}
                        {feedback.category && (
                          <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                            {feedback.category.replace('_', ' ')}
                          </span>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(feedback.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-foreground mb-2">{feedback.content}</p>
                    <div className="text-xs text-muted-foreground">
                      User ID: {feedback.user_id || "Anonymous"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </main>
      </div>
    </MagicBento>
  );
}