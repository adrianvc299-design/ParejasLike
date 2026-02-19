import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSupabase } from '../lib/supabase';
import './Auth.css';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { updatePassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setLoading(true);
    const result = await updatePassword(password);
    setLoading(false);
    if (result.ok) {
      navigate('/login', { replace: true, state: { message: 'Contraseña actualizada. Ya puedes iniciar sesión.' } });
    } else {
      setError(result.error || 'No se pudo actualizar la contraseña. El enlace puede haber caducado.');
    }
  };

  if (!useSupabase) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-logo">❤️ Parejas</h1>
          <h2>Nueva contraseña</h2>
          <p className="auth-error">Esta función requiere Supabase. Configura .env y reinicia.</p>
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
        <h2>Nueva contraseña</h2>
        <p className="auth-recovery-desc">Elige una contraseña nueva para tu cuenta.</p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="Nueva contraseña (mín. 6 caracteres)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
          />
          <input
            type="password"
            placeholder="Repetir contraseña"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
          />
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Guardando…' : 'Guardar contraseña'}
          </button>
        </form>
        <p className="auth-footer">
          <Link to="/login">Volver a iniciar sesión</Link>
        </p>
      </div>
    </div>
  );
}
