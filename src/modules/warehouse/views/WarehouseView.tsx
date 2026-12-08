import type React from "react";
import { useEffect, useState } from "react";
import type { Warehouse, WarehouseDto } from '../entities/warehouse.entity';
import { warehouseRepository } from "../repositories/warehouse.repository";

export const WarehouseView: React.FC = () => {
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await warehouseRepository.getAll({ page: 1, limit: 50 });
            setWarehouses(res.data || []);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        const dto: WarehouseDto = { name, location };
        if (editingId) {
            await warehouseRepository.update(editingId, dto);
        } else {
            await warehouseRepository.create(dto);
        }
        setName('');
        setLocation('');
        setEditingId(null);
        await loadData();
    };

    const handleEdit = (w: Warehouse) => {
        setEditingId(w.id);
        setName(w.name);
        setLocation(w.location || '');
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('¿Eliminar este almacén?')) return;
        await warehouseRepository.remove(id);
        await loadData();
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Almacenes</h1>

            <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 rounded-lg border bg-white p-4 shadow-sm">
                <input
                    type="text"
                    placeholder="Nombre del almacén *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="rounded border px-3 py-2 text-sm"
                />
                <input
                    type="text"
                    placeholder="Ubicación / Dirección"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="rounded border px-3 py-2 text-sm flex-1 min-w-[200px]"
                />
                <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                    {editingId ? 'Actualizar' : '+ Agregar'}
                </button>
                {editingId && (
                    <button
                        type="button"
                        onClick={() => { setEditingId(null); setName(''); setLocation(''); }}
                        className="rounded border px-3 py-2 text-sm text-gray-600"
                    >
                        Cancelar
                    </button>
                )}
            </form>

            <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
                        <tr>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">Nombre</th>
                            <th className="px-4 py-3">Ubicación</th>
                            <th className="px-4 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-500">Cargando...</td></tr>
                        ) : warehouses.length === 0 ? (
                            <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-500">Sin almacenes registrados.</td></tr>
                        ) : (
                            warehouses.map((w) => (
                                <tr key={w.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">{w.id}</td>
                                    <td className="px-4 py-3 font-medium">{w.name}</td>
                                    <td className="px-4 py-3 text-gray-600">{w.location || '-'}</td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <button onClick={() => handleEdit(w)} className="rounded border px-2.5 py-1 text-xs">Editar</button>
                                        <button onClick={() => handleDelete(w.id)} className="rounded border border-red-200 px-2.5 py-1 text-xs text-red-600">Eliminar</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};