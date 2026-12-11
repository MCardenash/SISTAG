
import { useEffect, useState } from 'react';

import {
  LayoutDashboard,
  PawPrint,
  Scissors,
  Package,
  ShoppingCart,
  Users,
  Menu,
  Bell,
  TrendingUp,
  ChevronRight,
  LogOut,
  RefreshCw
} from 'lucide-react';

import './App.css';

import Ganado from './pages/Ganado';
import Esquila from './pages/Esquila';
import Fibra from './pages/Fibra';
import Ventas from './pages/Ventas';
import Socios from './pages/Socios';
import Login from './pages/Login';

import api from './services/api';

function App() {
  const [usuario, setUsuario] = useState(() => {
    const token = sessionStorage.getItem('token');
    const usuarioGuardado = sessionStorage.getItem('usuario');

    if (!token || !usuarioGuardado) {
      return null;
    }

    try {
      return JSON.parse(usuarioGuardado);
    } catch {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('usuario');
      return null;
    }
  });

  const [activePage, setActivePage] = useState('Dashboard');
  const [menuOpen, setMenuOpen] = useState(true);

  const [cargandoDashboard, setCargandoDashboard] = useState(false);
  const [errorDashboard, setErrorDashboard] = useState('');

  const [dashboard, setDashboard] = useState({
    totalAnimales: 0,
    ovinos: 0,
    alpacas: 0,
    produccionFibra: 0,
    fibraDisponible: 0,
    ventasTotal: 0,
    cantidadVentas: 0
  });

  const cerrarSesion = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    setUsuario(null);
    setActivePage('Dashboard');
  };

  const cargarDashboard = async () => {
    setCargandoDashboard(true);
    setErrorDashboard('');

    try {
      const [
        respuestaAnimales,
        respuestaEsquilas,
        respuestaFibra,
        respuestaVentas
      ] = await Promise.all([
        api.get('/animales'),
        api.get('/esquilas'),
        api.get('/fibra/inventario'),
        api.get('/ventas/resumen')
      ]);

      const animales = Array.isArray(respuestaAnimales.data)
        ? respuestaAnimales.data
        : respuestaAnimales.data.animales || [];

      const esquilas = Array.isArray(respuestaEsquilas.data)
        ? respuestaEsquilas.data
        : respuestaEsquilas.data.esquilas || [];

      const animalesActivos = animales.filter(
        animal => animal.estado === 'Activo'
      );

      const ovinos = animalesActivos.filter(
        animal => animal.especie === 'Ovino'
      ).length;

      const alpacas = animalesActivos.filter(
        animal => animal.especie === 'Alpaca'
      ).length;

      const produccionFibra = esquilas.reduce(
        (total, esquila) => total + Number(esquila.pesoFibra || 0),
        0
      );

      const inventario = respuestaFibra.data.inventario ||
        respuestaFibra.data;

      const resumenVentas = respuestaVentas.data.resumen ||
        respuestaVentas.data;

      setDashboard({
        totalAnimales: animalesActivos.length,
        ovinos,
        alpacas,
        produccionFibra,
        fibraDisponible: Number(
          inventario.disponibleKg || 0
        ),
        ventasTotal: Number(
          resumenVentas.importeTotal || 0
        ),
        cantidadVentas: Number(
          resumenVentas.numeroOperaciones || 0
        )
      });

    } catch (error) {
      setErrorDashboard(
        error.response?.data?.mensaje ||
        'No se pudieron cargar los indicadores. Verifique la conexión con el servidor.'
      );
    } finally {
      setCargandoDashboard(false);
    }
  };

  useEffect(() => {
    if (usuario && activePage === 'Dashboard') {
      cargarDashboard();
    }
  }, [usuario, activePage]);

  if (!usuario) {
    return <Login onLogin={setUsuario} />;
  }

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Ganado', icon: PawPrint },
    { name: 'Esquila', icon: Scissors },
    { name: 'Inventario de fibra', icon: Package },
    { name: 'Ventas', icon: ShoppingCart },
    { name: 'Socios', icon: Users }
  ];

  const stats = [
    {
      title: 'Total de animales',
      value: dashboard.totalAnimales.toLocaleString('es-PE'),
      detail: 'Animales activos registrados',
      icon: PawPrint
    },
    {
      title: 'Producción de fibra',
      value: `${dashboard.produccionFibra.toFixed(2)} kg`,
      detail: 'Producción acumulada',
      icon: Scissors
    },
    {
      title: 'Fibra disponible',
      value: `${dashboard.fibraDisponible.toFixed(2)} kg`,
      detail: 'Stock para venta',
      icon: Package
    },
    {
      title: 'Ventas registradas',
      value: `S/ ${dashboard.ventasTotal.toLocaleString('es-PE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`,
      detail: `${dashboard.cantidadVentas} operaciones registradas`,
      icon: ShoppingCart
    }
  ];

  const porcentajeOvinos = dashboard.totalAnimales > 0
    ? (dashboard.ovinos / dashboard.totalAnimales) * 100
    : 0;

  const porcentajeAlpacas = dashboard.totalAnimales > 0
    ? (dashboard.alpacas / dashboard.totalAnimales) * 100
    : 0;

  return (
    <div className="app-container">

      <aside className={`sidebar ${menuOpen ? '' : 'sidebar-hidden'}`}>

        <div className="brand">
          <div className="brand-icon">
            <PawPrint size={27} />
          </div>

          <div>
            <h2>SISTAG</h2>
            <span>Gestión Ganadera</span>
          </div>
        </div>

        <div className="menu-label">MENÚ PRINCIPAL</div>

        <nav className="navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? 'active' : ''}`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {activePage === item.name && (
                  <ChevronRight size={17} />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="cooperative-icon">
            <Users size={20} />
          </div>

          <div>
            <strong>Cooperativa</strong>
            <span>San Pedro de Cajas</span>
          </div>
        </div>

      </aside>

      <main className="main-content">

        <header className="topbar">

          <button
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Mostrar u ocultar menú"
          >
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            SISTAG <span>/</span> {activePage}
          </div>

          <div className="topbar-actions">

            <div className="user-profile">
              <div className="avatar">
                {usuario.nombre?.charAt(0).toUpperCase() || 'U'}
              </div>

              <div className="user-info">
                <strong>{usuario.nombre}</strong>
                <span>{usuario.rol}</span>
              </div>
            </div>

            <button
              className="menu-toggle"
              onClick={cerrarSesion}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut size={20} />
            </button>

          </div>
        </header>

        <section className="page-content">

          <div className="welcome-section">

            <div>
              <span className="eyebrow">
                SISTEMA DE ADMINISTRACIÓN GANADERA
              </span>

              <h1>
                {activePage === 'Dashboard'
                  ? 'Panel de control'
                  : activePage}
              </h1>

              <p>
                Gestión y seguimiento de la actividad ganadera de la cooperativa.
              </p>
            </div>

            <div className="date-label">
              San Pedro de Cajas · Junín
            </div>

          </div>

          {activePage === 'Dashboard' ? (

            <>
              <div className="d-flex justify-content-end mb-3">
                <button
                  className="btn btn-outline-secondary btn-sm"
                  onClick={cargarDashboard}
                  disabled={cargandoDashboard}
                >
                  <RefreshCw
                    size={16}
                    className="me-2"
                  />
                  {cargandoDashboard ? 'Actualizando...' : 'Actualizar indicadores'}
                </button>
              </div>

              {errorDashboard && (
                <div className="alert alert-warning">
                  {errorDashboard}
                </div>
              )}

              <div className="stats-grid">

                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div className="stat-card" key={stat.title}>

                      <div className="stat-top">
                        <div className="stat-icon">
                          <Icon size={22} />
                        </div>

                        <span className="stat-period">
                          Acumulado
                        </span>
                      </div>

                      <h3>
                        {cargandoDashboard ? '...' : stat.value}
                      </h3>

                      <strong>{stat.title}</strong>
                      <p>{stat.detail}</p>

                    </div>
                  );
                })}

              </div>

              <div className="content-grid">

                <div className="panel">

                  <div className="panel-heading">
                    <div>
                      <h2>Resumen del ganado</h2>
                      <p>Distribución por especie</p>
                    </div>

                    <PawPrint size={22} />
                  </div>

                  <div className="animal-row">
                    <div className="animal-symbol sheep">O</div>

                    <div className="animal-description">
                      <strong>Ovinos</strong>
                      <span>Animales activos</span>
                    </div>

                    <strong className="animal-number">
                      {cargandoDashboard ? '...' : dashboard.ovinos}
                    </strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill sheep-fill"
                      style={{ width: `${porcentajeOvinos}%` }}
                    />
                  </div>

                  <div className="animal-row">
                    <div className="animal-symbol alpaca">A</div>

                    <div className="animal-description">
                      <strong>Alpacas</strong>
                      <span>Animales activos</span>
                    </div>

                    <strong className="animal-number">
                      {cargandoDashboard ? '...' : dashboard.alpacas}
                    </strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill alpaca-fill"
                      style={{ width: `${porcentajeAlpacas}%` }}
                    />
                  </div>

                </div>

                <div className="panel">

                  <div className="panel-heading">
                    <div>
                      <h2>Actividad del sistema</h2>
                      <p>Accesos directos a los módulos</p>
                    </div>

                    <TrendingUp size={22} />
                  </div>

                  <button
                    className="activity-item w-100 text-start border-0 bg-transparent"
                    onClick={() => setActivePage('Ganado')}
                  >
                    <div className="activity-icon">
                      <PawPrint size={18} />
                    </div>

                    <div>
                      <strong>Gestión de ganado</strong>
                      <span>Registro y control de animales</span>
                    </div>
                  </button>

                  <button
                    className="activity-item w-100 text-start border-0 bg-transparent"
                    onClick={() => setActivePage('Esquila')}
                  >
                    <div className="activity-icon">
                      <Scissors size={18} />
                    </div>

                    <div>
                      <strong>Control de esquila</strong>
                      <span>Registro de producción de fibra</span>
                    </div>
                  </button>

                  <button
                    className="activity-item w-100 text-start border-0 bg-transparent"
                    onClick={() => setActivePage('Ventas')}
                  >
                    <div className="activity-icon">
                      <ShoppingCart size={18} />
                    </div>

                    <div>
                      <strong>Control de ventas</strong>
                      <span>Comercialización de fibra</span>
                    </div>
                  </button>

                </div>

              </div>
            </>

          ) : activePage === 'Ganado' ? (

            <Ganado />

          ) : activePage === 'Esquila' ? (

            <Esquila />

          ) : activePage === 'Inventario de fibra' ? (

            <Fibra />

          ) : activePage === 'Ventas' ? (

            <Ventas />

          ) : activePage === 'Socios' ? (

            <Socios />

          ) : null}

          <footer className="footer">
            SISTAG © 2026 · Sistema de Administración Ganadera
          </footer>

        </section>

      </main>
    </div>
  );
}

export default App;
