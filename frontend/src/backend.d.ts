import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CustomerView {
    id: bigint;
    name: string;
    billIds: Array<bigint>;
    whatsappNumber: string;
}
export interface LineItem {
    quantity: bigint;
    product: Product;
}
export interface Product {
    name: string;
    price: number;
}
export interface Bill {
    id: bigint;
    total: number;
    timestamp: bigint;
    customerId: bigint;
    items: Array<LineItem>;
}
export interface backendInterface {
    addCustomer(name: string, whatsappNumber: string): Promise<CustomerView>;
    addProduct(name: string, price: number): Promise<void>;
    createBill(customerId: bigint, items: Array<LineItem>): Promise<bigint>;
    deleteCustomer(id: bigint): Promise<boolean>;
    deleteProduct(name: string): Promise<void>;
    getAllBills(): Promise<Array<Bill>>;
    getBill(id: bigint): Promise<Bill>;
    getCustomer(id: bigint): Promise<CustomerView | null>;
    getCustomerBills(customerId: bigint): Promise<Array<Bill>>;
    getCustomers(): Promise<Array<CustomerView>>;
    getProducts(): Promise<Array<Product>>;
}
