// ── Protección de rutas y estado de login ──────────────────────────────────
const currentPage = window.location.pathname.split("/").pop();
const isDashboardPage = currentPage === "dashboard.html";
const isReportsPage = currentPage === "reportes.html";
const isIndexPage = currentPage === "index.html" || currentPage === "";

function isLoggedIn() {
    return localStorage.getItem("scada_login") === "true";
}

function requireLogin() {
    if (!isLoggedIn() && !isIndexPage) {
        window.location.href = "index.html";
        return;
    }
    if (isLoggedIn() && isIndexPage) {
        window.location.href = "dashboard.html";
    }
}

function logout() {
    localStorage.removeItem("scada_login");
    window.location.href = "index.html";
}

requireLogin();

// ── Estado de lámparas ───────────────────────────────────────────────────────
let lamps = { L1: false, L2: false, L3: false, L4: false };

// ── Actualiza cuadros en la cancha ───────────────────────────────────────────
function updateUI() {
    for (let id in lamps) {
        const lamp = document.getElementById(id);
        if (!lamp) continue;
        lamps[id] ? lamp.classList.add("on") : lamp.classList.remove("on");
    }
}

// ── Actualiza textos ENCENDIDA / APAGADA ─────────────────────────────────────
function updateTexts() {
    ["L1","L2","L3","L4"].forEach(function(key, i) {
        const txt = document.getElementById("txt" + (i + 1));
        if (txt) txt.innerHTML = lamps[key] ? "ENCENDIDA" : "APAGADA";
    });
}

// ── Actualiza íconos 💡 (active-light / off-light) ───────────────────────────
function updateBulbs() {
    ["L1","L2","L3","L4"].forEach(function(key, i) {
        const bulb = document.getElementById("bulb" + (i + 1));
        if (!bulb) return;
        if (lamps[key]) {
            bulb.classList.add("active-light");
            bulb.classList.remove("off-light");
        } else {
            bulb.classList.add("off-light");
            bulb.classList.remove("active-light");
        }
    });
}

// ── Botones de control ───────────────────────────────────────────────────────
async function allOn()     { await plcPulse(2); }
async function allOff()    { await plcPulse(3); }
async function zonaOeste() { await plcPulse(4); }
async function zonaEste()  { await plcPulse(5); }

// ── Conectar / mostrar estado PLC ────────────────────────────────────────────
async function togglePLC() {
    try {
        const data = await plcConnect();

        const plcStatus = document.getElementById("plcStatus");
        const plcText   = document.getElementById("plcText");
        const infoPLC   = document.getElementById("infoPLC");
        const plcButton = document.getElementById("plcButton");

        if (data.connected) {
            if (plcStatus) { plcStatus.innerHTML = "🟢 PLC CONECTADO"; }
            if (plcText)   { plcText.innerHTML = "CONECTADO"; plcText.className = "online"; }
            if (infoPLC)   { infoPLC.innerHTML = "Conectado"; }
            if (plcButton) { plcButton.innerHTML = "✅ PLC Conectado"; }
        } else {
            if (plcStatus) { plcStatus.innerHTML = "🔴 PLC DESCONECTADO"; }
            if (plcText)   { plcText.innerHTML = "DESCONECTADO"; plcText.className = "offline"; }
            if (infoPLC)   { infoPLC.innerHTML = "Desconectado"; }
            if (plcButton) { plcButton.innerHTML = "Conectar PLC"; }
        }
    } catch (e) {
        console.warn("togglePLC:", e);
    }
}

// ── Polling: leer estado real del PLC cada 500 ms ────────────────────────────
async function refreshPLC() {
    try {
        const data = await plcStatus();
        if (!data.connected) return;

        // q1 → L1 (Noroeste) y L2 (Noreste) — zona norte
        // q2 → L3 (Suroeste) y L4 (Sureste) — zona sur
        lamps.L1 = data.q1;
        lamps.L2 = data.q1;
        lamps.L3 = data.q2;
        lamps.L4 = data.q2;

        updateUI();
        updateTexts();
        updateBulbs();
    } catch (e) {
        // Silencioso: PLC puede estar apagado temporalmente
    }
}

// ── Reportes ─────────────────────────────────────────────────────────────────
// ================================
// CARGAR REPORTES AL ABRIR PAGINA
// ================================

document.addEventListener("DOMContentLoaded", function() {
    if (isDashboardPage) {
        togglePLC();
        refreshPLC();
        setInterval(refreshPLC, 500);
    }
    if (isReportsPage) {
        loadReports();
    }
});

function saveReport() {

    const title = document.getElementById("reportTitle").value.trim();
    const comment = document.getElementById("reportComment").value.trim();

    if (!title || !comment) {

        alert("Complete todos los campos.");
        return;
    }

    const reports = JSON.parse(localStorage.getItem("reports")) || [];

    const report = {

        id: Date.now(),

        title: title,

        comment: comment,

        date: new Date().toLocaleString()

    };

    reports.unshift(report);

    localStorage.setItem(
        "reports",
        JSON.stringify(reports)
    );

    document.getElementById("reportTitle").value = "";
    document.getElementById("reportComment").value = "";

    loadReports();

    alert("Reporte guardado correctamente");

}

// ================================
// MOSTRAR REPORTES
// ================================

function loadReports() {

    const reportsList = document.getElementById("reportsList");
    if (!reportsList) return;

    const reports =
        JSON.parse(localStorage.getItem("reports")) || [];

    if (reports.length === 0) {

        reportsList.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-file-circle-plus"></i>
                <h3>No existen reportes registrados</h3>
                <p>Los reportes guardados aparecerán en esta sección.</p>
            </div>
        `;

        return;
    }

    reportsList.innerHTML = reports.map(report => `

        <div class="report-item">

            <div class="report-top">

                <h3>${report.title}</h3>

                <span>${report.date}</span>

            </div>

            <p>${report.comment}</p>

            <button
                class="delete-btn"
                onclick="deleteReport(${report.id})">

                <i class="fa-solid fa-trash"></i>

                Eliminar

            </button>

        </div>

    `).join("");

}

// ================================
// ELIMINAR REPORTE
// ================================

function deleteReport(id) {

    if (!confirm("¿Desea eliminar este reporte?")) return;

    let reports =
        JSON.parse(localStorage.getItem("reports")) || [];

    reports = reports.filter(
        report => report.id !== id
    );

    localStorage.setItem(
        "reports",
        JSON.stringify(reports)
    );

    loadReports();

}