import './testEnv';
import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Toaster from "./components/ui/toaster";
import { Toaster as Sonner } from "sonner";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Pages
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import AdminLogin from "./pages/AdminLogin";
import Admin from "./pages/Admin";
import NotFound from "./pages/Notfound";
import AdminSignup from "./pages/AdminSignup";
import DatabaseSetup from "./pages/DatabaseSetup";
import MigrationHelper from "./pages/MigrationHelper";

// Supabase client
import { supabase } from "./integrations/supabase/client";

const queryClient = new QueryClient();

// Debug component to log current route
const RouteDebugger = () => {
  const location = useLocation();

  useEffect(() => {
    console.log("Current route:", location.pathname);
  }, [location]);

  return null;
};

// ProtectedRoute component
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        setAuthenticated(true);
      } else {
        setAuthenticated(false);
      }
      setLoading(false);
    };
    checkSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Check if this is an intentional logout
      const isIntentionalLogout = localStorage.getItem('intentionalLogout') === 'true';

      if (session) {
        setAuthenticated(true);
        // Clear the intentional logout flag if we have a session
        localStorage.removeItem('intentionalLogout');
      } else {
        setAuthenticated(false);
        if (isIntentionalLogout) {
          // If this is an intentional logout, clear the flag
          localStorage.removeItem('intentionalLogout');
        }
      }
      setLoading(false);
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  if (loading) {
    // Instead of showing a loading spinner, let's render the children immediately
    // This prevents the flicker effect where a loading screen appears before the actual page
    return <>{children}</>;
  }

  // Check if this is an intentional logout
  const isIntentionalLogout = localStorage.getItem('intentionalLogout') === 'true';

  // Only redirect if not authenticated AND not intentionally logged out
  if (!authenticated && !isIntentionalLogout) {
    return <Navigate to="/auth" replace />;
  }

  // If it's an intentional logout, we still render the children but the logout function
  // will redirect to the main page immediately
  return authenticated || isIntentionalLogout ? <>{children}</> : <Navigate to="/auth" replace />;
};

const App = () => {
  useEffect(() => {
    // Optional: Log current session for debugging
    const checkSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) console.error("❌ Supabase session error:", error.message);
        else console.log("✅ Supabase session:", data.session);
      } catch (err) {
        console.error("❌ Unexpected error:", err);
      }
    };
    checkSession();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <RouteDebugger />
          <Routes>
            {/* Public routes - accessible to everyone */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-signup" element={<AdminSignup />} />
            <Route path="/database-setup" element={<DatabaseSetup />} />
            <Route path="/migration-helper" element={<MigrationHelper />} />

            {/* Protected routes - require authentication */}
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin-dashboard" element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            } />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;