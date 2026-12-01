import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthProvider } from './AuthContext';
import { useAuth } from './useAuth';

function Consumidor() {
  const { autenticado, iniciarSesion, cerrarSesion } = useAuth();

  return (
    <div>
      <p>{autenticado ? 'Sesión iniciada' : 'Sesión no iniciada'}</p>
      <button onClick={() => iniciarSesion('token-de-prueba')}>Entrar</button>
      <button onClick={() => iniciarSesion('')}>Entrar sin token</button>
      <button onClick={cerrarSesion}>Salir</button>
    </div>
  );
}

describe('Pruebas unitarias del contexto de autenticación', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('1. Empieza sin sesión cuando no hay token', () => {
    render(
      <AuthProvider>
        <Consumidor />
      </AuthProvider>
    );

    expect(screen.getByText('Sesión no iniciada')).toBeInTheDocument();
  });

  test('2. iniciarSesion guarda el token y marca la sesión', () => {
    render(
      <AuthProvider>
        <Consumidor />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Entrar'));

    expect(screen.getByText('Sesión iniciada')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBe('token-de-prueba');
  });

  test('iniciarSesion ignora un token vacío', () => {
    render(
      <AuthProvider>
        <Consumidor />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Entrar sin token'));

    expect(screen.getByText('Sesión no iniciada')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('sincroniza los cambios de token recibidos desde otra pestaña', () => {
    render(
      <AuthProvider>
        <Consumidor />
      </AuthProvider>
    );

    fireEvent(
      window,
      new StorageEvent('storage', {
        key: 'token',
        newValue: 'token-remoto',
      })
    );
    expect(screen.getByText('Sesión iniciada')).toBeInTheDocument();

    fireEvent(
      window,
      new StorageEvent('storage', {
        key: 'otra-clave',
        newValue: null,
      })
    );
    expect(screen.getByText('Sesión iniciada')).toBeInTheDocument();

    fireEvent(
      window,
      new StorageEvent('storage', {
        key: 'token',
        newValue: null,
      })
    );
    expect(screen.getByText('Sesión no iniciada')).toBeInTheDocument();
  });

  test('3. cerrarSesion elimina el token', () => {
    localStorage.setItem('token', 'token-de-prueba');

    render(
      <AuthProvider>
        <Consumidor />
      </AuthProvider>
    );

    fireEvent.click(screen.getByText('Salir'));

    expect(screen.getByText('Sesión no iniciada')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('4. useAuth falla si se usa fuera de AuthProvider', () => {
    const silenciar = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<Consumidor />)).toThrow(
      'useAuth debe utilizarse dentro de AuthProvider'
    );

    silenciar.mockRestore();
  });
});
