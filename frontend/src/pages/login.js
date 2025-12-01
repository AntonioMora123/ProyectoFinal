import { API_URL, ROLES, ROUTES, ERROR_MESSAGES } from './utils/constants.js';

// Elementos del DOM
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const showRegisterLink = document.getElementById('showRegister');
const showLoginLink = document.getElementById('showLogin');
const loader = document.getElementById('loader');

// Cambiar entre formularios
showRegisterLink?.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.remove('active');
    registerForm.classList.add('active');
    clearErrors();
});

showLoginLink?.addEventListener('click', (e) => {
    e.preventDefault();
    registerForm.classList.remove('active');
    loginForm.classList.add('active');
    clearErrors();
});

// Login
loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const correo = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!correo || !password) {
        showError('loginError', ERROR_MESSAGES.REQUIRED_FIELDS);
        return;
    }

    showLoader(true);
    clearErrors();

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ correo, password })
        });

        const data = await response.json();

        if (data.success) {
            // Guardar token y datos de usuario
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('usuario', JSON.stringify(data.data.usuario));

            // Redirigir según el rol
            if (data.data.usuario.rol === ROLES.ADMIN) {
                window.location.href = ROUTES.ADMIN_DASHBOARD;
            } else if (data.data.usuario.rol === ROLES.EMPLEADO) {
                window.location.href = ROUTES.EMPLOYEE_DASHBOARD;
            }
        } else {
            showError('loginError', data.message || 'Error al iniciar sesión');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('loginError', ERROR_MESSAGES.CONNECTION);
    } finally {
        showLoader(false);
    }
});

// Registro
registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombre = document.getElementById('registerNombre').value.trim();
    const apellido = document.getElementById('registerApellido').value.trim();
    const correo = document.getElementById('registerEmail').value.trim();
    const telefono = document.getElementById('registerTelefono').value.trim();
    const puesto = document.getElementById('registerPuesto').value.trim();
    const password = document.getElementById('registerPassword').value;
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value;

    // Validaciones
    if (!nombre || !correo || !password || !passwordConfirm) {
        showError('registerError', ERROR_MESSAGES.REQUIRED_FIELDS);
        return;
    }

    if (password.length < 6) {
        showError('registerError', ERROR_MESSAGES.PASSWORD_LENGTH);
        return;
    }

    if (password !== passwordConfirm) {
        showError('registerError', ERROR_MESSAGES.PASSWORD_MISMATCH);
        return;
    }

    showLoader(true);
    clearErrors();

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre,
                apellido,
                correo,
                telefono,
                puesto,
                password
            })
        });

        const data = await response.json();

        if (data.success) {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('usuario', JSON.stringify(data.data.usuario));
            window.location.href = ROUTES.EMPLOYEE_DASHBOARD;
        } else {
            showError('registerError', data.message || 'Error al registrar usuario');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('registerError', ERROR_MESSAGES.CONNECTION);
    } finally {
        showLoader(false);
    }
});

// Funciones auxiliares
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }
}

function clearErrors() {
    document.querySelectorAll('.error-message').forEach(el => {
        el.classList.remove('show');
        el.textContent = '';
    });
}

function showLoader(show) {
    if (loader) {
        loader.classList.toggle('show', show);
    }
}

// Verificar sesión activa
window.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const usuario = JSON.parse(localStorage.getItem('usuario'));

    if (token && usuario) {
        if (usuario.rol === ROLES.ADMIN) {
            window.location.href = ROUTES.ADMIN_DASHBOARD;
        } else if (usuario.rol === ROLES.EMPLEADO) {
            window.location.href = ROUTES.EMPLOYEE_DASHBOARD;
        }
    }
});