import { useEffect, useState } from "react";
import type { Warehouse } from "../../warehouse/entities/warehouse.entity";
import type { InventoryStock } from "../entities/inventory.entity";
import { inventoryRepository } from "../repositories/inventory.repository";
import { warehouseRepository } from "../../warehouse/repositories/warehouse.repository";

export const InventoryView: React.FC = () => {
    const [stocks, setStocks] = useState<InventoryStock[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [selectedWarehouse, setSelectedWarehouse] = useState<number | ''>('');
    const [loading, setLoading] = useState(false);

     // Ajuste rápido
    const [productId, setProductId] = useState('');
    const [warehouseId, setWarehouseId] = useState('');
    const [quantity, setQuantity] = useState('');
    const [reason, setReason] = useState('');

    const loadStock = async (whId?: number) => {
        setLoading(true);
        try {
            const res = await inventoryRepository.getStock({
                page: 1,
                limit: 100,
                warehouseId: whId || undefined,
            });
            const list = Array.isArray(res) ? res : res.data || [];
            setStocks(list);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        warehouseRepository.getAll({ page: 1, limit: 50 }).then((res) => setWarehouses(res.data || []));
        loadStock();
    }, []);

    const handleFilterWarehouse = (val: string) => {
        setSelectedWarehouse(val ? Number(val) : '');
        loadStock(val ? Number(val) : undefined);
    };

    const handleAdjust = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!warehouseId || !productId || !quantity) return;
        await inventoryRepository.adjustStock({
            warehouse_id: Number(warehouseId),
            product_id: Number(productId),
            quantity: Number(quantity),
            reason,
        });
        setProductId('');
        setQuantity('');
        setReason('');
        await loadStock(selectedWarehouse ? Number(selectedWarehouse) : undefined);
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-bold text-gray-800">Inventario por Almacén</h1>
                <select
                    value={selectedWarehouse}
                    onChange={(e) => handleFilterWarehouse(e.target.value)}
                    className="rounded border px-3 py-2 text-sm"
                >
                    <option value="">Todos los almacenes</option>
                    {warehouses.map((w) => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                </select>
            </div>

            <form onSubmit={handleAdjust} className="flex flex-wrap gap-3 rounded-lg border bg-white p-4 shadow-sm">
                <select
                    value={warehouseId}
                    onChange={(e) => setWarehouseId(e.target.value)}
                    required
                    className="rounded border px-3 py-2 text-sm"
                >
                    <option value="">Almacén *</option>
                    {warehouses.map((w) => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                </select>
                <input
                    type="number"
                    placeholder="ID Producto *"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    required
                    className="w-36 rounded border px-3 py-2 text-sm"
                />
                <input
                    type="number"
                    placeholder="Cantidad (+/-) *"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                    className="w-40 rounded border px-3 py-2 text-sm"
                />
                <input
                    type="text"
                    placeholder="Motivo del ajuste"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="flex-1 min-w-[180px] rounded border px-3 py-2 text-sm"
                />
                <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                    Ajustar Stock
                </button>
            </form>

            <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
                        <tr>
                            <th className="px-4 py-3">Almacén</th>
                            <th className="px-4 py-3">SKU</th>
                            <th className="px-4 py-3">Producto</th>
                            <th className="px-4 py-3 text-right">Existencia</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-500">Cargando inventario...</td></tr>
                        ) : stocks.length === 0 ? (
                            <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-500">Sin registros de stock.</td></tr>
                        ) : (
                            stocks.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">{item.warehouse?.name || `Almacén #${item.warehouse_id}`}</td>
                                    <td className="px-4 py-3 text-gray-500">{item.product?.sku || '-'}</td>
                                    <td className="px-4 py-3 font-medium">{item.product?.name || `Producto #${item.product_id}`}</td>
                                    <td className="px-4 py-3 text-right font-semibold">{item.stock}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};