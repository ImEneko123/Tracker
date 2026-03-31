// Objectius diaris
const GOALS = { cal: 2200, p: 150, c: 200, f: 70 };

// Carregar dades de localStorage o iniciar matriu buida
let entries = JSON.parse(localStorage.getItem('microtrack_data')) || [];
let chartInstance = null;

// Inicialitzar l'App
document.addEventListener('DOMContentLoaded', () => {
    initChart();
    updateUI();
});

// Funció principal per afegir un aliment
function addEntry(event) {
    event.preventDefault(); // Evita que la pàgina es recarregui

    const entry = {
        id: Date.now(), // ID únic per poder eliminar-lo després
        name: document.getElementById('food-name').value,
        cal: parseFloat(document.getElementById('food-cal').value) || 0,
        p: parseFloat(document.getElementById('food-p').value) || 0,
        c: parseFloat(document.getElementById('food-c').value) || 0,
        f: parseFloat(document.getElementById('food-f').value) || 0
    };

    entries.push(entry);
    saveData();
    updateUI();
    document.getElementById('food-form').reset();
    
    // Tornar a posar els valors a 0 per defecte
    document.getElementById('food-p').value = 0;
    document.getElementById('food-c').value = 0;
    document.getElementById('food-f').value = 0;
}

// Funció per eliminar un aliment concret
function deleteEntry(id) {
    entries = entries.filter(entry => entry.id !== id);
    saveData();
    updateUI();
}

// Funció per buidar tot el dia
function clearAllData() {
    if(confirm("Segur que vols esborrar tots els registres d'avui?")) {
        entries = [];
        saveData();
        updateUI();
    }
}

// Guardar al navegador
function saveData() {
    localStorage.setItem('microtrack_data', JSON.stringify(entries));
}

// Actualitzar tota la interfície (Gràfics, Barres i Llista)
function updateUI() {
    const list = document.getElementById('food-list');
    list.innerHTML = "";
    
    let totals = { cal: 0, p: 0, c: 0, f: 0 };

    // Construir la llista i sumar totals
    entries.forEach(item => {
        totals.cal += item.cal; totals.p += item.p; totals.c += item.c; totals.f += item.f;

        const li = document.createElement('li');
        li.innerHTML = `
            <div class="li-info">
                <strong>${item.name}</strong>
                <span class="li-macros">${item.cal} kcal | P: ${item.p}g | C: ${item.c}g | G: ${item.f}g</span>
            </div>
            <button class="delete-btn" onclick="deleteEntry(${item.id})">✕</button>
        `;
        list.appendChild(li);
    });

    // Actualitzar textos i barres de progrés dels macros
    document.getElementById('p-text').innerText = Math.round(totals.p);
    document.getElementById('p-bar').value = totals.p;
    
    document.getElementById('c-text').innerText = Math.round(totals.c);
    document.getElementById('c-bar').value = totals.c;
    
    document.getElementById('f-text').innerText = Math.round(totals.f);
    document.getElementById('f-bar').value = totals.f;

    // Actualitzar gràfic de calories
    updateChart(totals.cal);
}

// Configurar i actualitzar el gràfic de Chart.js
function initChart() {
    const ctx = document.getElementById('calChart').getContext('2d');
    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Consumit', 'Restant'],
            datasets: [{
                data: [0, GOALS.cal],
                backgroundColor: ['#6366f1', '#e2e8f0'],
                borderWidth: 0,
                cutout: '80%'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { enabled: false }
            }
        },
        plugins: [{
            // Plugin per dibuixar el text de les calories al centre de l'anell
            id: 'textCenter',
            beforeDraw: function(chart) {
                var width = chart.width, height = chart.height, ctx = chart.ctx;
                ctx.restore();
                var fontSize = (height / 100).toFixed(2);
                ctx.font = "bold " + fontSize + "em sans-serif";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#0f172a";
                var text = chart.data.datasets[0].data[0] + " kcal",
                    textX = Math.round((width - ctx.measureText(text).width) / 2),
                    textY = height / 2;
                ctx.fillText(text, textX, textY);
                ctx.save();
            }
        }]
    });
}

function updateChart(consumedCal) {
    let remaining = GOALS.cal - consumedCal;
    if (remaining < 0) remaining = 0; // Per si ens passem
    
    chartInstance.data.datasets[0].data = [Math.round(consumedCal), Math.round(remaining)];
    
    // Canviar color a vermell si ens passem
    if (consumedCal > GOALS.cal) {
        chartInstance.data.datasets[0].backgroundColor[0] = '#ef4444';
    } else {
        chartInstance.data.datasets[0].backgroundColor[0] = '#6366f1';
    }
    
    chartInstance.update();
}