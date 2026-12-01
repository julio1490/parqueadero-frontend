import { describe, test, expect, beforeEach, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import App from './App';

// Se simula axiosClient: estas pruebas solo revisan las rutas, no el backend
jest.mock('./api/axiosClient', () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

describe('Pruebas unitarias de rutas protegidas (RutaPrivada)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('1. Sin token, /dashboard redirige al login', () => {
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    expect(screen.getByText('Bienvenido')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });

  test('2. Con token, /dashboard muestra el panel', () => {
    localStorage.setItem('token', 'token-de-prueba');
    window.history.pushState({}, '', '/dashboard');
    render(<App />);

    expect(
      screen.getByText('Panel de administración del parqueadero')
    ).toBeInTheDocument();
  });

  test('3. Una ruta que no existe redirige al login', () => {
    window.history.pushState({}, '', '/ruta-inventada');
    render(<App />);

    expect(window.location.pathname).toBe('/login');
  });
});
