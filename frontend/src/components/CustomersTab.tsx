import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { CustomerCard } from './CustomerCard';
import { useCustomers } from '@/hooks/useQueries';
import { Search, Users, Loader2, AlertCircle } from 'lucide-react';

export function CustomersTab() {
  const [search, setSearch] = useState('');
  const { data: customers, isLoading, isError } = useCustomers();

  const filtered = useMemo(() => {
    if (!customers) return [];
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.whatsappNumber.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          placeholder="Search by name or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin mb-3 text-primary" />
          <p className="text-sm">Loading customers…</p>
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <AlertCircle className="h-10 w-10 mb-3 text-destructive/60" />
          <p className="text-sm font-semibold text-foreground">Failed to load customers</p>
          <p className="text-xs mt-1">Please try again later.</p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && customers && customers.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Users className="h-12 w-12 mb-3 opacity-25" />
          <p className="text-sm font-medium">No customers yet</p>
          <p className="text-xs mt-1 text-center max-w-xs">
            Customers are automatically added when you create a bill.
          </p>
        </div>
      )}

      {/* No search results */}
      {!isLoading && !isError && customers && customers.length > 0 && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <Search className="h-10 w-10 mb-3 opacity-25" />
          <p className="text-sm font-medium">No results found</p>
          <p className="text-xs mt-1">Try a different name or phone number.</p>
        </div>
      )}

      {/* Customer list */}
      {!isLoading && !isError && filtered.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground font-medium">
            {filtered.length} customer{filtered.length !== 1 ? 's' : ''}
            {search.trim() ? ' found' : ' total'}
          </p>
          {filtered.map((customer) => (
            <CustomerCard key={customer.id.toString()} customer={customer} />
          ))}
        </div>
      )}
    </div>
  );
}
