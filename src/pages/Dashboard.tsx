// Import required modules
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../integrations/supabase/client";
import { useToast } from "../hooks/use-toast";
import { Button } from "../components/ui/Button";
import { Textarea } from "../components/ui/Textarea";
import { MessageSquare, Send, LogOut } from "lucide-react";
import MagicBento from "../components/MagicBento";
import { GlassCard } from "../components/Glasscard";
import { SentimentBadge } from "../components/SentimentBadge";

export default function UserDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [session, setSession] = useState<any>(null);
  const [feedback, setFeedback] = useState("");
  const [category, setCategory] = useState<"product" | "services" | "brand_perception">("product");
  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, positive: 0, neutral: 0, negative: 0 });

  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        navigate("/");
      } else {
        setSession(data.session);
        fetchFeedbacks(data.session);
        fetchFeedbackStats(data.session);
      }
    };
    getSession();
  }, []);

  const fetchFeedbacks = async (sessionData?: any) => {
    const currentSession = sessionData || session;
    if (!currentSession?.user?.id) return;
    console.log("Fetching feedbacks for user:", currentSession.user.id);
    const { data, error } = await supabase
      .from("feedback")
      .select("*")
      .eq("user_id", currentSession.user.id)
      .order("created_at", { ascending: false })
      .limit(5);
    console.log("Feedback fetch result:", { data, error });
    if (error) {
      console.error("Error fetching feedbacks:", error);
      toast({ title: "Error", description: "Failed to load feedback." });
    } else {
      console.log("Successfully fetched feedbacks:", data);
      setFeedbacks(data);
    }
  };

  const fetchFeedbackStats = async (sessionData?: any) => {
    const currentSession = sessionData || session;
    if (!currentSession?.user?.id) return;
    console.log("Fetching feedback stats for user:", currentSession.user.id);
    const sentiments = ["positive", "neutral", "negative"];
    const counts: any = {};
    for (const s of sentiments) {
      const { count } = await supabase
        .from("feedback")
        .select("*", { count: "exact", head: true })
        .eq("user_id", currentSession.user.id)
        .eq("sentiment", s);
      counts[s] = count || 0;
      console.log(`Count for ${s} sentiment:`, count);
    }
    const { count: totalCount } = await supabase
      .from("feedback")
      .select("*", { count: "exact", head: true })
      .eq("user_id", currentSession.user.id);
    console.log("Total count:", totalCount);
    setStats({ total: totalCount || 0, ...counts });
  };

  const handleLogout = async () => {
    localStorage.setItem("intentionalLogout", "true");
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({ title: "Error", description: "Failed to log out." });
      localStorage.removeItem("intentionalLogout");
      return;
    }
    toast({ title: "Logged out successfully!", description: "Redirecting..." });
    navigate("/", { replace: true });
  };

  const handleSubmit = async () => {
    console.log("=== Dashboard handleSubmit called ===");
    console.log("Current feedback:", feedback);
    console.log("Feedback type:", typeof feedback);
    console.log("Feedback length:", feedback.length);
    console.log("Feedback trimmed length:", feedback.trim().length);

    if (feedback.trim().length < 10) {
      toast({ title: "Feedback too short!", description: "Minimum 10 characters required." });
      return;
    }

    let sentimentData;
    try {
      console.log("Calling sentiment analysis with text:", feedback);
      const { data, error } = await supabase.functions.invoke("analyze-sentiment", {
        body: { text: feedback },
      });
      console.log("AI sentiment analysis response:", { data, error });
      if (error || !data?.sentiment) {
        console.log("Using fallback sentiment analysis for:", feedback);
        sentimentData = analyzeSentimentFallback(feedback);
      } else {
        console.log("Using AI sentiment analysis for:", feedback, "Result:", data);
        sentimentData = {
          sentiment: data.sentiment,
          score: Math.max(0, Math.min(1, data.score || 0.5)),
        };
      }
    } catch (error) {
      console.log("Error in AI sentiment analysis, using fallback for:", feedback, "Error:", error);
      sentimentData = analyzeSentimentFallback(feedback);
    }

    console.log("Final sentiment data for insertion:", sentimentData);

    const { error } = await supabase.from("feedback").insert({
      content: feedback,
      user_id: session?.user?.id,
      sentiment: sentimentData.sentiment,
      sentiment_score: sentimentData.score,
      category: category, // Add category to the insert
    });

    if (error) {
      console.error("Error inserting feedback:", error);
      toast({ title: "Error", description: "Failed to submit feedback." });
    } else {
      toast({ title: "Feedback submitted successfully!" });
      setFeedback("");
      // Reset category to default
      setCategory("product");
      fetchFeedbacks();
      fetchFeedbackStats();
    }
  };

  return (
    <MagicBento enableSpotlight={true}>
      <div className="min-h-screen bg-[#0f021f] text-white p-6">
        {/* Header */}
        <div className="flex justify-between items-center bg-[#1a0933] rounded-2xl p-6 shadow-[0_0_20px_rgba(147,51,234,0.3)] mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-full">
              <MessageSquare className="text-white" size={26} />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 to-purple-500 text-transparent bg-clip-text">
                User Dashboard
              </h1>
              <p className="text-sm text-gray-300">{session?.user?.email}</p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 transition-all text-white font-semibold"
          >
            <LogOut size={18} className="mr-2" /> Logout
          </Button>
        </div>

        {/* Feedback Input */}
        <div className="grid md:grid-cols-2 gap-6">
          <GlassCard className="rounded-2xl p-6" enableTilt enableMagnetism>
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-3 rounded-full">
                <Send className="text-white" size={20} />
              </div>
              <h2 className="text-2xl font-semibold bg-gradient-to-r from-indigo-400 to-purple-500 text-transparent bg-clip-text">
                Submit New Feedback
              </h2>
            </div>

            {/* Category Selection */}
            <div className="mb-4">
              <label className="text-lg font-semibold mb-3 block">Feedback Category</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Button
                  type="button"
                  onClick={() => setCategory("product")}
                  className={`py-2 px-3 rounded-lg transition-all text-sm ${category === "product"
                      ? "bg-indigo-500 text-white"
                      : "bg-[#120624] hover:bg-[#1a0933]"
                    }`}
                >
                  Product
                </Button>
                <Button
                  type="button"
                  onClick={() => setCategory("services")}
                  className={`py-2 px-3 rounded-lg transition-all text-sm ${category === "services"
                      ? "bg-indigo-500 text-white"
                      : "bg-[#120624] hover:bg-[#1a0933]"
                    }`}
                >
                  Services
                </Button>
                <Button
                  type="button"
                  onClick={() => setCategory("brand_perception")}
                  className={`py-2 px-3 rounded-lg transition-all text-sm ${category === "brand_perception"
                      ? "bg-indigo-500 text-white"
                      : "bg-[#120624] hover:bg-[#1a0933]"
                    }`}
                >
                  Brand Perception
                </Button>
              </div>
            </div>

            <Textarea
              placeholder="Share your feedback here... (minimum 10 characters)"
              value={feedback}
              onChange={(e: any) => setFeedback(e.target.value)}
              className="bg-[#120624] border-none text-white focus:ring-2 focus:ring-purple-600"
              rows={5}
            />
            <p className="text-sm text-gray-400 mt-2">{feedback.length}/1000 characters</p>
            <Button
              onClick={handleSubmit}
              className="mt-4 w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:opacity-90 transition-all text-white font-semibold py-3 rounded-xl"
            >
              <Send size={18} className="mr-2" /> Submit Feedback
            </Button>
          </GlassCard>

          <GlassCard className="rounded-2xl p-6" enableTilt enableMagnetism>
            <h2 className="text-2xl font-semibold bg-gradient-to-r from-indigo-400 to-purple-500 text-transparent bg-clip-text mb-4">
              Your Statistics
            </h2>
            <div className="space-y-3 text-lg">
              <p className="flex justify-between"><span>Total</span><span className="font-semibold">{stats.total}</span></p>
              <p className="flex justify-between"><span>Positive</span><span className="text-green-400 font-semibold">{stats.positive}</span></p>
              <p className="flex justify-between"><span>Neutral</span><span className="text-gray-400 font-semibold">{stats.neutral}</span></p>
              <p className="flex justify-between"><span>Negative</span><span className="text-red-400 font-semibold">{stats.negative}</span></p>
            </div>
          </GlassCard>
        </div>

        {/* Recent Feedback */}
        <GlassCard className="rounded-2xl p-6 mt-6" enableTilt enableMagnetism>
          <h2 className="text-2xl font-semibold bg-gradient-to-r from-indigo-400 to-purple-500 text-transparent bg-clip-text mb-4">
            Recent Feedback (Last 5)
          </h2>
          {feedbacks.length === 0 ? (
            <p className="text-gray-400">No feedback yet.</p>
          ) : (
            feedbacks.map((fb, i) => (
              <div
                key={i}
                className="p-4 mb-3 bg-[#120624] rounded-xl hover:shadow-[0_0_10px_rgba(147,51,234,0.3)] transition-all"
              >
                <SentimentBadge sentiment={fb.sentiment} />
                <p className="mt-2 text-gray-300">{fb.content}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {new Date(fb.created_at).toLocaleDateString()}
                </p>
              </div>
            ))
          )}
        </GlassCard>
      </div>
    </MagicBento>
  );
}

// Enhanced sentiment analysis with comprehensive word lists and improved logic
const analyzeSentimentFallback = (text: string) => {
  console.log("=== Analyzing sentiment for text:", text, "===");

  // Handle empty or invalid input
  if (!text || typeof text !== "string") {
    console.log("Invalid input, returning neutral");
    return { sentiment: "neutral", score: 0.5 };
  }

  // Normalize text
  let textLower = text.toLowerCase().replace(/'/g, "'");
  textLower = textLower
    .replace(/\bdidn't\b/g, "did not")
    .replace(/\bwasn't\b/g, "was not")
    .replace(/\bweren't\b/g, "were not")
    .replace(/\bcan't\b/g, "cannot")
    .replace(/\bdoesn't\b/g, "does not")
    .replace(/\bdon't\b/g, "do not");

  // Comprehensive positive words list
  const positiveWords = [
    // General positive words
    "good", "great", "excellent", "amazing", "wonderful", "fantastic", "love", "like",
    "happy", "pleased", "satisfied", "awesome", "brilliant", "outstanding", "superb",
    "perfect", "incredible", "marvelous", "terrific", "fabulous", "splendid", "delighted",
    "thrilled", "joyful", "grateful", "appreciate", "recommend", "best", "clear", "helpful",
    "effective", "valuable", "insightful", "informative", "useful", "organized", "productive",
    "motivated", "efficient", "reliable", "responsible", "timely", "focused", "awesome",

    // Achievement words
    "accomplished", "achieved", "succeeded", "excelled", "handled", "managed", "completed",
    "finished", "mastered", "perfected", "resolved", "fixed", "solved", "improved",

    // Quality words
    "high-quality", "quality", "exceptional", "remarkable", "superior", "premium",

    // Skill words
    "skilled", "talented", "expert", "proficient", "capable", "competent", "qualified",
    "experienced", "knowledgeable", "smart", "intelligent", "clever", "bright",

    // Attitude words
    "positive", "enthusiastic", "passionate", "dedicated", "committed", "devoted",
    "loyal", "faithful", "trustworthy", "dependable", "reliable", "consistent",

    // Action words
    "innovative", "creative", "imaginative", "inventive", "original", "unique",
    "thinking", "fresh", "perspectives", "insightful", "inspiring", "motivates",
    "inspires", "motivate", "innovation", "solution", "implement", "implemented",
    "solutions", "bring", "brings", "delivers", "delivered", "provides", "provided",

    // Performance words
    "exceeds", "exceed", "surpasses", "surpass", "outstanding", "exceptional",
    "remarkable", "impressive", "significant", "substantial", "considerable",
    "meets", "meet", "fulfills", "fulfill", "achieves", "achieve", "attains", "attain",

    // Teamwork words
    "collaborative", "teamwork", "cooperative", "supportive", "helpful", "assisting",
    "assists", "supports", "support", "team", "collegial", "collegiality",

    // Communication words
    "communicate", "communicates", "communication", "articulate", "articulation",
    "expresses", "express", "clearly", "effectively", "effectiveness",
    "discussions", // Added this missing word

    // Personal qualities
    "professional", "professionalism", "dedication", "commitment", "focus",
    "focused", "attention", "detail", "demonstrates", "demonstrate", "shows", "show",
    "exhibits", "exhibit", "displays", "display", "proactive", "initiative",
    "takes initiative", "goes above and beyond", "above and beyond",

    // Results words
    "benefited", "benefits", "benefit", "enhanced", "enhances", "enhance",
    "improved", "improves", "improve", "improvement", "gains", "gain",
    "success", "successful", "successfully", "wins", "win", "won",

    // Adverbs that intensify positives
    "truly", "really", "very", "extremely", "incredibly", "absolutely", "totally",
    "completely", "fully", "entirely", "wholly", "greatly", "significantly",
    "substantially", "considerably", "remarkably", "notably", "distinctly"
  ];

  // Comprehensive negative words list
  const negativeWords = [
    // General negative words
    "bad", "terrible", "awful", "horrible", "hate", "dislike", "angry", "frustrated",
    "disappointed", "upset", "worst", "useless", "worthless", "ridiculous", "stupid",
    "failed", "failure", "problem", "issue", "confusing", "difficult", "annoying",
    "vague", "mistake", "wrong", "flawed", "poor", "unsatisfactory", "disengaged",
    "inactive", "unresponsive", "withdrawn", "apathetic", "missing", "lacked", "lack",

    // Performance issues
    "inefficient", "ineffective", "ineffectiveness", "unreliable", "inconsistent",
    "unfocused", "unorganized", "disorganized", "chaotic", "messy", "cluttered",

    // Time issues
    "delay", "delayed", "delays", "late", "behind", "behind schedule", "overdue",
    "slow", "sluggish", "lagging", "lag", "lags",

    // Quality issues
    "defective", "faulty", "broken", "damaged", "ruined", "spoiled", "ruin", "spoil",

    // Skill issues
    "incompetent", "incapable", "unable", "inept", "clumsy", "awkward", "bungling",

    // Attitude issues
    "negative", "pessimistic", "cynical", "skeptical", "doubtful", "suspicious",
    "untrustworthy", "unreliable", "undependable", "irresponsible", "unprofessional",

    // Communication issues
    "unclear", "confusing", "confusion", "misunderstanding", "misunderstand",
    "misunderstood", "miscommunication", "uncommunicative", "unresponsive",

    // Teamwork issues
    "uncooperative", "unsupportive", "unhelpful", "obstructive", "disruptive",
    "disrupts", "disrupt", "interferes", "interfere", "interference",

    // Work issues
    "unproductive", "counterproductive", "wasteful", "waste", "wastes", "wasting",
    "unmotivated", "lazy", "lethargic", "apathetic", "indifferent", "careless",
    "reckless", "risky", "dangerous", "hazardous", "unsafe",

    // Behavioral issues
    "rude", "impolite", "disrespectful", "disrespect", "insensitive", "inconsiderate",
    "uncooperative", "difficult", "troublesome", "problematic", "challenging",

    // Adverbs that intensify negatives
    "not", "no", "never", "nothing", "nowhere", "nobody", "none", "neither",
    "nor", "neither", "barely", "hardly", "scarcely", "seldom", "rarely"
  ];

  // Function to escape special regex characters
  const escapeRegExp = (string: string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  };

  // Create regex patterns with word boundaries and proper escaping
  const positiveRegex = new RegExp("\\b(" + positiveWords.map(escapeRegExp).join("|") + ")\\b", "gi");
  const negativeRegex = new RegExp("\\b(" + negativeWords.map(escapeRegExp).join("|") + ")\\b", "gi");

  const positiveMatches = textLower.match(positiveRegex) || [];
  const negativeMatches = textLower.match(negativeRegex) || [];

  let positiveScore = positiveMatches.length;
  let negativeScore = negativeMatches.length;

  // Strong negative phrases that get extra weight
  const strongNegativePhrases = [
    "not good", "not great", "not happy", "not satisfied", "not pleased",
    "very bad", "really terrible", "extremely awful", "absolutely horrible",
    "completely disappointed", "totally frustrated", "extremely upset",
    "did not contribute", "did not help", "did not work", "lacked structure",
    "key data missing", "spend too much time", "too much time",
    "delays progress", "delay progress", "behind schedule",
    "inefficient", "time-consuming", "unproductive", "often need reminders",
    "requires reminders", "needs reminders", "lack initiative", "not proactive",
    "takes too long", "too dependent", "needs supervision", "misses deadlines",
    "needs reminders to complete tasks", "goes against", "works against",
    "counter to", "opposite of", "contrary to"
  ];

  strongNegativePhrases.forEach((phrase) => {
    if (textLower.includes(phrase)) {
      negativeScore += 2;
    }
  });

  // Strong positive phrases that get extra weight
  const strongPositivePhrases = [
    "goes above and beyond", "above and beyond", "out of this world",
    "exceptional quality", "outstanding work", "remarkable achievement",
    "extraordinary effort", "incredible dedication", "truly impressive",
    "absolutely fantastic", "extremely helpful", "incredibly valuable",
    "significantly improved", "greatly enhanced", "substantially benefited"
  ];

  strongPositivePhrases.forEach((phrase) => {
    if (textLower.includes(phrase)) {
      positiveScore += 2;
    }
  });

  const total = positiveScore + negativeScore;

  // Handle cases with no sentiment words found
  if (total === 0) {
    // Check for implicit negatives
    const implicitNegatives = [
      "didn't", "did not", "was not", "were not", "not good", "not helpful",
      "not clear", "not effective", "missing", "lacked", "no data", "no contribution",
      "need reminders", "requires reminders", "often need reminders",
      "spend too much time", "too much time", "delays progress", "behind schedule",
      "delay progress", "cannot", "can not", "won't", "will not"
    ];

    if (implicitNegatives.some((p) => textLower.includes(p))) {
      return { sentiment: "negative", score: 0.2 };
    }

    // Check for implicit positives
    const implicitPositives = [
      "always", "constantly", "continuously", "consistently", "regularly",
      "frequently", "often", "regular basis", "on time", "punctual",
      "prompt", "quick", "fast", "rapid", "swift", "immediate"
    ];

    if (implicitPositives.some((p) => textLower.includes(p))) {
      return { sentiment: "positive", score: 0.8 };
    }

    return { sentiment: "neutral", score: 0.5 };
  }

  // Determine sentiment based on scores
  if (negativeScore > positiveScore) {
    const score = Math.max(0.1, 0.5 - (negativeScore / (negativeScore + positiveScore)) * 0.5);
    return { sentiment: "negative", score: score };
  }

  if (positiveScore > negativeScore) {
    const score = Math.min(0.9, 0.5 + (positiveScore / (negativeScore + positiveScore)) * 0.5);
    return { sentiment: "positive", score: score };
  }

  // Equal positive and negative scores
  return { sentiment: "neutral", score: 0.5 };
};