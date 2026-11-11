export interface Customer {
    id: number;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    credit_limit?: number;
    is_active?: boolean;
}

export interface CustomerDto {
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    credit_limit?: number;
    is_active?: boolean;
}