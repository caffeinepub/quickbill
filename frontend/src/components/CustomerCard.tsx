import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useCustomerBills, useDeleteCustomer } from '@/hooks/useQueries';
import { maskWhatsAppNumber, formatTimestamp } from '@/utils/phoneUtils';
import type { CustomerView } from '../backend';
import {
  User,
  Phone,
  Receipt,
  ChevronDown,
  ChevronUp,
  Trash2,
  Loader2,
  Calendar,
} from 'lucide-react';

interface CustomerCardProps {
  customer: CustomerView;
}

export function CustomerCard({ customer }: CustomerCardProps) {
  const [expanded, setExpanded] = useState(false);

  const deleteCustomer = useDeleteCustomer();
  const {
    data: bills,
    isLoading: billsLoading,
  } = useCustomerBills(expanded ? customer.id : null);

  const handleDelete = async () => {
    try {
      await deleteCustomer.mutateAsync(customer.id);
    } catch (err) {
      console.error('Failed to delete customer:', err);
    }
  };

  const billCount = customer.billIds.length;

  return (
    <Card className="shadow-card overflow-hidden">
      <CardContent className="p-0">
        {/* Main row */}
        <div className="flex items-center gap-3 p-4">
          {/* Avatar */}
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{customer.name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <Phone className="h-3 w-3 text-muted-foreground flex-shrink-0" />
              <p className="text-xs text-muted-foreground font-mono truncate">
                {maskWhatsAppNumber(customer.whatsappNumber)}
              </p>
            </div>
          </div>

          {/* Bill count badge */}
          <Badge variant="secondary" className="flex-shrink-0 gap-1 text-xs">
            <Receipt className="h-3 w-3" />
            {billCount} bill{billCount !== 1 ? 's' : ''}
          </Badge>

          {/* Actions */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Expand toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? 'Collapse' : 'Expand'}
            >
              {expanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>

            {/* Delete */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  aria-label="Delete customer"
                  disabled={deleteCustomer.isPending}
                >
                  {deleteCustomer.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Customer?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently remove <strong>{customer.name}</strong> from your
                    customer database. Their bill history will no longer be linked. This action
                    cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        {/* Expanded bill history */}
        {expanded && (
          <>
            <Separator />
            <div className="px-4 py-3 bg-muted/30">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Bill History
              </p>

              {billsLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              ) : !bills || bills.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-3">
                  No bills found for this customer.
                </p>
              ) : (
                <div className="space-y-2">
                  {bills.map((bill) => (
                    <div
                      key={bill.id.toString()}
                      className="flex items-center justify-between bg-background rounded-lg px-3 py-2 border border-border/50"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Receipt className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground">
                            Bill #{bill.id.toString()}
                          </p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            <p className="text-xs text-muted-foreground truncate">
                              {formatTimestamp(bill.timestamp)}
                            </p>
                          </div>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-primary flex-shrink-0 ml-2">
                        ${bill.total.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
