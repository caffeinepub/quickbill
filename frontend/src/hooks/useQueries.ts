import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Product, LineItem, Bill, CustomerView } from '../backend';

// ─── Products ────────────────────────────────────────────────────────────────

export function useGetProducts() {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, price }: { name: string; price: number }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addProduct(name, price);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteProduct(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

// ─── Customers ───────────────────────────────────────────────────────────────

export function useCustomers() {
  const { actor, isFetching } = useActor();

  return useQuery<CustomerView[]>({
    queryKey: ['customers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCustomers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCustomer(id: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<CustomerView | null>({
    queryKey: ['customer', id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getCustomer(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useAddCustomer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, whatsappNumber }: { name: string; whatsappNumber: string }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.addCustomer(name, whatsappNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

export function useDeleteCustomer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteCustomer(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['bills'] });
    },
  });
}

export function useCustomerBills(customerId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Bill[]>({
    queryKey: ['customerBills', customerId?.toString()],
    queryFn: async () => {
      if (!actor || customerId === null) return [];
      return actor.getCustomerBills(customerId);
    },
    enabled: !!actor && !isFetching && customerId !== null,
  });
}

// ─── Bills ────────────────────────────────────────────────────────────────────

export function useCreateBill() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      customerId,
      items,
    }: {
      customerId: bigint;
      items: LineItem[];
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createBill(customerId, items);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bills'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['customerBills'] });
    },
  });
}

export function useGetBill(id: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Bill>({
    queryKey: ['bill', id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) throw new Error('Invalid');
      return actor.getBill(id);
    },
    enabled: !!actor && !isFetching && id !== null,
    retry: false,
  });
}

export function useGetAllBills() {
  const { actor, isFetching } = useActor();

  return useQuery<Bill[]>({
    queryKey: ['bills'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBills();
    },
    enabled: !!actor && !isFetching,
  });
}
