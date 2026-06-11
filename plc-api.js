const PLC_API = "http://localhost:5000";

async function plcConnect() {
    try {
        const r = await fetch(`${PLC_API}/connect`);
        return await r.json();
    } catch (e) {
        console.error("Error conectando al servidor:", e);
        return { connected: false };
    }
}

async function plcPulse(bit) {
    try {
        const r = await fetch(`${PLC_API}/pulse/${bit}`);
        const data = await r.json();
        console.log(`Pulso ${bit} enviado:`, data);
        return data;
    } catch (e) {
        console.error("Error en pulse:", e);
        return { ok: false };
    }
}

async function plcStatus() {
    try {
        const r = await fetch(`${PLC_API}/status`);
        return await r.json();
    } catch (e) {
        console.error("Error en status:", e);
        return { connected: false };
    }
}