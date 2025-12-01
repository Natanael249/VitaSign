// Dashboard Logic (Web Serial API)
const connectBtn = document.getElementById('connect-serial');
const bpmValue = document.getElementById('bpm-value');
const bpmCircle = document.getElementById('bpm-circle');
const connectionStatus = document.getElementById('connection-status');
const alarmSound = document.getElementById('alarm-sound');
const statStatus = document.getElementById('stat-status');
const statLast = document.getElementById('stat-last');

let port;
let reader;
let isAlerting = false;
let keepReading = false;

connectBtn.addEventListener('click', async () => {
    if ('serial' in navigator) {
        try {
            port = await navigator.serial.requestPort();
            await port.open({ baudRate: 9600 });

            connectionStatus.textContent = "Conectado (Serial)";
            connectionStatus.style.color = "#2ecc71";
            connectBtn.disabled = true;
            keepReading = true;

            readSerialLoop();
        } catch (err) {
            console.error('Error abriendo puerto serial:', err);
            connectionStatus.textContent = "Error de conexión";
            connectionStatus.style.color = "#e74c3c";
        }
    } else {
        alert('Web Serial API no soportada en este navegador. Usa Chrome o Edge.');
    }
});

async function readSerialLoop() {
    const textDecoder = new TextDecoderStream();
    const readableStreamClosed = port.readable.pipeTo(textDecoder.writable);
    reader = textDecoder.readable.getReader();

    let buffer = "";

    try {
        while (keepReading) {
            const { value, done } = await reader.read();
            if (done) {
                // Allow the serial port to be closed later.
                break;
            }
            if (value) {
                buffer += value;
                // Process lines
                let lines = buffer.split('\n');
                buffer = lines.pop(); // Keep incomplete line in buffer

                for (const line of lines) {
                    const trimmed = line.trim();
                    if (trimmed) {
                        // Assuming Arduino sends just the number, e.g., "75"
                        // Or "BPM:75". Let's clean it.
                        const bpm = parseInt(trimmed.replace(/[^0-9]/g, ''));
                        if (!isNaN(bpm)) {
                            updateBPM(bpm);
                        }
                    }
                }
            }
        }
    } catch (error) {
        console.error('Error leyendo serial:', error);
    } finally {
        reader.releaseLock();
    }
}

function updateBPM(bpm) {
    if (!currentUser) return;

    bpmValue.textContent = bpm;
    statLast.textContent = bpm;

    // Save to Backend
    saveMeasurement(bpm);

    // Visual Feedback
    if (bpm > 100) {
        bpmCircle.style.animationDuration = '0.4s';
        bpmCircle.style.borderColor = "#e74c3c";
    } else if (bpm < 60) {
        bpmCircle.style.animationDuration = '1.2s';
        bpmCircle.style.borderColor = "#3498db";
    } else {
        bpmCircle.style.animationDuration = '0.8s';
        bpmCircle.style.borderColor = "#00A99D";
    }

    // ALERT LOGIC
    if (bpm > 120 || bpm < 50) {
        statStatus.textContent = "ALERTA";
        statStatus.style.color = "#e74c3c";
        triggerAlert(bpm);
    } else {
        statStatus.textContent = "Normal";
        statStatus.style.color = "#2ecc71";
        stopAlert();
    }
}

function triggerAlert(bpm) {
    if (isAlerting) return;
    isAlerting = true;

    bpmCircle.classList.add('alert');

    // 1. Vibration
    if (navigator.vibrate) {
        navigator.vibrate([500, 200, 500]);
    }

    // 2. Sound
    alarmSound.play().catch(e => console.log("Audio play failed"));

    // 3. Visual Modal
    const phone = currentUser.emergencyPhone || '911';
    const contactName = currentUser.emergencyContact || 'Emergencias';

    Swal.fire({
        title: '¡ALERTA CRÍTICA!',
        text: `Ritmo cardíaco anormal: ${bpm} BPM`,
        icon: 'warning',
        background: '#fff',
        confirmButtonText: `<i class="fa-solid fa-phone"></i> LLAMAR A ${contactName}`,
        confirmButtonColor: '#d33',
        showCancelButton: true,
        cancelButtonText: 'Falsa Alarma',
        allowOutsideClick: false
    }).then((result) => {
        if (result.isConfirmed) {
            window.location.href = `tel:${phone}`;
        }
        stopAlert();
    });
}

function stopAlert() {
    isAlerting = false;
    bpmCircle.classList.remove('alert');
    alarmSound.pause();
    alarmSound.currentTime = 0;
    if (navigator.vibrate) navigator.vibrate(0);
}

async function saveMeasurement(bpm) {
    try {
        await fetch(`${API_URL}/measurements`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id, bpm })
        });
    } catch (error) {
        console.error("Error saving measurement", error);
    }
}

// --- ZOMBIE KILLER ---
window.stopMonitoring = async function () {
    console.log("Stopping monitoring...");
    keepReading = false;

    if (reader) {
        await reader.cancel();
    }
    if (port) {
        await port.close();
    }

    stopAlert();
    connectionStatus.textContent = "Desconectado";
    connectionStatus.style.color = "#777";
    connectBtn.disabled = false;
    bpmValue.textContent = "--";
    bpmCircle.style.animationDuration = '0s';
    bpmCircle.style.borderColor = "#00A99D";
};
