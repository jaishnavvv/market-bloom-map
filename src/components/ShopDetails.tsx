import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Package } from "lucide-react";
import { ReviewForm } from "./ReviewForm";

interface Shop {
  id: string;
  name: string;
  owner_name: string;
  address: string;
  distance?: number;
}

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  image_url: string | null;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  buyer_id: string;
}

interface ReviewWithProfile extends Review {
  profiles: {
    full_name: string;
  } | null;
}

interface ShopDetailsProps {
  shop: Shop;
  isOpen: boolean;
  onClose: () => void;
  averageRating: number;
  reviewCount: number;
}

export const ShopDetails = ({ shop, isOpen, onClose, averageRating, reviewCount }: ShopDetailsProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ReviewWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchShopData();
    }
  }, [isOpen, shop.id]);

  const fetchShopData = async () => {
    setLoading(true);

    // Fetch products
    const { data: productsData } = await supabase
      .from('products')
      .select('*')
      .eq('shop_id', shop.id);

    // Fetch reviews with profile info
    const { data: reviewsData } = await supabase
      .from('reviews')
      .select('*')
      .eq('shop_id', shop.id)
      .order('created_at', { ascending: false });

    // Fetch profiles for reviews
    const reviewsWithProfiles = await Promise.all(
      (reviewsData || []).map(async (review) => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', review.buyer_id)
          .single();
        return { ...review, profiles: profile };
      })
    );

    setProducts(productsData || []);
    setReviews(reviewsWithProfiles);
    setLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{shop.name}</DialogTitle>
          <DialogDescription className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {shop.address}
              {shop.distance !== undefined && (
                <Badge variant="secondary">{shop.distance} km away</Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-secondary text-secondary" />
              <span className="font-medium">
                {averageRating > 0 ? `${averageRating} stars` : "No reviews yet"}
              </span>
              {reviewCount > 0 && (
                <span className="text-muted-foreground">
                  ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
                </span>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="products">
              <Package className="mr-2 h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="reviews">
              <Star className="mr-2 h-4 w-4" />
              Reviews
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-4">
            {loading ? (
              <p className="py-8 text-center text-muted-foreground">Loading products...</p>
            ) : products.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">No products listed yet</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {products.map(product => (
                  <Card key={product.id}>
                    <CardContent className="p-4">
                      {product.image_url && (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="mb-3 h-32 w-full rounded-lg object-cover"
                        />
                      )}
                      <h4 className="font-semibold">{product.name}</h4>
                      <Badge variant="outline" className="my-2">
                        {product.category}
                      </Badge>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-primary">₹{product.price}</span>
                        <span className="text-sm text-muted-foreground">
                          Stock: {product.quantity}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="reviews" className="space-y-4">
            <ReviewForm shopId={shop.id} onReviewAdded={fetchShopData} />

            {loading ? (
              <p className="py-8 text-center text-muted-foreground">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">
                No reviews yet. Be the first to review!
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map(review => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{review.profiles?.full_name || 'Anonymous'}</p>
                          <div className="mt-1 flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? 'fill-secondary text-secondary'
                                    : 'text-muted-foreground'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {review.comment && (
                        <p className="mt-3 text-sm text-foreground">{review.comment}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
