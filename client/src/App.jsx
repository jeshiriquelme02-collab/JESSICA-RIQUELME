import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { RequireAuth } from './auth.jsx';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import EmptyState from './components/EmptyState.jsx';
import Home from './pages/Home.jsx';
import ItemDetail from './pages/ItemDetail.jsx';
import ScrollManager from './components/ScrollManager.jsx';

// La portada y el artículo se cargan de entrada; el resto, recién cuando se abre
const Sell = lazy(() => import('./pages/Sell.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const Favorites = lazy(() => import('./pages/Favorites.jsx'));
const Inbox = lazy(() => import('./pages/Inbox.jsx'));
const Conversation = lazy(() => import('./pages/Conversation.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const Terms = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Privacy })));

export default function App() {
  return (
    <>
      <ScrollManager />
      <Header />
      <main className="container">
        <Suspense fallback={<div className="loading">Cargando…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/articulo/:id" element={<ItemDetail />} />
          <Route path="/u/:id" element={<Profile />} />
          <Route path="/entrar" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/articulo/:id/editar" element={<RequireAuth><Sell /></RequireAuth>} />
          <Route path="/vender" element={<RequireAuth><Sell /></RequireAuth>} />
          <Route path="/favoritos" element={<RequireAuth><Favorites /></RequireAuth>} />
          <Route path="/mensajes" element={<RequireAuth><Inbox /></RequireAuth>} />
          <Route path="/mensajes/:id" element={<RequireAuth><Conversation /></RequireAuth>} />
          <Route path="/cuenta" element={<RequireAuth><Account /></RequireAuth>} />
          <Route path="/terminos" element={<Terms />} />
          <Route path="/privacidad" element={<Privacy />} />
          <Route
            path="*"
            element={
              <EmptyState icon={SearchX} title="Página no encontrada" text="El enlace puede estar roto o la página ya no existe.">
                <Link to="/" className="btn btn-primary">Volver al inicio</Link>
              </EmptyState>
            }
          />
        </Routes>
        </Suspense>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div>
              <strong>PasalO</strong>
              <p>Lo que ya no usás, pasalo. Sin comisión, entre paraguayos.</p>
            </div>
          </div>
          <p className="footer-note">
            <Link to="/terminos">Términos</Link> · <Link to="/privacidad">Privacidad</Link> · Hecho en Paraguay 🇵🇾
          </p>
        </div>
      </footer>
      <BottomNav />
    </>
  );
}
