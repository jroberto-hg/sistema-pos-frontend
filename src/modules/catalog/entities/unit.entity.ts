export interface Unit {
    id: number;
    name: string;
    abbreviation: string;
    description?: string;
    is_active?: boolean;
}

export interface UnitDto {
    name: string;
    abbreviation: string;
    description?: string;
}