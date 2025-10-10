import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Package } from "lucide-react";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  image_url: string | null;
}

interface ProductCardProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

export const ProductCard = ({ product, onEdit, onDelete }: ProductCardProps) => {
  return (
    <Card>
      <CardContent className="p-4">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="mb-3 h-32 w-full rounded-lg object-cover"
          />
        ) : (
          <div className="mb-3 flex h-32 w-full items-center justify-center rounded-lg bg-muted">
            <Package className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
        
        <h4 className="font-semibold">{product.name}</h4>
        <Badge variant="outline" className="my-2">
          {product.category}
        </Badge>
        
        <div className="mb-3 flex items-center justify-between">
          <span className="text-lg font-bold text-primary">₹{product.price}</span>
          <span className="text-sm text-muted-foreground">
            Stock: {product.quantity}
          </span>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => onEdit(product)}
            variant="outline"
            size="sm"
            className="flex-1"
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button
            onClick={() => onDelete(product.id)}
            variant="destructive"
            size="sm"
            className="flex-1"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
