export interface TransferDetail {
    id?: number;
    product_id: number;
    quantity: number;
    product?: {
        id: number;
        name: string;
        sku?: string;
    };
}

export interface Transfer {
    id: number;
    origin_warehouse_id: number;
    destination_warehouse_id: number;
    origin_warehouse?: { id: number; name: string };
    destination_warehouse?: { id: number; name: string };
    status?: string;
    notes?: string;
    details: TransferDetail[];
    created_at?: string;
}

export interface TransferDto {
    origin_warehouse_id: number;
    destination_warehouse_id: number;
    notes?: string;
    items: {
        product_id: number;
        quantity: number;
    }[];
}