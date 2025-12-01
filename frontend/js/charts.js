let bpmChartInstance = null;
let statusChartInstance = null;

async function loadCharts() {
    if (!currentUser) return;

    try {
        const res = await fetch(`${API_URL}/stats/${currentUser.id}`);
        const data = await res.json();

        updateStatsSummary(data.stats);
        renderBpmChart(data.recent);
        renderStatusChart(data.history_weekly);

    } catch (error) {
        console.error("Error loading charts", error);
    }
}

function updateStatsSummary(stats) {
    document.getElementById('hist-max').textContent = stats.max;
    document.getElementById('hist-min').textContent = stats.min;
    document.getElementById('hist-avg').textContent = stats.avg;
}

function renderBpmChart(recentData) {
    const ctx = document.getElementById('bpmChart').getContext('2d');

    const labels = recentData.map(d => new Date(d.date).toLocaleTimeString());
    const values = recentData.map(d => d.bpm);

    if (bpmChartInstance) {
        bpmChartInstance.destroy();
    }

    bpmChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'BPM (Últimos 20)',
                data: values,
                borderColor: '#00A99D',
                backgroundColor: 'rgba(0, 169, 157, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: false }
            }
        }
    });
}

function renderStatusChart(weeklyData) {
    const ctx = document.getElementById('statusChart').getContext('2d');

    const normalCount = weeklyData.filter(d => d.status === 'Normal').length;
    const alertCount = weeklyData.filter(d => d.status === 'Alerta').length;

    if (statusChartInstance) {
        statusChartInstance.destroy();
    }

    statusChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Normal', 'Alerta'],
            datasets: [{
                data: [normalCount, alertCount],
                backgroundColor: ['#2ecc71', '#e74c3c']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Estado General (Semanal)'
                }
            }
        }
    });
}
