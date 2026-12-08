import { useEffect, useState } from "react";
import type { Supplier, SupplierDto } from "../entities/supplier.entity";
import { supplierRepository } from "../repositories/supplier.repository";

const INITIAL_DTO: SupplierDto = { name: '', contact_name: '', email: '', phone: '', rfc: '', address: '' };

export const SuppliersView: React.FC = () => { 
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState<SupplierDto>(INITIAL_DTO);
    const [editingId, setEditingId] = useState<number | null>(null);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await supplierRepository.getAll({ page: 1, limit: 50 });
            setSuppliers(res.data || []);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        if (editingId) {
            await supplierRepository.update(editingId, form);
        } else {
            await supplierRepository.create(form);
        }
        setForm(INITIAL_DTO);
        setEditingId(null);
        await loadData();
    };

    const handleEdit = (s: Supplier) => {
        setEditingId(s.id);
        setForm({
            name: s.name,
            contact_name: s.contact_name || '',
            email: s.email || '',
            phone: s.phone || '',
            rfc: s.rfc || '',
            address: s.address || '',
        });
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('¿Eliminar proveedor?')) return;
        await supplierRepository.remove(id);
        await loadData();
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-gray-800">Proveedores</h1>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 rounded-lg border bg-white p-4 shadow-sm md:grid-cols-3">
                <input
                    type="text"
                    placeholder="Razón social / Nombre *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="rounded border px-3 py-2 text-sm"
                />
                <input
                    type="text"
                    placeholder="Contacto"
                    value={form.contact_name}
                    onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                    className="rounded border px-3 py-2 text-sm"
                />
                <input
                    type="email"
                    placeholder="Correo electrónico"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="rounded border px-3 py-2 text-sm"
                />
                <input
                    type="text"
                    placeholder="Teléfono"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="rounded border px-3 py-2 text-sm"
                />
                <input
                    type="text"
                    placeholder="RFC"
                    value={form.rfc}
                    onChange={(e) => setForm({ ...form, rfc: e.target.value })}
                    className="rounded border px-3 py-2 text-sm uppercase"
                />
                <div className="flex gap-2">
                    <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                        {editingId ? 'Actualizar' : '+ Guardar'}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={() => { setEditingId(null); setForm(INITIAL_DTO); }}
                            className="rounded border px-3 py-2 text-sm text-gray-600"
                        >
                            Cancelar
                        </button>
                    )}
                </div>
            </form>

            <div className="overflow-x-auto rounded-lg border bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50 text-left text-xs font-semibold uppercase text-gray-600">
                        <tr>
                            <th className="px-4 py-3">Proveedor</th>
                            <th className="px-4 py-3">Contacto</th>
                            <th className="px-4 py-3">Teléfono</th>
                            <th className="px-4 py-3">RFC</th>
                            <th className="px-4 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">Cargando...</td></tr>
                        ) : suppliers.length === 0 ? (
                            <tr><td colSpan={5} className="px-4 py-6 text-center text-gray-500">No hay proveedores registrados.</td></tr>
                        ) : (
                            suppliers.map((s) => (
                                <tr key={s.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium">{s.name}</td>
                                    <td className="px-4 py-3 text-gray-600">{s.contact_name || '-'}</td>
                                    <td className="px-4 py-3 text-gray-600">{s.phone || '-'}</td>
                                    <td className="px-4 py-3 text-gray-600">{s.rfc || '-'}</td>
                                    <td className="px-4 py-3 text-right space-x-2">
                                        <button onClick={() => handleEdit(s)} className="rounded border px-2.5 py-1 text-xs">Editar</button>
                                        <button onClick={() => handleDelete(s.id)} className="rounded border border-red-200 px-2.5 py-1 text-xs text-red-600">Eliminar</button>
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