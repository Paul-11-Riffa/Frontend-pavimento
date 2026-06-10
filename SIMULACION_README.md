# 🎮 Simulación GPS Integrada en GeoGuard

Acabo de agregar una **nueva pestaña de Simulación** directamente en tu aplicación frontend.

## ¿Qué cambió?

### Antes:
- Tenías que abrir una página separada `/simulator`
- El simulador estaba aislado del mapa principal

### Ahora:
- **Nueva pestaña "🎮 Simulación"** en el sidebar, junto a Zonas, Reos y Alertas
- La simulación se integra perfectamente con el mapa en vivo
- Las alertas se generan en TIEMPO REAL en la pestaña de Alertas

---

## 🚀 Cómo usar la Simulación

### **Paso 1: Ir a la pestaña Simulación**
- En tu aplicación GeoGuard, haz click en **"🎮 Simulación"** (nueva pestaña en el sidebar)

### **Paso 2: Seleccionar un Reo**
- En el dropdown, elige un reo que tenga una zona asignada
- Si no hay reos, crea uno primero en la pestaña "👤 Reos"

### **Paso 3: Enviar Posiciones**
Tienes 3 opciones:

**Opción A: Enviar dentro de zona**
- Click en botón **"🟢 DENTRO de zona"**
- El reo se mueve al centro de su zona restringida
- Resultado: ✅ Sin alertas

**Opción B: Enviar fuera de zona**
- Click en botón **"🔴 FUERA de zona"**
- El reo se mueve ~500 metros fuera de la zona
- Resultado: 🚨 **ALERTA GENERADA** automáticamente

**Opción C: Simular Caminata**
- Click en **"🚶 Simular Caminata"**
- El sistema envía 5 posiciones aleatorias en movimiento
- Si sale de la zona, la alerta se genera automáticamente

### **Paso 4: Ver Alertas**
- Cambia a la pestaña **"🚨 Alertas"**
- Verás las alertas generadas en tiempo real
- El estado del reo cambia a **"FUGADO"** cuando está fuera

---

## 📊 Flujo Completo de Prueba

### **Test: Verificar que el Geofencing funciona**

1. **Crea una zona** → Pestaña "🏢 Zonas" → Dibuja un polígono
2. **Crea un reo** → Pestaña "👤 Reos" → Asigna la zona que creaste
3. **Ve a Simulación** → Pestaña "🎮 Simulación"
4. **Selecciona el reo**
5. **Click "🟢 DENTRO"** → Verás: ✅ Dentro de zona (sin alertas)
6. **Click "🔴 FUERA"** → Verás:
   - ⚠️ FUERA de zona
   - Distancia: XXXm
   - **🚨 ALERTA GENERADA** (toast/notificación)
7. **Ve a Alertas** → Pestaña "🚨 Alertas"
   - Verás una alerta **ROJA** con los detalles
   - Estado: **ACTIVA**
8. **Regresa a Simulación** → Click "🟢 DENTRO"
9. **Ve a Alertas** → La alerta cambia a **RESUELTA** (verde)

---

## 🎯 Qué Puedes Verificar

✅ **Geofencing funciona**: Las alertas se generan cuando sale de la zona
✅ **Alertas en tiempo real**: Las alertas aparecen/desaparecen automáticamente
✅ **Estado del reo**: Cambia entre "Activo" ↔ "Fugado"
✅ **Distancia calculada**: Se muestra la distancia exacta fuera de la zona

---

## 📁 Archivos Creados

```
src/components/Simulation/
├── SimulationTab.jsx      ← Componente principal
└── SimulationTab.css      ← Estilos
```

La pestaña se integra automáticamente en el Sidebar (archivo modificado).

---

## ⚡ Cómo ejecutar

En tu terminal (en la carpeta del frontend):

```bash
npm run dev
```

Luego:
1. Abre `http://localhost:5173`
2. Haz click en la nueva pestaña **"🎮 Simulación"**
3. ¡A simular! 🎮

---

## 💡 Pro Tips

- **Simula múltiples reos**: Crea varios reos y simula alertas de cada uno
- **Prueba limites**: Arrastra puntos en el mapa para ver dónde está el límite de la zona
- **Monitorea en tiempo real**: Ten abierta la pestaña de Alertas mientras simulas para ver alertas generarse

---

¿Necesitas hacer algún ajuste o agregar más funcionalidades? 🚀
