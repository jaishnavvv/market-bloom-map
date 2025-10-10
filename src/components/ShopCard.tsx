import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Star, Package } from "lucide-react";
import { ShopDetails } from "./ShopDetails";

interface Shop {
  id: string;
  name: string;
  owner_name: string;
  address: string;
  distance?: number;
}

interface ShopCardProps {
  shop: Shop;
}

export const ShopCard = ({ shop }: ShopCardProps) => {
  const [averageRating, setAverageRating] = useState<number>(0);
  const [reviewCount, setReviewCount] = useState<number>(0);
  const [productCount, setProductCount] = useState<number>(0);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchShopStats();
  }, [shop.id]);

  const fetchShopStats = async () => {
    // Fetch reviews
    const { data: reviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('shop_id', shop.id);

    if (reviews && reviews.length > 0) {
      const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      setAverageRating(Math.round(avg * 10) / 10);
      setReviewCount(reviews.length);
    }

    // Fetch product count
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('shop_id', shop.id);

    setProductCount(count || 0);
  };

  return (
    <>
      <Card className="overflow-hidden transition-all hover:shadow-lg">
        <CardHeader className="bg-gradient-to-br from-primary/10 to-secondary/10">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl">{shop.name}</CardTitle>
              <CardDescription className="mt-1">by {shop.owner_name}</CardDescription>
            </div>
            {shop.distance !== undefined && (
              <Badge variant="secondary" className="ml-2">
                {shop.distance} km
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-3">
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{shop.address}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 fill-secondary text-secondary" />
                <span className="font-medium">
                  {averageRating > 0 ? averageRating : "No reviews"}
                </span>
                {reviewCount > 0 && (
                  <span className="text-sm text-muted-foreground">
                    ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Package className="h-4 w-4" />
                <span>{productCount} products</span>
              </div>
            </div>

            <Button
              onClick={() => setShowDetails(true)}
              className="w-full"
              variant="default"
            >
              View Shop Details
            </Button>
          </div>
        </CardContent>
      </Card>

      <ShopDetails
        shop={shop}
        isOpen={showDetails}
        onClose={() => setShowDetails(false)}
        averageRating={averageRating}
        reviewCount={reviewCount}
      />
    </>
  );
};
