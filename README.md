# ⚡ SCADA Iluminación — Estadio Casimiro Sotelo

Sistema SCADA web para el control y monitoreo de la iluminación del Estadio Casimiro Sotelo, Nicaragua.

---

## 📁 Estructura del proyecto

```
├── index.html        # Página de login
├── dashboard.html    # Panel principal de control
├── reportes.html     # Gestión de reportes
├── tutorial.html     # Video tutorial
├── style.css         # Estilos del sistema
├── app.js            # Lógica del frontend
├── plc-api.js        # Conexión con el servidor PLC
├── plc_server.py     # Servidor Flask que comunica con el PLC
└── assets/
    └── video/
        └── tutorial.mp4   # Video tutorial (agregar manualmente)
```

---

## 🚀 Cómo correr el sistema

### 1. Instalar dependencias de Python

```bash
pip install flask flask-cors python-snap7
```

### 2. Correr el servidor PLC

```bash
python plc_server.py
```

El servidor quedará corriendo en `http://localhost:5000`

### 3. Abrir la interfaz web

**Opción A — Desde GitHub Pages:**
Abrir la URL de GitHub Pages en el mismo equipo donde corre `plc_server.py`

**Opción B — Local con servidor simple:**
```bash
npx serve .
```
Luego abrir `http://localhost:3000` en el navegador

---

## 🔐 Credenciales de acceso

| Usuario | Contraseña |
|---------|------------|
| admin   | admin123   |

> ⚠️ Actualmente el login está **desactivado para pruebas**.
> Para reactivarlo, restaurar la validación en `index.html` y `app.js`.

---

## 🔌 Configuración del PLC

En `plc_server.py` ajustar según su equipo:

```python
PLC_IP   = "192.168.1.10"   # IP del PLC Siemens S7
PLC_RACK = 0
PLC_SLOT = 1
```

### Mapeo de salidas

| Salida PLC | Luminarias | Zona     |
|------------|------------|----------|
| Q0.0       | L1 y L2    | Norte    |
| Q0.1       | L3 y L4    | Sur      |

### Bits de control (DB1)

| Bit | Función        |
|-----|----------------|
| 2   | Encender todo  |
| 3   | Apagar todo    |
| 4   | Zona Oeste     |
| 5   | Zona Este      |

---

## 🛠️ Tecnologías utilizadas

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** Python 3, Flask, Flask-CORS
- **PLC:** Siemens S7 via python-snap7
- **Iconos:** Font Awesome 6.5

---

## ⚠️ Nota sobre HTTPS

Si GitHub Pages carga con `https://` y el servidor corre en `http://localhost:5000`,
algunos navegadores pueden bloquear la conexión por *mixed content*.

**Solución recomendada:** usar la Opción B (servidor local con `npx serve .`)
para que todo corra bajo `http://`.

