import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useGetProducts } from '@/hooks/useQueries';
import { Minus, Plus, ShoppingCart, Package, Loader2 } from 'lucide-react';
import type { Product } from '../backend';

interface SelectedItem {
  product: Product;
  quantity: number;
}

interface ProductListProps {
  selectedItems: Record<string, SelectedItem>;
  onQuantityChange: (product: Product, quantity: number) => void;
}

export function ProductList({ selectedItems, onQuantityChange }: ProductListProps) {
  const { data: products = [], isLoading } = useGetProducts();

  const getQuantity = (productName: string) =>
    selectedItems[productName]?.quantity ?? 0;

  const handleDecrement = (product: Product) => {
    const current = getQuantity(product.name);
    if (current > 0) onQuantityChange(product, current - 1);
  };

  const handleIncrement = (product: Product) => {
    const current = getQuantity(product.name);
    onQuantityChange(product, current + 1);
  };

  const handleInputChange = (product: Product, value: string) => {
    const num = parseInt(value, 10);
    if (!isNaN(num) && num >= 0) {
      onQuantityChange(product, num);
    } else if (value === '') {
      onQuantityChange(product, 0);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin mr-2" />
        <span className="text-sm">Loading products…</span>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
        <Package className="h-12 w-12 mb-3 opacity-25" />
        <p className="text-sm font-medium">No products available</p>
        <p className="text-xs mt-1">Add products in the "Manage Products" section</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {products.map((product) => {
        const qty = getQuantity(product.name);
        const isSelected = qty > 0;

        return (
          <Card
            key={product.name}
            className={`shadow-xs transition-all duration-150 ${
              isSelected
                ? 'border-primary/40 bg-secondary/30 shadow-card'
                : 'border-border/60'
            }`}
          >
            <CardContent className="flex items-center gap-3 py-3 px-4">
              {/* Product info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  {isSelected && (
                    <ShoppingCart className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                  )}
                  <p className="font-medium text-sm text-foreground truncate">{product.name}</p>
                </div>
                <p className="text-sm font-semibold text-primary mt-0.5">
                  ${product.price.toFixed(2)}
                </p>
              </div>

              {/* Quantity stepper */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleDecrement(product)}
                  disabled={qty === 0}
                  className="h-8 w-8 rounded-md border-border/80"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>

                <input
                  type="number"
                  min="0"
                  value={qty}
                  onChange={(e) => handleInputChange(product, e.target.value)}
                  className="w-10 text-center text-sm font-semibold bg-transparent border-0 outline-none text-foreground"
                  aria-label={`Quantity for ${product.name}`}
                />

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleIncrement(product)}
                  className="h-8 w-8 rounded-md border-border/80"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
