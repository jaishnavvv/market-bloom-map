import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getUserRole } from "@/lib/supabase";
import BuyerDashboard from "./BuyerDashboard";
import SellerDashboard from "./SellerDashboard";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import logo from "@/assets/logo.png";
import { Flower, Apple, Store, Users } from "lucide-react";

const Index = () => {
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState<'buyer' | 'seller' | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check current session
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        setUser(session.user);
        const { data } = await getUserRole(session.user.id);
        setUserRole(data?.role || null);
      } else {
        setLoading(false);
      }
    };

    checkUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        setUser(session.user);
        getUserRole(session.user.id).then(({ data }) => {
          setUserRole(data?.role || null);
          setLoading(false);
        });
      } else {
        setUser(null);
        setUserRole(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
        <div className="text-lg text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Show dashboard if user is logged in
  if (user && userRole) {
    const userName = user.user_metadata?.full_name || user.email;
    
    if (userRole === 'buyer') {
      return <BuyerDashboard userName={userName} />;
    } else if (userRole === 'seller') {
      return <SellerDashboard userName={userName} userId={user.id} />;
    }
  }

  // Landing page for non-authenticated users
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      <Header />
      
      <main className="container py-12">
        <div className="mx-auto max-w-4xl text-center">
          <img src={logo} alt="Market Bloom" className="mx-auto mb-8 h-32 w-32 animate-fade-in" />
          
          <h1 className="mb-4 text-4xl font-bold text-foreground sm:text-5xl">
            Welcome to Market Bloom
          </h1>
          
          <p className="mb-8 text-xl text-muted-foreground">
            Your trusted source for local market transparency
          </p>

          <Card className="mb-12 bg-card/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-2xl">Important Notice</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg leading-relaxed">
                This website shares information about fruit and flower prices and vendors in local markets.
                <strong className="block mt-2 text-foreground">
                  We do not sell any products.
                </strong>
              </p>
            </CardContent>
          </Card>

          <div className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <Apple className="mx-auto mb-3 h-12 w-12 text-primary" />
                <h3 className="font-semibold">Fresh Fruits</h3>
                <p className="text-sm text-muted-foreground">Real-time pricing</p>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <Flower className="mx-auto mb-3 h-12 w-12 text-accent" />
                <h3 className="font-semibold">Beautiful Flowers</h3>
                <p className="text-sm text-muted-foreground">Local varieties</p>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <Store className="mx-auto mb-3 h-12 w-12 text-secondary" />
                <h3 className="font-semibold">Trusted Vendors</h3>
                <p className="text-sm text-muted-foreground">Verified shops</p>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-lg">
              <CardContent className="pt-6 text-center">
                <Users className="mx-auto mb-3 h-12 w-12 text-primary" />
                <h3 className="font-semibold">Community Reviews</h3>
                <p className="text-sm text-muted-foreground">Real feedback</p>
              </CardContent>
            </Card>
          </div>

          <Button onClick={() => navigate("/auth")} size="lg" className="text-lg">
            Get Started
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Index;
