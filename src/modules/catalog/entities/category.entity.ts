export interface Category {
    id: number;
    name: string;
    description?: string;
    is_active?: boolean;
}

export interface CategoryDto {
    name: string;
    description?: string;
}