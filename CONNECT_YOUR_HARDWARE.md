# How to Connect Your Hardware to the Women Safety Website

## 🎯 Quick Start Guide

This guide helps you connect your physical women safety band hardware to the web application using Bluetooth Low Energy (BLE).

## 📋 Prerequisites

### Hardware Requirements:
- **Microcontroller**: ESP32, Arduino Nano 33 BLE, or nRF52840
- **Sensors**: Accelerometer (MPU6050/LSM6DS3) and panic button
- **Power**: Battery with charging capability
- **Connectivity**: Bluetooth Low Energy (BLE) support

### Software Requirements:
- **Arduino IDE** or **PlatformIO**
- **Modern Web Browser** (Chrome/Edge with Web Bluetooth support)
- **Your Hardware Firmware** (code provided below)

## 🔌 Step 1: Hardware Setup

### Basic Circuit Connections (ESP32):
```
ESP32 Pin    →    Component
GPIO21       →    SDA (Accelerometer)
GPIO22       →    SCL (Accelerometer)
GPIO23       →    Panic Button (with pullup resistor)
GPIO25       →    LED Indicator
GPIO26       →    Vibration Motor
3.3V         →    VCC (Accelerometer)
GND          →    GND (All components)
```

### Wiring Diagram:
```
┌─────────────┐
│    ESP32    │
│             │
│  GPIO21 ────┼──── SDA (MPU6050)
│  GPIO22 ────┼──── SCL (MPU6050)
│  GPIO23 ────┼──── Panic Button
│  GPIO25 ────┼──── LED
│  3.3V   ────┼──── VCC
│  GND    ────┼──── GND
└─────────────┘
```

## 💻 Step 2: Arduino Firmware Code

Create a new Arduino sketch and use this code:

### `women_safety_band.ino`
```cpp
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <Wire.h>

// Hardware Pins
#define PANIC_BUTTON_PIN 23
#define LED_PIN 25
#define VIBRATION_PIN 26

// BLE Service and Characteristics UUIDs
#define SERVICE_UUID        "12345678-1234-5678-1234-123456789abc"
#define ALERT_CHAR_UUID     "12345678-1234-5678-1234-123456789abd"
#define SENSOR_CHAR_UUID    "12345678-1234-5678-1234-123456789abe"
#define BATTERY_CHAR_UUID   "12345678-1234-5678-1234-123456789abf"

// BLE Objects
BLEServer* pServer = NULL;
BLECharacteristic* pAlertCharacteristic = NULL;
BLECharacteristic* pSensorCharacteristic = NULL;
BLECharacteristic* pBatteryCharacteristic = NULL;
bool deviceConnected = false;

// Alert Types
enum AlertType {
  ALERT_PANIC_BUTTON = 1,
  ALERT_BAND_BREAK = 2,
  ALERT_FALL_DETECTED = 3,
  ALERT_LOW_BATTERY = 4
};

// Device state
bool panicPressed = false;
int batteryLevel = 85;
unsigned long lastSensorRead = 0;
unsigned long lastHeartbeat = 0;

class MyServerCallbacks: public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
      deviceConnected = true;
      Serial.println("Device Connected");
      digitalWrite(LED_PIN, HIGH);
    };

    void onDisconnect(BLEServer* pServer) {
      deviceConnected = false;
      Serial.println("Device Disconnected");
      digitalWrite(LED_PIN, LOW);
      BLEDevice::startAdvertising();
    }
};

void setup() {
  Serial.begin(115200);
  Serial.println("Starting Women Safety Band...");

  // Initialize hardware
  pinMode(PANIC_BUTTON_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  pinMode(VIBRATION_PIN, OUTPUT);

  // Initialize BLE
  BLEDevice::init("WomenSafetyBand");
  pServer = BLEDevice::createServer();
  pServer->setCallbacks(new MyServerCallbacks());

  // Create BLE Service
  BLEService *pService = pServer->createService(SERVICE_UUID);

  // Create Alert Characteristic
  pAlertCharacteristic = pService->createCharacteristic(
                      ALERT_CHAR_UUID,
                      BLECharacteristic::PROPERTY_READ |
                      BLECharacteristic::PROPERTY_NOTIFY
                    );
  pAlertCharacteristic->addDescriptor(new BLE2902());

  // Create Sensor Characteristic
  pSensorCharacteristic = pService->createCharacteristic(
                      SENSOR_CHAR_UUID,
                      BLECharacteristic::PROPERTY_READ |
                      BLECharacteristic::PROPERTY_NOTIFY
                    );

  // Create Battery Characteristic
  pBatteryCharacteristic = pService->createCharacteristic(
                      BATTERY_CHAR_UUID,
                      BLECharacteristic::PROPERTY_READ |
                      BLECharacteristic::PROPERTY_NOTIFY
                    );

  // Start the service
  pService->start();

  // Start advertising
  BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->setScanResponse(false);
  pAdvertising->setMinPreferred(0x0);
  BLEDevice::startAdvertising();
  
  Serial.println("Women Safety Band Ready!");
  Serial.println("Waiting for connections...");

  // Initial LED blink to show ready
  for(int i = 0; i < 3; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(200);
    digitalWrite(LED_PIN, LOW);
    delay(200);
  }
}

void loop() {
  // Check panic button
  checkPanicButton();
  
  // Send sensor data every 1 second
  if (millis() - lastSensorRead > 1000) {
    sendSensorData();
    lastSensorRead = millis();
  }
  
  // Send heartbeat every 5 seconds
  if (millis() - lastHeartbeat > 5000) {
    sendHeartbeat();
    lastHeartbeat = millis();
  }
  
  delay(100);
}

void checkPanicButton() {
  bool currentState = !digitalRead(PANIC_BUTTON_PIN); // Inverted because of pullup
  
  if (currentState && !panicPressed) {
    panicPressed = true;
    Serial.println("PANIC BUTTON PRESSED!");
    
    // Vibrate for feedback
    digitalWrite(VIBRATION_PIN, HIGH);
    delay(500);
    digitalWrite(VIBRATION_PIN, LOW);
    
    // Send panic alert
    sendAlert(ALERT_PANIC_BUTTON, "Panic button pressed!");
    
    // LED indication
    for(int i = 0; i < 10; i++) {
      digitalWrite(LED_PIN, HIGH);
      delay(100);
      digitalWrite(LED_PIN, LOW);
      delay(100);
    }
  } else if (!currentState && panicPressed) {
    panicPressed = false;
  }
}

void sendAlert(AlertType type, String message) {
  if (!deviceConnected) return;
  
  // Create alert data packet
  String alertData = String(type) + "|" + message + "|" + String(millis());
  
  Serial.println("Sending alert: " + alertData);
  pAlertCharacteristic->setValue(alertData.c_str());
  pAlertCharacteristic->notify();
}

void sendSensorData() {
  if (!deviceConnected) return;
  
  // Simulate accelerometer data (replace with real sensor readings)
  float accel_x = random(-100, 100) / 100.0;
  float accel_y = random(-100, 100) / 100.0;
  float accel_z = 9.8 + random(-50, 50) / 100.0;
  
  String sensorData = String(accel_x) + "," + String(accel_y) + "," + String(accel_z);
  pSensorCharacteristic->setValue(sensorData.c_str());
  pSensorCharacteristic->notify();
}

void sendHeartbeat() {
  if (!deviceConnected) return;
  
  // Simulate battery drain
  if (batteryLevel > 0) {
    batteryLevel -= random(0, 2);
  }
  
  String batteryData = String(batteryLevel);
  pBatteryCharacteristic->setValue(batteryData.c_str());
  pBatteryCharacteristic->notify();
  
  if (batteryLevel < 20) {
    sendAlert(ALERT_LOW_BATTERY, "Battery low: " + String(batteryLevel) + "%");
  }
}

// Function to simulate band break (call this for testing)
void simulateBandBreak() {
  Serial.println("BAND BREAK DETECTED!");
  sendAlert(ALERT_BAND_BREAK, "Band broken or removed!");
  
  // Disconnect to simulate break
  delay(1000);
  pServer->disconnectClient();
}

// Function to simulate fall detection (call this for testing)
void simulateFall() {
  Serial.println("FALL DETECTED!");
  sendAlert(ALERT_FALL_DETECTED, "Fall detected!");
}
```

### Libraries Required:
Install these libraries in Arduino IDE:
```
1. ESP32 BLE Arduino (by Neil Kolban)
2. Wire (Built-in)
```

## 🔧 Step 3: Flash Firmware to Hardware

1. **Connect ESP32** to your computer via USB
2. **Open Arduino IDE**
3. **Select Board**: Tools → Board → ESP32 Dev Module
4. **Select Port**: Tools → Port → (Your ESP32 port)
5. **Upload Code**: Click Upload button

## 🌐 Step 4: Update Website for Your Hardware

The website is already configured to work with your hardware! But you can customize the connection:

### Optional: Customize Device Name
If you want to change the device name, modify this line in Arduino code:
```cpp
BLEDevice::init("YourCustomBandName");
```

And update the website's connection filter in `script.js`:
```javascript
// In handleBandConnection function, change:
filters: [{ namePrefix: 'YourCustomBandName' }]
```

## 🔗 Step 5: Connect Hardware to Website

1. **Power on your hardware**
2. **Open the website** (`index.html`)
3. **Click "Connect Band"** button
4. **Select your device** from the Bluetooth pairing dialog
5. **Grant permissions** when prompted

### Connection Status:
- **Red dot**: Disconnected
- **Blinking**: Connecting
- **Green dot**: Connected

## 🧪 Step 6: Test the Connection

### Test Panic Button:
1. Press the physical panic button on your hardware
2. Website should automatically trigger emergency alert
3. LED on hardware should blink rapidly

### Test in Browser Console:
Open browser developer tools (F12) and run:
```javascript
// Check if band is connected
console.log(window.bandSimulator?.isConnected);

// Test connection
WomenSafetyApp.connectBand();
```

## 🔍 Troubleshooting

### Common Issues:

**🔴 "Device not found"**
```
✅ Check if ESP32 is powered on
✅ Verify BLE advertising is working (check Serial Monitor)
✅ Make sure Web Bluetooth is supported in your browser
✅ Try refreshing the webpage
```

**🔴 "Connection failed"**
```
✅ Check if device name matches in code and website
✅ Verify all BLE services are properly initialized
✅ Restart both hardware and browser
✅ Clear browser cache and cookies
```

**🔴 "No alerts received"**
```
✅ Check Serial Monitor for debug messages
✅ Verify characteristic notifications are enabled
✅ Test panic button wiring and pullup resistor
✅ Check browser console for JavaScript errors
```

### Debug Commands:
Add these to your Arduino `loop()` for debugging:
```cpp
// Debug print every 10 seconds
if (millis() % 10000 < 100) {
  Serial.println("Device Status: " + String(deviceConnected ? "Connected" : "Disconnected"));
  Serial.println("Battery: " + String(batteryLevel) + "%");
}
```

## 📊 Data Flow Verification

### Expected Flow:
```
1. Hardware powers on → BLE advertising starts
2. Website connects → LED turns on
3. Panic button pressed → Alert sent to website
4. Website receives alert → Emergency flow triggered
5. Location fetched → WhatsApp opens
```

### Monitoring Tools:
- **Arduino Serial Monitor**: Hardware debug info
- **Browser Developer Tools**: Website console logs
- **BLE Scanner Apps**: Verify BLE advertising

## 🚀 Advanced Features

### Add Real Accelerometer (MPU6050):
```cpp
#include <MPU6050.h>
MPU6050 mpu;

// In setup():
Wire.begin();
mpu.initialize();

// Replace fake sensor data with:
int16_t ax, ay, az;
mpu.getAcceleration(&ax, &ay, &az);
float accel_x = ax / 16384.0;
float accel_y = ay / 16384.0; 
float accel_z = az / 16384.0;
```

### Add GPS Module:
```cpp
#include <SoftwareSerial.h>
#include <TinyGPS++.h>

TinyGPSPlus gps;
SoftwareSerial ss(16, 17);

// Send GPS data to website
void sendGPSData() {
  if (gps.location.isValid()) {
    String gpsData = String(gps.location.lat(), 6) + "," + String(gps.location.lng(), 6);
    // Send via BLE characteristic
  }
}
```

## 📞 Support

If you need help connecting your specific hardware:

1. **Check Serial Monitor** for debug messages
2. **Post in GitHub Issues** with your hardware details
3. **Join Discord Community** for real-time help
4. **Email Support**: hardware-help@womensafety.dev

## ✅ Success Checklist

- [ ] Hardware powered and LED blinking
- [ ] Arduino code uploaded successfully
- [ ] Website loads without errors
- [ ] "Connect Band" button works
- [ ] Panic button triggers website alert
- [ ] Emergency flow completes (popup + WhatsApp)
- [ ] Hardware LED stays on when connected

🎉 **Congratulations!** Your hardware is now connected to the Women Safety Alert system!
