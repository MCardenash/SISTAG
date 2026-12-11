
import { useState } from 'react';
import api from '../services/api';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

function Login({ onLogin }) {
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');

    const manejarLogin = async (e) => {
        e.preventDefault();
        setError('');
        setCargando(true);

        try {
            const respuesta = await api.post('/auth/login', {
                correo,
                password
            });

            const { token, usuario } = respuesta.data;

            sessionStorage.setItem('token', token);
            sessionStorage.setItem('usuario', JSON.stringify(usuario));

            onLogin(usuario);

        } catch (error) {
            setError(
                error.response?.data?.mensaje ||
                'No se pudo iniciar sesión. Verifique la conexión.'
            );
        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">

                <div className="login-logo">
                    <div className="login-logo-icon">
                        <LockKeyhole size={30} />
                    </div>

                    <h1>SISTAG</h1>
                    <p>Sistema de Administración Ganadera</p>
                </div>

                <div className="login-heading">
                    <h2>Bienvenido</h2>
                    <p>Ingrese sus credenciales para acceder al sistema.</p>
                </div>

                <form onSubmit={manejarLogin}>

                    <div className="login-field">
                        <label htmlFor="correo">Correo electrónico</label>

                        <div className="login-input-wrapper">
                            <Mail size={19} />
                            <input
                                id="correo"
                                type="email"
                                placeholder="Ingrese su correo"
                                value={correo}
                                onChange={(e) => setCorreo(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="login-field">
                        <label htmlFor="password">Contraseña</label>

                        <div className="login-input-wrapper">
                            <LockKeyhole size={19} />
                            <input
                                id="password"
                                type={mostrarPassword ? 'text' : 'password'}
                                placeholder="Ingrese su contraseña"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="login-toggle-password"
                                onClick={() => setMostrarPassword(!mostrarPassword)}
                                aria-label="Mostrar u ocultar contraseña"
                            >
                                {mostrarPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={cargando}
                    >
                        {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                    </button>

                </form>

                <div className="login-footer">
                    Sistema de gestión para la cooperativa ganadera
                    <br />
                    San Pedro de Cajas - Junín
                </div>

            </div>
        </div>
    );
}

export default Login;
