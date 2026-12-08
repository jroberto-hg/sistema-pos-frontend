export interface Warehouse {
    id: number;
    name: string;
    location?: string;
    is_active?: boolean;
    created_at?: string;
}

export interface WarehouseDto {
    name: string;
    location?: string;
}