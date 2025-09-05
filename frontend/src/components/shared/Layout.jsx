import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { Toaster } from 'sonner';
import useAuth from '../../hooks/useAuth';

const Layout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} onLogout={logout} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Toaster
        position="top-right"
        richColors
        duration={5000} //auto-close after 5s
        closeButton //show close button on each toast
        expand // makes toasts take full width (good for mobile)
        toastOptions={{
          style: {
            fontSize: '0.9rem',
            padding: '12px 16px',
          },
          className: 'rounded-lg shadow-md',
        }}
      />
      <Footer />
    </div>
  );
};

export default Layout;