import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCreateBill, useAddCustomer, useCustomers } from '@/hooks/useQueries';
import { useWhatsAppShare } from '@/hooks/useWhatsAppShare';
import type { Product } from '../backend';
import {
  ShoppingBag,
  Send,
  Loader2,
  CheckCircle2,
  Receipt,
} from 'lucide-react';

interface SelectedItem {
  product: Product;
  quantity: number;
}

interface BillSummaryProps {
  selectedItems: Record<string, SelectedItem>;
  customerName: string;
  customerWhatsApp: string;
  isCustomerValid: boolean;
  onBillCreated?: (billId: bigint) => void;
}

export function BillSummary({
  selectedItems,
  customerName,
  customerWhatsApp,
  isCustomerValid,
  onBillCreated,
}: BillSummaryProps) {
  const [lastBillId, setLastBillId] = useState<bigint | null>(null);
  const [billSent, setBillSent] = useState(false);

  const createBill = useCreateBill();
  const addCustomer = useAddCustomer();
  const { data: existingCustomers } = useCustomers();
  const { sendBillViaWhatsApp } = useWhatsAppShare();

  const lineItems = Object.values(selectedItems).filter((item) => item.quantity > 0);
  const grandTotal = lineItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const hasItems = lineItems.length > 0;
  const canSend = isCustomerValid && hasItems;
  const isPending = createBill.isPending || addCustomer.isPending;

  const handleSendBill = async () => {
    if (!canSend) return;

    setBillSent(false);

    const backendItems = lineItems.map((item) => ({
      product: { name: item.product.name, price: item.product.price },
      quantity: BigInt(item.quantity),
    }));

    try {
      // Find or create customer by WhatsApp number
      const normalizedPhone = customerWhatsApp.replace(/\s/g, '');
      const existing = existingCustomers?.find(
        (c) => c.whatsappNumber.replace(/\s/g, '') === normalizedPhone
      );

      let customerId: bigint;
      if (existing) {
        customerId = existing.id;
      } else {
        const newCustomer = await addCustomer.mutateAsync({
          name: customerName,
          whatsappNumber: normalizedPhone,
        });
        customerId = newCustomer.id;
      }

      const billId = await createBill.mutateAsync({
        customerId,
        items: backendItems,
      });

      setLastBillId(billId);
      onBillCreated?.(billId);

      sendBillViaWhatsApp({
        customerName,
        customerWhatsApp: normalizedPhone,
        items: backendItems,
        total: grandTotal,
        billId,
      });

      setBillSent(true);
    } catch (err) {
      console.error('Failed to create bill:', err);
    }
  };

  if (!hasItems) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
        <ShoppingBag className="h-12 w-12 mb-3 opacity-25" />
        <p className="text-sm font-medium">Your bill is empty</p>
        <p className="text-xs mt-1">Add products from the list above</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-fade-in">
      {/* Line Items */}
      <div className="space-y-1.5">
        {lineItems.map((item) => {
          const lineTotal = item.product.price * item.quantity;
          return (
            <div
              key={item.product.name}
              className="flex items-center justify-between py-2 px-1"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {item.product.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  ${item.product.price.toFixed(2)} × {item.quantity}
                </p>
              </div>
              <p className="text-sm font-semibold text-foreground ml-4 flex-shrink-0">
                ${lineTotal.toFixed(2)}
              </p>
            </div>
          );
        })}
      </div>

      <Separator />

      {/* Grand Total */}
      <div className="flex items-center justify-between px-1 py-1">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-primary" />
          <span className="font-bold text-base text-foreground">Total</span>
        </div>
        <span className="font-bold text-xl text-primary">
          ${grandTotal.toFixed(2)}
        </span>
      </div>

      {/* Error */}
      {(createBill.isError || addCustomer.isError) && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardContent className="py-2 px-3">
            <p className="text-xs text-destructive">
              Failed to create bill. Please try again.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Success state */}
      {billSent && lastBillId !== null && (
        <Card className="border-success/40 bg-success/10">
          <CardContent className="flex items-center gap-2 py-2 px-3">
            <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />
            <p className="text-xs text-success font-medium">
              Bill #{lastBillId.toString()} created! WhatsApp opened.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Validation hint */}
      {!isCustomerValid && (
        <p className="text-xs text-muted-foreground text-center">
          Fill in customer details above to send the bill
        </p>
      )}

      {/* Send Button */}
      <Button
        onClick={handleSendBill}
        disabled={!canSend || isPending}
        className="w-full min-tap font-semibold text-base gap-2"
        size="lg"
      >
        {isPending ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            Creating Bill…
          </>
        ) : (
          <>
            <Send className="h-5 w-5" />
            Send Bill via WhatsApp
          </>
        )}
      </Button>
    </div>
  );
}
