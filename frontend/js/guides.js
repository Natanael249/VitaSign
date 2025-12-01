const guidesData = [
    {
        title: "Taquicardia (>100 BPM)",
        icon: "fa-heart-pulse",
        color: "#e74c3c",
        content: "El corazón late demasiado rápido. <br><strong>Qué hacer:</strong><br>1. Siéntate y respira profundo.<br>2. Tose fuerte (estimula el nervio vago).<br>3. Aplica compresas frías en la cara."
    },
    {
        title: "Bradicardia (<60 BPM)",
        icon: "fa-heart-crack",
        color: "#3498db",
        content: "El corazón late muy lento. <br><strong>Qué hacer:</strong><br>1. Recuéstate y eleva las piernas.<br>2. Mantente abrigado.<br>3. Si hay desmayo, llama a emergencias."
    },
    {
        title: "Presión Arterial",
        icon: "fa-droplet",
        color: "#9b59b6",
        content: "Monitorea tu presión regularmente. <br><strong>Normal:</strong> 120/80 mmHg.<br>Evita el exceso de sal y el estrés."
    }
];

const guidesContainer = document.getElementById('guides-container');

if (guidesContainer) {
    guidesContainer.innerHTML = ''; // Clear existing
    guidesData.forEach(guide => {
        const card = document.createElement('div');
        card.className = 'card guide-card';
        card.style.borderTop = `5px solid ${guide.color}`;
        card.innerHTML = `
            <div class="guide-icon" style="color: ${guide.color}">
                <i class="fa-solid ${guide.icon} fa-3x"></i>
            </div>
            <h3>${guide.title}</h3>
            <p>${guide.content}</p>
            <button class="btn-secondary" style="margin-top:10px; width:100%" onclick="window.location.href='tel:911'">
                <i class="fa-solid fa-phone"></i> Emergencia
            </button>
        `;
        guidesContainer.appendChild(card);
    });
}
