import { describe, test, expect } from '@jest/globals';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './Dashboard';

function renderizarDashboard() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Pruebas unitarias del Dashboard', () => {
  test('1. Muestra el título y las funcionalidades', () => {
    renderizarDashboard();

    expect(
      screen.getByText('Panel de administración del parqueadero')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Registro de entrada de vehículos')
    ).toBeInTheDocument();
    expect(screen.getByText('Control de ocupación')).toBeInTheDocument();
  });

  test('2. Cerrar sesión borra el token y vuelve al login', () => {
    localStorage.setItem('token', 'token-de-prueba');
    renderizarDashboard();

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

    expect(localStorage.getItem('token')).toBeNull();
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
  });
});
