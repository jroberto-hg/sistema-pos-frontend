import type React from "react";
import { useState } from "react";
import { authRepository } from "../../auth/repositorties/auth.repository";

interface RegisterViewProps {
    onRegisterSuccess: () => void;
    onSwitchToLogin: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({ onRegisterSuccess, onSwitchToLogin }) => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        app_key: '',
        name: '',
        paternal_lastname: '',
        maternal_lastname: '',
        role_id: 2,
    });

    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'role_id' ? Number(value) : value
        }));
    };

    const handleSubmit = async (e: React.SyntheticEvent) => { 
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            await authRepository.register(formData);
            onRegisterSuccess();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al registrar el usuario. Intenta de nuevo.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'var(--paper)', padding: '20px 0' }}>
            <div className="glass-card" style={{ width: '100%', maxWidth: '460px', padding: '32px' }}>
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <div style={{ display: 'inline-flex', marginBottom: '8px', flexDirection: 'column', alignItems: 'center' }}>
                        <span style={{ color: 'var(--ink)', fontWeight: 'bold', fontSize: '18px', marginBottom: '4px' }}>POS</span>
                        <h1 style={{ fontSize: '22px', margin: '0 0 4px', fontWeight: 600 }}>Crear Cuenta</h1>
                        <p style={{ color: 'var(--ink-soft)', fontSize: '13px', margin: 0 }}>Registro de Personal</p>
                    </div>
                </div>

                {error && (
                    <div style={{ background: 'var(--err-bg)', color: 'var(--err)', padding: '10px 14px', borderRadius: '4px', fontSize: '13px', marginBottom: '16px', border: '1px solid var(--err)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                                Usuario
                            </label>
                            <input 
                                type="text" 
                                name="username"
                                value={formData.username} 
                                onChange={handleChange} 
                                required
                                style={{ width: '100%', padding: '9px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', fontSize: '13px' }}
                                placeholder="usuario"
                            />
                        </div>
                        
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                                Rol del Sistema
                            </label>
                            <select 
                                name="role_id"
                                value={formData.role_id} 
                                onChange={handleChange} 
                                required
                                style={{ width: '100%', padding: '9px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', fontSize: '13px' }}
                            >
                                <option value={2}>Cajero</option>
                                <option value={3}>Auditor</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                            Correo Electrónico
                        </label>
                        <input 
                            type="email" 
                            name="email"
                            value={formData.email} 
                            onChange={handleChange} 
                            required
                            style={{ width: '100%', padding: '9px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', fontSize: '13px' }}
                            placeholder="prueba@pos.com"
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                            Contraseña
                        </label>
                        <input 
                            type="password" 
                            name="app_key"
                            value={formData.app_key} 
                            onChange={handleChange} 
                            required
                            style={{ width: '100%', padding: '9px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', fontSize: '13px' }}
                            placeholder="••••••••"
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                            Nombre
                        </label>
                        <input 
                            type="text" 
                            name="name"
                            value={formData.name} 
                            onChange={handleChange} 
                            required
                            style={{ width: '100%', padding: '9px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', fontSize: '13px' }}
                            placeholder="Nombre"
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                                Apellido Paterno
                            </label>
                            <input 
                                type="text" 
                                name="paternal_lastname"
                                value={formData.paternal_lastname} 
                                onChange={handleChange} 
                                required
                                style={{ width: '100%', padding: '9px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', fontSize: '13px' }}
                                placeholder="Paterno"
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                                Apellido Materno
                            </label>
                            <input 
                                type="text" 
                                name="maternal_lastname"
                                value={formData.maternal_lastname} 
                                onChange={handleChange} 
                                required
                                style={{ width: '100%', padding: '9px 10px', background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: '3px', color: 'var(--ink)', fontFamily: 'inherit', fontSize: '13px' }}
                                placeholder="Materno"
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn-claro" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
                        {loading ? 'Registrando...' : 'Registrar Cuenta'}
                    </button>

                    {onSwitchToLogin && (
                        <div style={{ textAlign: 'center', marginTop: '8px' }}>
                            <button 
                                type="button" 
                                onClick={onSwitchToLogin}
                                style={{ background: 'none', border: 'none', color: 'var(--ink-soft)', cursor: 'pointer', fontSize: '13px', textDecoration: 'underline' }}
                            >
                                ¿Ya tienes una cuenta? Inicia sesión
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};