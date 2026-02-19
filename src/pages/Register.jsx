import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSupabase } from '../lib/supabase';
import './Auth.css';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 3) {
      setError('La contraseña debe tener al menos 3 caracteres.');
      return;
    }
    const result = await register(name, email, password);
    const ok = result && (result === true || result.success === true);
    if (ok) {
      if (result?.needEmailConfirm) {
        setError('');
        setEmail('');
        setPassword('');
        alert('Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión. (Si no ves el correo, desactiva "Confirmar email" en Supabase > Authentication > Providers para pruebas.)');
        navigate('/login');
      } else {
        navigate('/');
      }
    } else {
      setError('Ya existe una cuenta con ese correo o no se pudo crear.');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">❤️ Parejas</h1>
        <h2>Crear cuenta</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Nombre completo"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="auth-error">{error}</p>}
          <button type="submit">Registrarse</button>
        </form>
        <p className="auth-footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
        {useSupabase ? (
          <p className="auth-mode auth-mode-real">Cuenta en la nube (Supabase). Podrás iniciar sesión desde cualquier dispositivo.</p>
        ) : (
          <p className="auth-demo">Modo local. Para sincronizar entre dispositivos, configura .env (ver docs/SUPABASE_CONFIGURACION.md).</p>
        )}
      </div>
    </div>
  );
}
