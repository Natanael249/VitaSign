// Global State
let currentUser = null;
const API_URL = 'https://vitasign-backend.onrender.com/api';

// Navigation Logic
function navigateTo(targetId) {
    // Hide all sections
    document.querySelectorAll('section').forEach(sec => {
        sec.classList.remove('active-section');
    });

    // Show target section
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
        targetSection.classList.add('active-section');
    }

    // Update Navbar Active State
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-target') === targetId) {
            link.classList.add('active');
        }
    });

    // Load charts if navigating to history
    if (targetId === 'history' && typeof loadCharts === 'function') {
        loadCharts();
    }
}

// Event Listeners for Navigation
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-target');
        navigateTo(target);
    });
});

// Online/Offline Detection
window.addEventListener('online', () => {
    Toastify({
        text: "Estás en línea",
        backgroundColor: "#2ecc71",
        duration: 3000
    }).showToast();
});

window.addEventListener('offline', () => {
    Toastify({
        text: "Sin conexión a internet",
        backgroundColor: "#e74c3c",
        duration: 3000
    }).showToast();
});

function updateUIForLogin() {
    document.getElementById('nav-login').style.display = 'none';
    document.getElementById('nav-dashboard').style.display = 'inline-block';
    document.getElementById('nav-history').style.display = 'inline-block';
    document.getElementById('nav-profile').style.display = 'inline-block';

    if (currentUser) {
        if (document.getElementById('profile-email-input')) document.getElementById('profile-email-input').value = currentUser.email;
        if (document.getElementById('profile-username')) document.getElementById('profile-username').value = currentUser.username;
        if (document.getElementById('profile-emergency-contact')) document.getElementById('profile-emergency-contact').value = currentUser.emergencyContact || '';
        if (document.getElementById('profile-emergency-phone')) document.getElementById('profile-emergency-phone').value = currentUser.emergencyPhone || '';
    }
}

// --- SESSION MANAGEMENT & ZOMBIE KILLER ---

function logout() {
    // 1. STOP MONITORING (Critical)
    if (typeof stopMonitoring === 'function') {
        stopMonitoring();
    }

    // 2. Clear State
    currentUser = null;
    localStorage.removeItem('user'); // If we were using it

    // 3. Update UI
    document.getElementById('nav-login').style.display = 'inline-block';
    document.getElementById('nav-dashboard').style.display = 'none';
    document.getElementById('nav-history').style.display = 'none';
    document.getElementById('nav-profile').style.display = 'none';

    // 4. Redirect
    navigateTo('landing');
    Toastify({ text: "Sesión cerrada", backgroundColor: "#3498db" }).showToast();
}

// --- PWA INSTALLATION LOGIC ---
let deferredPrompt;
const installBtn = document.getElementById('install-btn');

window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later.
    deferredPrompt = e;
    // Update UI notify the user they can install the PWA
    installBtn.style.display = 'inline-block';
    console.log('PWA Install Prompt Captured');
});

installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
        // Show the install prompt
        deferredPrompt.prompt();
        // Wait for the user to respond to the prompt
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`User response to the install prompt: ${outcome}`);
        // We've used the prompt, and can't use it again, throw it away
        deferredPrompt = null;
        installBtn.style.display = 'none';
    }
});

window.addEventListener('appinstalled', () => {
    // Hide the app-provided install promotion
    installBtn.style.display = 'none';
    // Clear the deferredPrompt so it can be garbage collected
    deferredPrompt = null;
    console.log('PWA was installed');
});

