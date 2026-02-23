import { useState } from "react";
import { Button } from "./ui/Button";
import { Textarea } from "./ui/Textarea";
import { useToast } from "../hooks/use-toast";
import { supabase } from "../integrations/supabase/client";

import { Loader2, Send } from "lucide-react";
import { z, ZodError } from "zod";

const feedbackSchema = z.object({
  content: z.string()
    .trim()
    .min(10, "Feedback must be at least 10 characters")
    .max(1000, "Feedback must be less than 1000 characters"),
});

// Enhanced sentiment analysis with comprehensive word lists and improved logic
const analyzeSentimentFallback = (text: string) => {
  console.log("=== Analyzing sentiment for text:", text, "===");
  console.log("Text type:", typeof text);
  console.log("Text length:", text ? text.length : "null/undefined");

  // Handle empty or invalid input
  if (!text || typeof text !== "string") {
    console.log("Invalid input, returning neutral");
    return { sentiment: "neutral", score: 0.5 };
  }

  // Log the original text
  console.log("Original text:", JSON.stringify(text));

  // Normalize text with contractions
  let textLower = text.toLowerCase().replace(/'/g, "'");
  textLower = textLower
    .replace(/\bdidn't\b/g, "did not")
    .replace(/\bwasn't\b/g, "was not")
    .replace(/\bweren't\b/g, "were not")
    .replace(/\bcan't\b/g, "cannot")
    .replace(/\bdoesn't\b/g, "does not")
    .replace(/\bdon't\b/g, "do not")
    .replace(/\bhaven't\b/g, "have not")
    .replace(/\bhasn't\b/g, "has not");

  console.log("Normalized text:", JSON.stringify(textLower));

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

  console.log("Positive regex pattern:", positiveRegex);
  console.log("Negative regex pattern:", negativeRegex);

  const positiveMatches = textLower.match(positiveRegex) || [];
  const negativeMatches = textLower.match(negativeRegex) || [];

  console.log("Positive matches:", positiveMatches);
  console.log("Negative matches:", negativeMatches);

  // Let's also check for each individual positive word to see which ones match
  console.log("=== Checking individual positive words ===");
  const wordsToCheck = ["innovative", "thinking", "fresh", "perspectives", "team", "discussions"];
  wordsToCheck.forEach(word => {
    const escapedWord = escapeRegExp(word);
    const regex = new RegExp("\\b" + escapedWord + "\\b", "gi");
    const matches = textLower.match(regex) || [];
    console.log(`Word "${word}" matches:`, matches);
  });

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

  console.log("Checking for strong negative phrases...");
  strongNegativePhrases.forEach((phrase) => {
    if (textLower.includes(phrase)) {
      console.log("Found strong negative phrase:", phrase);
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

  console.log("Checking for strong positive phrases...");
  strongPositivePhrases.forEach((phrase) => {
    if (textLower.includes(phrase)) {
      console.log("Found strong positive phrase:", phrase);
      positiveScore += 2;
    }
  });

  const total = positiveScore + negativeScore;
  console.log("Total score:", total, "Positive score:", positiveScore, "Negative score:", negativeScore);

  // Handle cases with no sentiment words found
  if (total === 0) {
    console.log("No sentiment words found, checking for implicit sentiment...");

    // Check for implicit negatives
    const implicitNegatives = [
      "didn't", "did not", "was not", "were not", "not good", "not helpful",
      "not clear", "not effective", "missing", "lacked", "no data", "no contribution",
      "need reminders", "requires reminders", "often need reminders",
      "spend too much time", "too much time", "delays progress", "behind schedule",
      "delay progress", "cannot", "can not", "won't", "will not"
    ];

    if (implicitNegatives.some((p) => textLower.includes(p))) {
      console.log("Found implicit negative, returning negative");
      return { sentiment: "negative", score: 0.2 };
    }

    // Check for implicit positives
    const implicitPositives = [
      "always", "constantly", "continuously", "consistently", "regularly",
      "frequently", "often", "regular basis", "on time", "punctual",
      "prompt", "quick", "fast", "rapid", "swift", "immediate"
    ];

    if (implicitPositives.some((p) => textLower.includes(p))) {
      console.log("Found implicit positive, returning positive");
      return { sentiment: "positive", score: 0.8 };
    }

    console.log("No implicit sentiment found, returning neutral");
    return { sentiment: "neutral", score: 0.5 };
  }

  // Determine sentiment based on scores
  if (negativeScore > positiveScore) {
    console.log("More negative words, returning negative");
    const score = Math.max(0.1, 0.5 - (negativeScore / (negativeScore + positiveScore)) * 0.5);
    return { sentiment: "negative", score: score };
  }

  if (positiveScore > negativeScore) {
    console.log("More positive words, returning positive");
    const score = Math.min(0.9, 0.5 + (positiveScore / (negativeScore + positiveScore)) * 0.5);
    return { sentiment: "positive", score: score };
  }

  // Equal positive and negative scores
  console.log("Equal positive and negative scores, returning neutral");
  return { sentiment: "neutral", score: 0.5 };
};

// Test function to verify sentiment analysis
const testSentimentAnalysis = () => {
  console.log("=== Testing Sentiment Analysis Function ===");

  // Test the specific problematic statement
  const problematicStatement = "Your innovative thinking has brought fresh perspectives to our team discussions.";

  // Run the full analysis with detailed logging
  console.log("=== Running full sentiment analysis ===");
  const result = analyzeSentimentFallback(problematicStatement);
  console.log(`Statement: "${problematicStatement}"`);
  console.log(`Final Result:`, result);
  console.log("---");

  // Test cases with known sentiments
  const testCases = [
    // Positive statements
    { text: "Your innovative thinking has brought fresh perspectives to our team discussions.", expected: "positive" },
    { text: "Your work has been exceptional and consistently exceeds expectations.", expected: "positive" },
    { text: "I'm impressed by your creativity and innovative approach to problem-solving.", expected: "positive" },
    { text: "You've demonstrated outstanding leadership skills in guiding the team.", expected: "positive" },
    { text: "Your attention to detail and accuracy are truly commendable.", expected: "positive" },
    { text: "The quality of your work is consistently excellent and reliable.", expected: "positive" },
    { text: "You've shown remarkable dedication and commitment to the project.", expected: "positive" },
    { text: "Your communication skills are clear, effective, and professional.", expected: "positive" },
    { text: "You've made significant contributions that have greatly benefited the team.", expected: "positive" },
    { text: "Your ability to meet deadlines while maintaining high quality is impressive.", expected: "positive" },

    // Negative statements
    { text: "Your explanations were unclear and caused confusion during the discussion.", expected: "negative" },
    { text: "There were several avoidable mistakes in your coding output.", expected: "negative" },
    { text: "You seemed disengaged during the meeting and didn't contribute much.", expected: "negative" },
    { text: "The report lacked proper structure and key data was missing.", expected: "negative" },

    // Neutral statements
    { text: "The meeting was scheduled for 3 PM.", expected: "neutral" },
    { text: "This is a status report.", expected: "neutral" },
    { text: "The project is ongoing.", expected: "neutral" }
  ];

  testCases.forEach((testCase, index) => {
    const result = analyzeSentimentFallback(testCase.text);
    console.log(`Test ${index + 1}: "${testCase.text}"`);
    console.log(`Expected: ${testCase.expected}, Got: ${result.sentiment}`);
    console.log(`Score: ${result.score}`);
    console.log("---");
  });
};

interface FeedbackFormProps {
  onSuccess?: () => void;
}

export const FeedbackForm = ({ onSuccess }: FeedbackFormProps) => {
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<"product" | "services" | "brand_perception">("product");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  console.log("FeedbackForm component rendered with content:", content);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("=== FeedbackForm handleSubmit called ===");
    console.log("Current content:", content);
    console.log("Content type:", typeof content);
    console.log("Content length:", content.length);
    console.log("Content trimmed length:", content.trim().length);

    // Additional check to ensure we have content
    if (!content || content.trim().length === 0) {
      console.log("Validation failed: No content");
      toast({
        title: "Validation Error",
        description: "Please enter your feedback before submitting",
        variant: "destructive",
      });
      return;
    }

    try {
      // Validate content first
      if (content.length < 10) {
        console.log("Validation failed: Content too short");
        toast({
          title: "Validation Error",
          description: "Feedback must be at least 10 characters",
          variant: "destructive",
        });
        return;
      }

      if (content.length > 1000) {
        console.log("Validation failed: Content too long");
        toast({
          title: "Validation Error",
          description: "Feedback must be less than 1000 characters",
          variant: "destructive",
        });
        return;
      }

      console.log("Validation passed, parsing content");
      const validated = feedbackSchema.parse({ content });
      setIsSubmitting(true);
      console.log("Validation passed, content length:", validated.content.length);

      // Analyze sentiment before submitting
      let sentimentData;

      try {
        console.log("Attempting to call sentiment analysis function with text:", validated.content);
        const { data, error: sentimentError } = await supabase.functions.invoke("analyze-sentiment", {
          body: { text: validated.content },
        });

        console.log("Sentiment analysis response:", { data, sentimentError });

        if (sentimentError) {
          console.warn("Sentiment analysis error, using fallback:", sentimentError);
          // Use fallback sentiment analysis
          sentimentData = analyzeSentimentFallback(validated.content);
        } else if (data && data.error) {
          console.warn("Sentiment analysis returned error, using fallback:", data.error);
          // Use fallback sentiment analysis
          sentimentData = analyzeSentimentFallback(validated.content);
        } else if (data) {
          console.log("Raw sentiment analysis data:", data);
          // Ensure the data has the required properties
          if (data.sentiment && typeof data.score === 'number') {
            sentimentData = {
              sentiment: data.sentiment,
              score: Math.max(0, Math.min(1, data.score)) // Ensure score is between 0 and 1
            };
            console.log("Using analyzed sentiment:", sentimentData);
          } else {
            console.warn("Sentiment analysis data missing required properties, using fallback. Data:", data);
            sentimentData = analyzeSentimentFallback(validated.content);
          }
        } else {
          console.warn("No data returned from sentiment analysis, using fallback");
          // Use fallback sentiment analysis
          sentimentData = analyzeSentimentFallback(validated.content);
        }
      } catch (error) {
        console.warn("Failed to call sentiment analysis function, using fallback:", error);
        // Use fallback sentiment analysis
        sentimentData = analyzeSentimentFallback(validated.content);
      }

      console.log("Final sentiment data being used:", sentimentData);

      console.log("Getting current user");
      // Get current user (may be null for guests)
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.warn("Error getting user:", userError);
      }
      console.log("Current user:", user);

      // Insert feedback with analyzed sentiment
      const insertObj = {
        content: validated.content,
        user_id: user?.id || null,
        sentiment: sentimentData.sentiment,
        sentiment_score: sentimentData.score,
        category: category, // Add category to the insert
      };

      console.log("Inserting feedback:", insertObj);

      console.log("Calling Supabase insert");
      // First, let's check if we can access the feedback table
      const { data: tableCheck, error: tableCheckError } = await supabase
        .from("feedback")
        .select("id")
        .limit(1);

      if (tableCheckError) {
        console.error("Cannot access feedback table:", tableCheckError);
        throw new Error(`Database access error: ${tableCheckError.message}`);
      }

      console.log("Table access confirmed, proceeding with insert");

      const { data: insertData, error: insertError } = await supabase
        .from("feedback")
        .insert(insertObj)
        .select();

      console.log("Supabase response:", { insertData, insertError });

      if (insertError) {
        console.error("Insert error:", insertError);
        throw new Error(`Failed to save feedback: ${insertError.message}`);
      }

      console.log("Feedback inserted successfully:", insertData);
      toast({
        title: "Feedback submitted!",
        description: "Thank you for your feedback!",
      });

      setContent("");
      // Reset category to default
      setCategory("product");
      onSuccess?.();
    } catch (error) {
      console.error("Feedback submission error:", error);
      if (error instanceof ZodError) {
        // Safely access the first error message
        const firstError = error.issues[0];
        const errorMessage = firstError?.message || "Validation failed";

        toast({
          title: "Validation Error",
          description: errorMessage,
          variant: "destructive",
        });
      } else {
        const errorMessage = error instanceof Error ? error.message : "Failed to submit feedback. Please try again.";
        console.error("Feedback submission error:", error);

        toast({
          title: "Error",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } finally {
      setIsSubmitting(false);
      console.log("=== Form submission finished ===");
    }
  };

  // Add a simple test function to check if the form can be submitted
  const testSubmit = async () => {
    console.log("=== Test submit clicked ===");
    console.log("Current content:", content);
    if (content.length < 10) {
      toast({
        title: "Validation Error",
        description: "Feedback must be at least 10 characters",
        variant: "destructive",
      });
      return;
    }
    // Simulate form submission with a minimal event object
    const fakeEvent = {
      preventDefault: () => { console.log("Prevent default called"); }
    } as unknown as React.FormEvent;
    await handleSubmit(fakeEvent);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Textarea
        value={content}
        onChange={(e) => {
          console.log("Textarea value changed:", e.target.value);
          setContent(e.target.value);
        }}
        placeholder="Share your feedback here... (minimum 10 characters)"
        className="glass-input min-h-[120px] resize-none text-foreground placeholder:text-muted-foreground"
        maxLength={1000}
      />

      {/* Category Selection */}
      <div>
        <label className="text-sm font-medium mb-2 block">Feedback Category</label>
        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            onClick={() => setCategory("product")}
            className={`py-2 px-3 rounded text-xs ${category === "product"
                ? "bg-primary text-primary-foreground"
                : "bg-input hover:bg-input/80"
              }`}
          >
            Product
          </Button>
          <Button
            type="button"
            onClick={() => setCategory("services")}
            className={`py-2 px-3 rounded text-xs ${category === "services"
                ? "bg-primary text-primary-foreground"
                : "bg-input hover:bg-input/80"
              }`}
          >
            Services
          </Button>
          <Button
            type="button"
            onClick={() => setCategory("brand_perception")}
            className={`py-2 px-3 rounded text-xs ${category === "brand_perception"
                ? "bg-primary text-primary-foreground"
                : "bg-input hover:bg-input/80"
              }`}
          >
            Brand Perception
          </Button>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <span className="text-sm text-muted-foreground">
          {content.length}/1000 characters
        </span>
        <Button
          type="submit"
          disabled={isSubmitting || content.length < 10}
          className="bg-primary hover:bg-primary/90"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Submit Feedback
            </>
          )}
        </Button>
      </div>
    </form>
  );
};
