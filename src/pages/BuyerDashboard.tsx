import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { ShopCard } from "@/components/ShopCard";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getUserLocation, calculateDistance } from "@/lib/geolocation";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Search } from "lucide-react";

interface Shop {
  id: string;
  name: string;
  owner_name: string;
  address: string;
  latitude: number;
  longitude: number;
  distance?: number;
}

interface BuyerDashboardProps {
  userName: string;
}

export default function BuyerDashboard({ userName }: BuyerDashboardProps) {
  const [shops, setShops] = useState<Shop[]>([]);
  const [filteredShops, setFilteredShops] = useState<Shop[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    getUserLocation()
      .then(setUserLocation)
      .catch(() => {
        toast({
          title: "Location access denied",
          description: "Enable location to see nearby shops",
          variant: "destructive",
        });
      });
  }, [toast]);

  useEffect(() => {
    fetchShops();
  }, [userLocation]);

  const fetchShops = async () => {
    const { data, error } = await supabase
      .from('shops')
      .select('*');

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load shops",
        variant: "destructive",
      });
      return;
    }

    if (data && userLocation) {
      const shopsWithDistance = data.map(shop => ({
        ...shop,
        distance: calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          Number(shop.latitude),
          Number(shop.longitude)
        ),
      })).sort((a, b) => (a.distance || 0) - (b.distance || 0));
      
      setShops(shopsWithDistance);
      setFilteredShops(shopsWithDistance);
    } else if (data) {
      setShops(data);
      setFilteredShops(data);
    }
  };

  useEffect(() => {
    let filtered = shops;

    if (searchTerm) {
      filtered = filtered.filter(shop =>
        shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shop.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredShops(filtered);
  }, [searchTerm, categoryFilter, shops]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
      <Header userName={userName} showLogout />
      
      <main className="container py-8">
        <div className="mb-8">
          <h2 className="mb-2 text-3xl font-bold text-foreground">Discover Local Markets</h2>
          <p className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {userLocation ? "Showing shops near you" : "Enable location to see nearby shops"}
          </p>
        </div>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search shops by name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="fruits">Fruits</SelectItem>
              <SelectItem value="flowers">Flowers</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredShops.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-lg text-muted-foreground">No shops found</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredShops.map(shop => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
