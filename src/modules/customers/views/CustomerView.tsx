import { useEffect, useState, useCallback } from "react";
import type { Customer, CustomerDto } from "../entities/customer.entity";
import { customerRepository } from "../repositories/customer.repository";

export const CustomerView: React.FC = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    // Paginación
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const limit = 10;

    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [deleteCustomer, setDeleteCustomer] = useState<Customer | null>(null);

    // Mensajes
    const [messageError, setMessageError] = useState<string | null>(null);
    const [messageSuccess, setMessageSuccess] = useState<string | null>(null);

    const [formData, setFormData] = useState<CustomerDto>({
        name: '',
        phone: '',
        email: '',
        address: '',
        credit_limit: 0
    });

    const fetchCustomers = useCallback(async (currentPage: number) => { 
        setLoading(true);
        try {
            const response: any = await customerRepository.getAll({ page: currentPage, limit });

            if (response && response.data) {
                setCustomers(response.data);
                setTotalPages(response.lastPage || 1);
            } else if (Array.isArray(response)) {
                setCustomers(response);
                setTotalPages(1);
            } else {
                setCustomers([]);
            }
        } catch (error) {
            console.error('Error al cargar clientes:', error);
            setCustomers([]);
        } finally {
            setLoading(false);
        }
    }, [limit]);

    useEffect(() => {
        fetchCustomers(page);
    }, [page, fetchCustomers]);

    const handleOpenModalCreate = () => {
        setMessageError(null);
        setMessageSuccess(null);
        setEditingCustomer(null);
        setFormData({ name: '', phone: '', email: '', address: '', credit_limit: 0 });
        setShowModal(true);
    };

    const handleOpenModalEdit = (customer: Customer) => {
        setMessageError(null);
        setMessageSuccess(null);
        setEditingCustomer(customer);
        setFormData({
            name: customer.name,
            phone: customer.phone || '',
            email: customer.email || '',
            address: customer.address || '',
            credit_limit: customer.credit_limit || 0
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        setMessageError(null);
        setMessageSuccess(null);

        try {
            const payload = {
                ...formData,
                credit_limit: Number(formData.credit_limit)
            };

            let response: any;
            if (editingCustomer) {
                response = await customerRepository.update(editingCustomer.id, payload);
                setMessageSuccess(response?.message || 'Cliente actualizado exitosamente.');
            } else {
                response = await customerRepository.create(payload);
                setMessageSuccess(response?.message || 'Cliente registrado exitosamente.');
            }

            setFormData({ name: '', phone: '', email: '', address: '', credit_limit: 0 });
            setEditingCustomer(null);
            fetchCustomers(page);

            setTimeout(() => {
                setShowModal(false);
                setMessageSuccess(null);
            }, 1200);
        } catch (error: any) {
            setMessageError(error.response?.data?.message || 'Error al guardar el cliente.');
        }
    };

    const handleDelete = async () => {
        if (!deleteCustomer) return;
        try {
            await customerRepository.remove(deleteCustomer.id);
            setDeleteCustomer(null);
            fetchCustomers(page);
        } catch (error: any) {
            alert(error.response?.data?.message || "No se pudo eliminar el cliente.");
            setDeleteCustomer(null);
        }
    };
    
    return (
        <div>
            {/* Cabecera */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 600, margin: '0 0 4px' }}>Gestión de Clientes</h2>
                    <p style={{ color: 'var(--ink-soft)', fontSize: '14px', margin: 0 }}>Directorio de clientes y control de crédito.</p>
                </div>
                <button className="btn-claro" onClick={handleOpenModalCreate}>
                    + Nuevo Cliente
                </button>
            </div>

            {/* Tabla de Registros */}
            {loading ? (
                <p style={{ color: 'var(--ink-faint)' }}>Cargando clientes...</p>
            ) : (
                <div className="glass-card" style={{ padding: 0, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                        <thead>
                            <tr style={{ background: 'var(--paper)', borderBottom: '1px solid var(--rule)' }}>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>ID</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Nombre</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Teléfono</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Email</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase' }}>Límite Crédito</th>
                                <th style={{ padding: '12px 16px', color: 'var(--ink-faint)', fontSize: '11px', textTransform: 'uppercase', textAlign: 'right' }}>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.length > 0 ? (
                                customers.map((c) => (
                                    <tr key={c.id} style={{ borderBottom: '1px solid var(--rule)' }}>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}><span className="mono">#{c.id}</span></td>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{c.name}</td>
                                        <td style={{ padding: '12px 16px', color: 'var(--ink-soft)' }}>{c.phone || 'N/A'}</td>
                                        <td style={{ padding: '12px 16px', color: 'var(--ink-soft)' }}>{c.email || 'N/A'}</td>
                                        <td style={{ padding: '12px 16px', fontWeight: 600 }}><span className="mono">${Number(c.credit_limit || 0).toFixed(2)}</span></td>
                                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => handleOpenModalEdit(c)} 
                                                style={{ background: 'none', border: 'none', color: 'var(--ink)', cursor: 'pointer', marginRight: '12px', fontSize: '13px', textDecoration: 'underline' }}
                                            >
                                                Editar
                                            </button>
                                            <button 
                                                onClick={() => setDeleteCustomer(c)} 
                                                style={{ background: 'none', border: 'none', color: 'var(--err)', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}
                                            >
                                                Eliminar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '24px', color: 'var(--ink-soft)' }}>
                                        No hay clientes registrados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Paginación */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderTop: '1px solid var(--rule)', background: 'var(--paper)' }}>
                        <button 
                            disabled={page <= 1} 
                            onClick={() => setPage(p => p - 1)}
                            style={{ padding: '6px 14px', background: 'transparent', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', opacity: page <= 1 ? 0.4 : 1, cursor: page <= 1 ? 'not-allowed' : 'pointer', fontSize: '13px' }}
                        >
                            Anterior
                        </button>
                        <span style={{ fontSize: '13px', color: 'var(--ink-soft)' }}>
                            Página <strong>{page}</strong> de <strong>{totalPages || 1}</strong>
                        </span>
                        <button 
                            disabled={page >= totalPages} 
                            onClick={() => setPage(p => p + 1)}
                            style={{ padding: '6px 14px', background: 'transparent', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', opacity: page >= totalPages ? 0.4 : 1, cursor: page >= totalPages ? 'not-allowed' : 'pointer', fontSize: '13px' }}
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            )}

            {/* Modal de Crear / Editar */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '450px', background: 'var(--paper-raised)', padding: '24px' }}>
                        <h3 style={{ margin: '0 0 16px', fontSize: '18px' }}>
                            {editingCustomer ? 'Editar Cliente' : 'Registrar Nuevo Cliente'}
                        </h3>

                        {messageError && (
                            <div style={{ background: 'var(--err-bg)', color: 'var(--err)', padding: '10px 14px', borderRadius: '4px', fontSize: '13px', marginBottom: '16px', border: '1px solid var(--err)' }}>
                                {messageError}
                            </div>
                        )}

                        {messageSuccess && (
                            <div style={{ background: 'var(--ok-bg)', color: 'var(--ok)', padding: '10px 14px', borderRadius: '4px', fontSize: '13px', marginBottom: '16px', border: '1px solid var(--ok)' }}>
                                {messageSuccess}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Nombre Completo</label>
                                <input 
                                    type="text" 
                                    value={formData.name} 
                                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                                    required 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)' }} 
                                    placeholder="ej. Juan Pérez" 
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Teléfono</label>
                                    <input 
                                        type="text" 
                                        value={formData.phone} 
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})} 
                                        style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)' }} 
                                        placeholder="6671234567" 
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Límite de Crédito ($)</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        value={formData.credit_limit} 
                                        onChange={(e) => setFormData({...formData, credit_limit: Number(e.target.value)})} 
                                        style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)' }} 
                                    />
                                </div>
                            </div>
                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Email</label>
                                <input 
                                    type="email" 
                                    value={formData.email} 
                                    onChange={(e) => setFormData({...formData, email: e.target.value})} 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)' }} 
                                    placeholder="cliente@correo.com" 
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '12px', fontWeight: 600, display: 'block', marginBottom: '4px' }}>Dirección</label>
                                <textarea 
                                    value={formData.address} 
                                    onChange={(e) => setFormData({...formData, address: e.target.value})} 
                                    style={{ width: '100%', padding: '8px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', resize: 'vertical', minHeight: '50px' }} 
                                    placeholder="Calle, número, colonia..." 
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button type="submit" className="btn-claro" style={{ flex: 1 }}>
                                    {editingCustomer ? 'Actualizar' : 'Guardar'}
                                </button>
                                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '8px', background: 'transparent', border: '1px solid var(--rule)', color: 'var(--ink)', borderRadius: '3px', cursor: 'pointer' }}>
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal de Confirmación de Eliminación */}
            {deleteCustomer && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1100 }}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '400px', background: 'var(--paper-raised)', padding: '24px', textAlign: 'center' }}>
                        <h3 style={{ margin: '0 0 8px', fontSize: '18px', color: 'var(--ink)' }}>¿Eliminar cliente?</h3>
                        <p style={{ color: 'var(--ink-soft)', fontSize: '13px', margin: '0 0 20px' }}>
                            Estás a punto de eliminar a <strong>"{deleteCustomer.name}"</strong>. Esta acción no se puede deshacer.
                        </p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button 
                                onClick={handleDelete} 
                                style={{ flex: 1, padding: '8px', background: 'var(--err)', color: '#fff', border: 'none', borderRadius: '3px', cursor: 'pointer', fontWeight: 600 }}
                            >
                                Sí, eliminar
                            </button>
                            <button 
                                onClick={() => setDeleteCustomer(null)} 
                                style={{ flex: 1, padding: '8px', background: 'transparent', border: '1px solid var(--rule)', color: 'var(--ink)', borderRadius: '3px', cursor: 'pointer' }}
                            >
                                Cancelar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};