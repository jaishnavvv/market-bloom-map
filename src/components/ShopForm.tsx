import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { getUserLocation } from "@/lib/geolocation";
import { MapPin } from "lucide-react";

interface ShopFormProps {
  userId: string;
  onSuccess: () => void;
}

export const ShopForm = ({ userId, onSuccess }: ShopFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const { toast } = useToast();

  const handleGetLocation = async () => {
    try {
      const loc = await getUserLocation();
      setLocation(loc);
      toast({
        title: "Location captured",
        description: `Lat: ${loc.latitude.toFixed(6)}, Lon: ${loc.longitude.toFixed(6)}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get location. Please enable location services.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!location) {
      toast({
        title: "Error",
        description: "Please capture your shop location",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const ownerName = formData.get('ownerName') as string;
    const address = formData.get('address') as string;

    const { error } = await supabase.from('shops').insert({
      seller_id: userId,
      name,
      owner_name: ownerName,
      address,
      latitude: location.latitude,
      longitude: location.longitude,
    });

    setIsSubmitting(false);

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Shop created successfully",
      });
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Shop Name</Label>
        <Input id="name" name="name" placeholder="My Fruit Shop" required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="ownerName">Owner Name</Label>
        <Input id="ownerName" name="ownerName" placeholder="John Doe" required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          name="address"
          placeholder="123 Market Street, City"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Shop Location</Label>
        <Button
          type="button"
          onClick={handleGetLocation}
          variant="outline"
          className="w-full"
        >
          <MapPin className="mr-2 h-4 w-4" />
          {location ? "Location Captured" : "Capture Current Location"}
        </Button>
        {location && (
          <p className="text-sm text-muted-foreground">
            Lat: {location.latitude.toFixed(6)}, Lon: {location.longitude.toFixed(6)}
          </p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creating..." : "Create Shop"}
      </Button>
    </form>
  );
};
