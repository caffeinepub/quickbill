import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useGetBill, useCustomer } from '@/hooks/useQueries';
import { maskWhatsAppNumber, formatTimestamp } from '@/utils/phoneUtils';
import {
  Receipt,
  User,
  Phone,
  Calendar,
  Package,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

interface BillViewProps {
  billId: bigint;
}

export function BillView({ billId }: BillViewProps) {
  const { data: bill, isLoading, isError } = useGetBill(billId);
  const { data: customer } = useCustomer(bill ? bill.customerId : null);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin mb-3 text-primary" />
        <p className="text-sm">Loading bill…</p>
      </div>
    );
  }

  if (isError || !bill) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <AlertCircle className="h-12 w-12 mb-3 text-destructive/60" />
        <p className="text-base font-semibold text-foreground">Bill Not Found</p>
        <p className="text-sm mt-1 text-center max-w-xs">
          This bill doesn't exist or may have been removed.
        </p>
      </div>
    );
  }

  const grandTotal = bill.items.reduce(
    (sum, item) => sum + item.product.price * Number(item.quantity),
    0
  );

  const customerName = customer?.name ?? `Customer #${bill.customerId.toString()}`;
  const customerPhone = customer?.whatsappNumber ?? '';

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header Card */}
      <Card className="shadow-card border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/20">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-display flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" />
              Bill #{bill.id.toString()}
            </CardTitle>
            <Badge variant="secondary" className="text-xs font-medium">
              <CheckCircle2 className="h-3 w-3 mr-1 text-success" />
              Paid
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="font-medium text-foreground">{customerName}</span>
          </div>
          {customerPhone && (
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground font-mono">
                {maskWhatsAppNumber(customerPhone)}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground">{formatTimestamp(bill.timestamp)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Line Items Card */}
      <Card className="shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-display flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            Order Items
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 pt-0">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_auto_auto] gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide pb-2 border-b border-border/60">
            <span>Item</span>
            <span className="text-center">Qty</span>
            <span className="text-right">Amount</span>
          </div>

          {/* Items */}
          {bill.items.map((item, idx) => {
            const lineTotal = item.product.price * Number(item.quantity);
            return (
              <div
                key={idx}
                className="grid grid-cols-[1fr_auto_auto] gap-2 items-center py-2 border-b border-border/30 last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">${item.product.price.toFixed(2)} each</p>
                </div>
                <span className="text-sm text-center text-muted-foreground font-medium">
                  ×{item.quantity.toString()}
                </span>
                <span className="text-sm font-semibold text-foreground text-right">
                  ${lineTotal.toFixed(2)}
                </span>
              </div>
            );
          })}

          <Separator className="my-2" />

          {/* Grand Total */}
          <div className="flex items-center justify-between pt-1">
            <span className="font-bold text-base text-foreground">Total</span>
            <span className="font-bold text-2xl text-primary">${grandTotal.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
