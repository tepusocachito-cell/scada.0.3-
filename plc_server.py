from flask import Flask, jsonify
from flask_cors import CORS
import snap7
from snap7.util import set_bool, get_bool
from snap7.type import Areas
import time

app = Flask(__name__)
CORS(app)  # ← Muy importante

PLC_IP = "192.168.1.10"
PLC_RACK = 0
PLC_SLOT = 1

client = snap7.client.Client()

def connect_plc():
    try:
        if not client.get_connected():
            client.connect(PLC_IP, PLC_RACK, PLC_SLOT)
        return client.get_connected()
    except Exception as e:
        print("Error PLC:", e)
        return False

@app.route("/connect")
def connect():
    ok = connect_plc()
    return jsonify({"connected": ok})

@app.route("/pulse/<int:bit>")
def pulse(bit):
    try:
        if not connect_plc():
            return jsonify({"ok": False, "error": "PLC no conectado"})

        data = bytearray(1)
        set_bool(data, 0, bit, True)
        client.write_area(Areas.DB, 1, 1, data)

        time.sleep(0.15)  # Pequeña pausa

        data = bytearray(1)
        client.write_area(Areas.DB, 1, 1, data)

        return jsonify({"ok": True})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)})

@app.route("/status")
def status():
    try:
        if not connect_plc():
            return jsonify({"connected": False})

        data = client.read_area(Areas.PA, 0, 0, 1)
        q1 = get_bool(data, 0, 0)
        q2 = get_bool(data, 0, 1)

        return jsonify({
            "connected": True,
            "q1": q1,
            "q2": q2
        })
    except Exception as e:
        return jsonify({"connected": False, "error": str(e)})

if __name__ == "__main__":
    print("🚀 Servidor SCADA corriendo en http://localhost:5000")
    print("📡 Esperando conexión del navegador...")
    app.run(host="0.0.0.0", port=5000, debug=True)