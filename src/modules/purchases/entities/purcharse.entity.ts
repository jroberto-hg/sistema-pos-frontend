export interface PurchaseDetail {
    id?: number;
    product_id: number;
    quantity: number;
    unit_price: number;
    subtotal?: number;
    product?: {
        id: number;
        name: string;
        sku?: string;
    };
}

export interface Purchase {
    id: number;
    folio?: string;
    supplier_id: number;
    supplier?: { id: number; name: string };
    warehouse_id?: number;
    subtotal: number;
    tax: number;
    total: number;
    status?: string;
    details: PurchaseDetail[];
    created_at?: string;
}

export interface PurchaseDto {
    supplier_id: number;
    warehouse_id?: number;
    tax?: number;
    items: {
        product_id: number;
        quantity: number;
        unit_price: number;
    }[];
}