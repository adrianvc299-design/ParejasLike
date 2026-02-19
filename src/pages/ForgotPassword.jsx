import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSupabase } from '../lib/supabase';
import './Auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPasswordRequest } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await resetPasswordRequest(email.trim());
    setLoading(false);
    if (result.ok) {
      setSent(true);
    } else {
      setError(result.error || 'No se pudo enviar el correo. Comprueba la configuración de Supabase.');
    }
  };

  if (!useSupabase) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-logo">❤️ Parejas</h1>
          <h2>Recuperar contraseña</h2>
          <p className="auth-recovery-desc">La recuperación por correo solo funciona con la app conectada a Supabase (base de datos en la nube). Configura <code>.env</code> con <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> y reinicia el servidor.</p>
          <p className="auth-footer">
            <Link to="/login">Volver a iniciar sesión</Link>
          </p>
        </div>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-logo">❤️ Parejas</h1>
          <h2>Revisa tu correo</h2>
          <p className="auth-recovery-message">
            Si existe una cuenta con <strong>{email}</strong>, recibirás un enlace para restablecer tu contraseña. Revisa también la carpeta de spam.
          </p>
          <p className="auth-footer">
            <Link to="/login">Volver a iniciar sesión</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">❤️ Parejas</h1>
        <h2>Recuperar contraseña</h2>
        <p className="auth-recovery-desc">Introduce tu correo y te enviaremos un enlace para crear una nueva contraseña.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Enviando…' : 'Enviar enlace'}
          </button>
        </form>
        <p className="auth-footer">
          <Link to="/login">Volver a iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
