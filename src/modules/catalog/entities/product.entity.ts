import type { Category } from "./category.entity";
import type { Unit } from "./unit.entity";

export interface Product {
    id: number;
    sku: string;
    name: string;
    description?: string;
    purchase_price: number;
    sale_price: number;
    stock: number;
    is_active?: boolean;
    category_id: number;
    category?: Category;
    unit_id: number;
    unit?: Unit;
}

export interface ProductDto {
    sku: string;
    name: string;
    description?: string;
    purchase_price: number;
    sale_price: number;
    stock: number;
    category_id: number;
    unit_id: number;
}