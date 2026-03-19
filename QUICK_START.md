# 🚀 Quick Start - Connect Your Hardware

## ⚡ 5-Minute Setup

### Step 1: Hardware (2 minutes)
```
ESP32 + Breadboard + Panic Button + LED + Resistors

GPIO23 ←→ Button ←→ GND (with 10KΩ pullup to 3.3V)
GPIO25 ←→ LED ←→ 220Ω ←→ GND  
GPIO26 ←→ Vibration Motor (optional)
```

### Step 2: Arduino Code (2 minutes)
1. Copy code from `arduino_example/women_safety_band.ino`
2. Install library: `ESP32 BLE Arduino`
3. Upload to ESP32
4. Open Serial Monitor (115200 baud)

### Step 3: Website Connection (1 minute)
1. Open `index.html` in Chrome/Edge
2. Click **"Connect Band"** button  
3. Select **"WomenSafetyBand"** from pairing list
4. See green dot = Connected! ✅

## 🧪 Quick Test

### Physical Test:
- Press panic button → Website automatically triggers emergency alert

### Serial Test:
Type in Serial Monitor:
- `panic` → Test panic alert
- `fall` → Test fall detection  
- `break` → Test band break
- `status` → Check connection

## 🔍 Troubleshooting

| Problem | Solution |
|---------|----------|
| Device not found | Check ESP32 power & Serial Monitor for "Ready!" |
| Connection failed | Refresh webpage, restart ESP32 |
| No alerts | Check Serial Monitor for "Sending alert" messages |
| LED not working | Verify GPIO25 wiring |

## 📋 Checklist

- [ ] ESP32 powered and Serial Monitor shows "Ready!"
- [ ] Website loads without errors
- [ ] "Connect Band" button works
- [ ] Device appears in Bluetooth pairing list
- [ ] Green dot shows when connected
- [ ] Panic button triggers website alert
- [ ] Emergency popup appears
- [ ] WhatsApp opens with location

## 🎯 What Happens When Connected

```
Physical Button Press → ESP32 BLE Alert → Website Receives → 
Emergency Popup → GPS Location → WhatsApp Message
```

## 🔧 Hardware Requirements

**Minimum:**
- ESP32 Development Board
- Push button + 10KΩ resistor
- LED + 220Ω resistor
- Breadboard + jumper wires

**Recommended:**
- Vibration motor for haptic feedback
- Real accelerometer (MPU6050) for fall detection
- Battery pack for portable operation
- Enclosure for wearable design

## 📱 Browser Requirements

- **Chrome** or **Edge** (Web Bluetooth support)
- **HTTPS** or **localhost** (required for Web Bluetooth)
- **Permissions** granted for Bluetooth access

---

🆘 **Need Help?** Check the full guides:
- `CONNECT_YOUR_HARDWARE.md` - Detailed instructions
- `HARDWARE_IMPLEMENTATION.md` - Complete hardware guide
- `BAND_INTEGRATION.md` - Technical integration details
