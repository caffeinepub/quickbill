import React, { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { CustomerInfoForm } from './components/CustomerInfoForm';
import { ProductList } from './components/ProductList';
import { ProductManager } from './components/ProductManager';
import { BillSummary } from './components/BillSummary';
import { BillView } from './components/BillView';
import { CustomersTab } from './components/CustomersTab';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import type { Product } from './backend';
import { User, ShoppingCart, Receipt, Settings, Users } from 'lucide-react';

interface CustomerInfo {
  name: string;
  whatsapp: string;
}

interface SelectedItem {
  product: Product;
  quantity: number;
}

function validateCustomer(info: CustomerInfo): Partial<CustomerInfo> {
  const errors: Partial<CustomerInfo> = {};
  if (!info.name.trim()) errors.name = 'Customer name is required';
  if (!info.whatsapp.trim()) {
    errors.whatsapp = 'WhatsApp number is required';
  } else if (!/^\+?\d{7,15}$/.test(info.whatsapp.replace(/\s/g, ''))) {
    errors.whatsapp = 'Enter a valid phone number (7–15 digits)';
  }
  return errors;
}

function getBillIdFromUrl(): bigint | null {
  const params = new URLSearchParams(window.location.search);
  const billParam = params.get('bill');
  if (!billParam) return null;
  try {
    return BigInt(billParam);
  } catch {
    return null;
  }
}

export default function App() {
  const billId = getBillIdFromUrl();

  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    name: '',
    whatsapp: '',
  });
  const [customerErrors, setCustomerErrors] = useState<Partial<CustomerInfo>>({});
  const [selectedItems, setSelectedItems] = useState<Record<string, SelectedItem>>({});
  const [activeTab, setActiveTab] = useState('billing');

  const handleCustomerChange = useCallback((values: CustomerInfo) => {
    setCustomerInfo(values);
    setCustomerErrors((prev) => {
      const next = { ...prev };
      if (values.name.trim()) delete next.name;
      if (values.whatsapp.trim()) delete next.whatsapp;
      return next;
    });
  }, []);

  const handleQuantityChange = useCallback((product: Product, quantity: number) => {
    setSelectedItems((prev) => {
      if (quantity === 0) {
        const next = { ...prev };
        delete next[product.name];
        return next;
      }
      return {
        ...prev,
        [product.name]: { product, quantity },
      };
    });
  }, []);

  const isCustomerValid = Object.keys(validateCustomer(customerInfo)).length === 0;

  const handleBillCreated = useCallback((_billId: bigint) => {
    // Optionally reset after bill is sent
  }, []);

  // ── Bill View (read-only) ──────────────────────────────────────────────────
  if (billId !== null) {
    return (
      <Layout showBillView>
        <BillView billId={billId} />
      </Layout>
    );
  }

  // ── Main Billing Interface ─────────────────────────────────────────────────
  const selectedCount = Object.values(selectedItems).filter((i) => i.quantity > 0).length;

  return (
    <Layout>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-3 w-full h-11">
          <TabsTrigger value="billing" className="text-sm font-medium gap-1.5">
            <Receipt className="h-4 w-4" />
            <span className="hidden xs:inline">Create Bill</span>
            <span className="xs:hidden">Bill</span>
          </TabsTrigger>
          <TabsTrigger value="customers" className="text-sm font-medium gap-1.5">
            <Users className="h-4 w-4" />
            <span className="hidden xs:inline">Customers</span>
            <span className="xs:hidden">Customers</span>
          </TabsTrigger>
          <TabsTrigger value="products" className="text-sm font-medium gap-1.5">
            <Settings className="h-4 w-4" />
            <span className="hidden xs:inline">Products</span>
            <span className="xs:hidden">Products</span>
          </TabsTrigger>
        </TabsList>

        {/* ── Billing Tab ── */}
        <TabsContent value="billing" className="space-y-4 mt-0">

          {/* Customer Info */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-display flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                Customer Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <CustomerInfoForm
                values={customerInfo}
                onChange={handleCustomerChange}
                errors={customerErrors}
              />
            </CardContent>
          </Card>

          {/* Product Selection */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-display flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-primary" />
                  Select Products
                </CardTitle>
                {selectedCount > 0 && (
                  <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    {selectedCount} item{selectedCount !== 1 ? 's' : ''} selected
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ProductList
                selectedItems={selectedItems}
                onQuantityChange={handleQuantityChange}
              />
            </CardContent>
          </Card>

          {/* Bill Summary */}
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-display flex items-center gap-2">
                <Receipt className="h-4 w-4 text-primary" />
                Bill Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <BillSummary
                selectedItems={selectedItems}
                customerName={customerInfo.name}
                customerWhatsApp={customerInfo.whatsapp}
                isCustomerValid={isCustomerValid}
                onBillCreated={handleBillCreated}
              />
            </CardContent>
          </Card>

          <Separator className="my-2" />

          {/* Quick tip */}
          <p className="text-xs text-center text-muted-foreground pb-2">
            💡 Fill in customer details, select products, then tap "Send Bill via WhatsApp"
          </p>
        </TabsContent>

        {/* ── Customers Tab ── */}
        <TabsContent value="customers" className="mt-0">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-display flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Customer Database
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <CustomersTab />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Manage Products Tab ── */}
        <TabsContent value="products" className="mt-0">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-display flex items-center gap-2">
                <Settings className="h-4 w-4 text-primary" />
                Product Catalog
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <ProductManager />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
