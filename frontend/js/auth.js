// Auth Logic separated from app.js

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

// Global variable to store email during recovery flow
let currentRecoveryEmail = "";

// Login
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok) {
                currentUser = data.user;
                updateUIForLogin();
                navigateTo('dashboard');
                Toastify({ text: "Bienvenido!", backgroundColor: "#2ecc71" }).showToast();
            } else {
                Toastify({ text: data.error, backgroundColor: "#e74c3c" }).showToast();
            }
        } catch (error) {
            console.error(error);
            Toastify({ text: "Error de conexión", backgroundColor: "#e74c3c" }).showToast();
        }
    });
}

// Register
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const age = document.getElementById('register-age').value;
        const weight = document.getElementById('register-weight').value;
        const height = document.getElementById('register-height').value;
        const emergencyContact = document.getElementById('register-contact').value;
        const emergencyPhone = document.getElementById('register-phone').value;

        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username, email, password,
                    age, weight, height,
                    emergencyContact, emergencyPhone
                })
            });
            const data = await res.json();

            if (res.ok) {
                Toastify({ text: "Registro exitoso. Inicia sesión.", backgroundColor: "#2ecc71" }).showToast();
                navigateTo('login');
            } else {
                Toastify({ text: data.error, backgroundColor: "#e74c3c" }).showToast();
            }
        } catch (error) {
            console.error(error);
            Toastify({ text: "Error de conexión", backgroundColor: "#e74c3c" }).showToast();
        }
    });
}

// Password Recovery Flow (Code Based) - FIXED
async function startRecoveryFlow() {
    // Step 1: Ask for Email
    const { value: emailInput } = await Swal.fire({
        title: 'Recuperar Contraseña',
        input: 'email',
        inputLabel: 'Ingresa tu correo electrónico',
        inputPlaceholder: 'correo@ejemplo.com',
        showCancelButton: true,
        confirmButtonText: 'Enviar Código',
        showLoaderOnConfirm: true,
        preConfirm: (email) => {
            // Save email to global variable BEFORE fetch
            currentRecoveryEmail = email;

            return fetch(`${API_URL}/auth/recover`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(response.statusText)
                    }
                    return response.json()
                })
                .catch(error => {
                    Swal.showValidationMessage(
                        `Falló la solicitud: ${error}`
                    )
                })
        }
    });

    // If step 1 was successful (emailInput will be the response object, but we rely on currentRecoveryEmail)
    if (currentRecoveryEmail) {
        // Step 2: Ask for Code and New Password
        const { value: formValues } = await Swal.fire({
            title: 'Restablecer Contraseña',
            html:
                '<input id="swal-input1" class="swal2-input" placeholder="Código de 6 dígitos">' +
                '<input id="swal-input2" class="swal2-input" type="password" placeholder="Nueva Contraseña">',
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Cambiar Contraseña',
            preConfirm: () => {
                return [
                    document.getElementById('swal-input1').value,
                    document.getElementById('swal-input2').value
                ]
            }
        });

        if (formValues) {
            const [code, newPassword] = formValues;
            if (!code || !newPassword) {
                Swal.fire('Error', 'Debes ingresar el código y la nueva contraseña', 'error');
                return;
            }

            try {
                // Use the global variable currentRecoveryEmail
                const res = await fetch(`${API_URL}/auth/reset-password`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: currentRecoveryEmail, code, newPassword })
                });
                const data = await res.json();

                if (res.ok) {
                    Swal.fire('¡Éxito!', 'Tu contraseña ha sido actualizada.', 'success');
                    navigateTo('login');
                } else {
                    Swal.fire('Error', data.error || 'No se pudo actualizar', 'error');
                }
            } catch (error) {
                console.error(error);
                Swal.fire('Error', 'Error de conexión', 'error');
            }
        }
    }
}
