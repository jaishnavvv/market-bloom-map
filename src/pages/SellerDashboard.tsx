import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { ShopForm } from "@/components/ShopForm";
import { ProductList } from "@/components/ProductList";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Store } from "lucide-react";

interface SellerDashboardProps {
  userName: string;
  userId: string;
}

export default function SellerDashboard({ userName, userId }: SellerDashboardProps) {
  const [shop, setShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchShop();
  }, [userId]);

  const fetchShop = async () => {
    const { data, error } = await supabase
      .from('shops')
      .select('*')
      .eq('seller_id', userId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      toast({
        title: "Error",
        description: "Failed to load shop",
        variant: "destructive",
      });
    }

    setShop(data);
    setLoading(false);
  };

  const handleShopCreated = () => {
    fetchShop();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      <Header userName={userName} showLogout />
      
      <main className="container py-8">
        <div className="mb-8">
          <h2 className="mb-2 flex items-center gap-2 text-3xl font-bold text-foreground">
            <Store className="h-8 w-8 text-primary" />
            Seller Dashboard
          </h2>
          <p className="text-muted-foreground">Manage your shop and products</p>
        </div>

        {!shop ? (
          <Card>
            <CardHeader>
              <CardTitle>Create Your Shop</CardTitle>
              <CardDescription>
                Set up your shop to start listing products and reach customers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ShopForm userId={userId} onSuccess={handleShopCreated} />
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{shop.name}</CardTitle>
                <CardDescription>{shop.address}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Owner</p>
                    <p className="text-foreground">{shop.owner_name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Location</p>
                    <p className="text-foreground">
                      {Number(shop.latitude).toFixed(6)}, {Number(shop.longitude).toFixed(6)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <ProductList shopId={shop.id} />
          </div>
        )}
      </main>
    </div>
  );
}
