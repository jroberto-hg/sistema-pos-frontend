export interface QuotationItem {
    id?: number;
    product_id: number;
    quantity: number;
    unit_price?: number;
    subtotal?: number;
    product?: {
        id: number;
        name: string;
        sku?: string;
    };
}

export interface Quotation {
    id: number;
    folio?: string;
    customer_id?: number | null;
    customer?: { id: number; name: string };
    user_id?: number;
    subtotal: number;
    tax: number;
    total: number;
    status?: string;
    items: QuotationItem[];
    created_at?: string;
}

export interface QuotationDto {
    customer_id?: number | null;
    tax?: number;
    items: {
        product_id: number;
        quantity: number;
        unit_price?: number;
    }[];
}