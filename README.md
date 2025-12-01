# VitaSign - Guía de Despliegue

Esta guía detalla cómo desplegar la aplicación VitaSign en la nube usando **Render** (Backend) y **Vercel** (Frontend).

## 1. Backend (Node.js + MongoDB) en Render

1.  **Repositorio**: Sube tu código a GitHub (asegúrate de que la carpeta `backend` esté en la raíz o sepa dónde encontrarla).
2.  **Crear Web Service**:
    - Ve a [Render Dashboard](https://dashboard.render.com/).
    - Click en "New +" -> "Web Service".
    - Conecta tu repositorio de GitHub.
3.  **Configuración**:
    - **Name**: `vitasign-backend`
    - **Root Directory**: `.` (o donde esté tu `package.json`).
    - **Build Command**: `npm install`
    - **Start Command**: `node backend/server.js` (Ajusta la ruta si es necesario).
4.  **Variables de Entorno (Environment Variables)**:
    - Agrega las siguientes claves:
        - `MONGO_URI`: Tu cadena de conexión a MongoDB Atlas.
        - `GMAIL_USER`: Tu correo de Gmail.
        - `GMAIL_PASS`: Tu contraseña de aplicación de Gmail.
        - `JWT_SECRET`: Una cadena secreta larga y segura.
        - `PORT`: `3000` (Render lo asigna automáticamente, pero es bueno tenerlo).
5.  **Desplegar**: Click en "Create Web Service".
6.  **Copiar URL**: Una vez desplegado, copia la URL (ej: `https://vitasign-backend.onrender.com`).

## 2. Frontend (PWA Vanilla JS) en Vercel

1.  **Repositorio**: El mismo repositorio de GitHub.
2.  **Crear Proyecto**:
    - Ve a [Vercel Dashboard](https://vercel.com/dashboard).
    - "Add New..." -> "Project".
    - Importa tu repositorio.
3.  **Configuración**:
    - **Framework Preset**: Other (o Vite si lo usaras, pero es Vanilla).
    - **Root Directory**: Click en "Edit" y selecciona la carpeta `frontend`. **IMPORTANTE**.
4.  **Configurar API URL**:
    - Antes de desplegar, debes actualizar la URL del backend en tu código frontend.
    - **Opción A (Hardcode)**: Edita `frontend/js/app.js` (o donde definas `API_URL`) y cambia `http://localhost:3000/api` por `https://vitasign-backend.onrender.com/api`.
    - **Opción B (Mejor)**: Usa un archivo de configuración o inyecta la variable si usaras un bundler. Como es Vanilla JS simple, la Opción A es más rápida para este caso.
5.  **Desplegar**: Click en "Deploy".
6.  **Verificar PWA**:
    - Abre la URL que te da Vercel en tu móvil (Chrome/Safari).
    - Deberías ver el botón "📲 Instalar" en el menú o la barra de navegación.

## 3. Verificación Final

1.  Abre la App en Vercel.
2.  Intenta registrar un usuario (debe conectar al backend en Render).
3.  Intenta conectar el sensor (Web Serial requiere HTTPS, que Vercel provee).
4.  Prueba la instalación PWA.

---
**Nota**: Web Serial API solo funciona en contextos seguros (HTTPS) y en navegadores basados en Chromium (Chrome, Edge, Opera). No funciona en Firefox ni Safari (iOS) por el momento.
