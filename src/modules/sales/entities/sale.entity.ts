export type SaleStatus = 'COMPLETED' | 'CANCELLED' | 'PENDING';

export interface SaleDetail {
    id?: number;
    product_id: number;
    quantity: number;
    unit_price: number;
    subtotal: number;
    product?: {
        id: number;
        name: string;
        sku?: string;
    };
}

export interface Sale {
    id: number;
    invoice_number?: string;
    payment_method: string;
    customer_id?: number | null;
    customer?: { id: number; name: string };
    warehouse_id?: number;
    subtotal: number;
    tax: number;
    total: number;
    status: SaleStatus | string;
    details: SaleDetail[];
    created_at?: string;
}

export interface SaleDto {
    invoice_number?: string;
    payment_method: string;
    customer_id?: number | null;
    warehouse_id?: number;
    tax?: number;
    items: {
        product_id: number;
        quantity: number;
    }[];
}