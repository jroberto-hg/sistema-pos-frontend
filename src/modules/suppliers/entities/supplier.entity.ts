export interface Supplier {
    id: number;
    name: string;
    contact_name?: string;
    email?: string;
    phone?: string;
    rfc?: string;
    address?: string;
    is_active?: boolean;
}

export interface SupplierDto {
    name: string;
    contact_name?: string;
    email?: string;
    phone?: string;
    rfc?: string;
    address?: string;
}