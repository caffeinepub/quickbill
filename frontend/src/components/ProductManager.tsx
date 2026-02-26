import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useAddProduct, useDeleteProduct, useGetProducts } from '@/hooks/useQueries';
import { Trash2, Plus, Package, Loader2 } from 'lucide-react';

export function ProductManager() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [nameError, setNameError] = useState('');
  const [priceError, setPriceError] = useState('');

  const { data: products = [], isLoading } = useGetProducts();
  const addProduct = useAddProduct();
  const deleteProduct = useDeleteProduct();

  const validate = () => {
    let valid = true;
    setNameError('');
    setPriceError('');

    if (!name.trim()) {
      setNameError('Product name is required');
      valid = false;
    }
    const parsedPrice = parseFloat(price);
    if (!price || isNaN(parsedPrice) || parsedPrice <= 0) {
      setPriceError('Enter a valid price greater than 0');
      valid = false;
    }
    return valid;
  };

  const handleAdd = async () => {
    if (!validate()) return;
    try {
      await addProduct.mutateAsync({ name: name.trim(), price: parseFloat(price) });
      setName('');
      setPrice('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('already exists')) {
        setNameError('A product with this name already exists');
      }
    }
  };

  const handleDelete = async (productName: string) => {
    await deleteProduct.mutateAsync(productName);
  };

  return (
    <div className="space-y-4">
      {/* Add Product Form */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="product-name" className="text-sm font-medium">Product Name</Label>
          <Input
            id="product-name"
            placeholder="e.g. Coffee"
            value={name}
            onChange={(e) => { setName(e.target.value); setNameError(''); }}
            className={`min-tap ${nameError ? 'border-destructive' : ''}`}
          />
          {nameError && <p className="text-xs text-destructive">{nameError}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="product-price" className="text-sm font-medium">Price ($)</Label>
          <Input
            id="product-price"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={price}
            onChange={(e) => { setPrice(e.target.value); setPriceError(''); }}
            className={`min-tap ${priceError ? 'border-destructive' : ''}`}
          />
          {priceError && <p className="text-xs text-destructive">{priceError}</p>}
        </div>

        <Button
          onClick={handleAdd}
          disabled={addProduct.isPending}
          className="w-full min-tap font-semibold"
        >
          {addProduct.isPending ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Adding…</>
          ) : (
            <><Plus className="h-4 w-4 mr-2" /> Add Product</>
          )}
        </Button>
      </div>

      {/* Product List */}
      <div className="space-y-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-6 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            <span className="text-sm">Loading products…</span>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Package className="h-10 w-10 mb-2 opacity-30" />
            <p className="text-sm">No products yet. Add your first one!</p>
          </div>
        ) : (
          products.map((product) => (
            <Card key={product.name} className="shadow-xs border-border/60">
              <CardContent className="flex items-center justify-between py-3 px-4">
                <div>
                  <p className="font-medium text-sm text-foreground">{product.name}</p>
                  <p className="text-xs text-muted-foreground">${product.price.toFixed(2)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(product.name)}
                  disabled={deleteProduct.isPending && deleteProduct.variables === product.name}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 min-tap"
                  aria-label={`Delete ${product.name}`}
                >
                  {deleteProduct.isPending && deleteProduct.variables === product.name ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
