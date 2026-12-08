export interface InventoryStock {
    id: number;
    warehouse_id: number;
    product_id: number;
    stock: number;
    min_stock?: number;
    product?: {
        id: number;
        sku?: string;
        name: string;
        sale_price?: number;
    };
    warehouse?: {
        id: number;
        name: string;
    };
    updated_at?: string;
}

export interface StockAdjustmentDto {
    warehouse_id: number;
    product_id: number;
    quantity: number;
    reason?: string;
}