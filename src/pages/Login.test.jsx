import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

import axiosClient from '../api/axiosClient';
import Login from './Login';

// Se simula axiosClient para no depender del backend
jest.mock('../api/axiosClient', () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

describe('Pruebas unitarias de la pantalla Login', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('1. Muestra el título y el formulario', () => {
    render(<Login />);

    expect(screen.getByText('Bienvenido')).toBeInTheDocument();
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument();
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Ingresar al sistema/i })
    ).toBeInTheDocument();
  });

  test('2. Permite mostrar y ocultar la contraseña', () => {
    render(<Login />);

    const campo = screen.getByLabelText('Contraseña');
    expect(campo).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: /Mostrar contraseña/i }));
    expect(campo).toHaveAttribute('type', 'text');
  });

  test('3. Muestra el mensaje del servidor cuando el login falla', async () => {
    axiosClient.post.mockRejectedValueOnce({
      response: { data: { mensaje: 'Credenciales incorrectas' } },
    });

    render(<Login />);

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'admin@correo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: 'clave-mala' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Ingresar al sistema/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Credenciales incorrectas'
    );
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('Muestra un mensaje genérico si el error no incluye respuesta del servidor', async () => {
    axiosClient.post.mockRejectedValueOnce(new Error('Error de conexión'));

    render(<Login />);

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'admin@correo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Ingresar al sistema/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No fue posible iniciar sesión.'
    );
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('Muestra un mensaje cuando el servidor no devuelve token', async () => {
    axiosClient.post.mockResolvedValueOnce({ data: {} });

    render(<Login />);

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'admin@correo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Ingresar al sistema/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El servidor no devolvió un token.'
    );
    expect(localStorage.getItem('token')).toBeNull();
  });

  test('4. Guarda el token cuando el login es exitoso', async () => {
    // jsdom no puede navegar de verdad (window.location.assign); se silencia su aviso
    const silenciar = jest.spyOn(console, 'error').mockImplementation(() => {});

    axiosClient.post.mockResolvedValueOnce({ data: { token: 'token-de-prueba' } });

    render(<Login />);

    fireEvent.change(screen.getByLabelText('Correo electrónico'), {
      target: { value: 'admin@correo.com' },
    });
    fireEvent.change(screen.getByLabelText('Contraseña'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Ingresar al sistema/i }));

    await waitFor(() =>
      expect(localStorage.getItem('token')).toBe('token-de-prueba')
    );
    expect(axiosClient.post).toHaveBeenCalledWith('/auth/login', {
      correo: 'admin@correo.com',
      password: '123456',
    });

    silenciar.mockRestore();
  });
});
