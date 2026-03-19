// Women Safety Band Simulator
// This file simulates a physical women safety band for demonstration purposes

class WomenSafetyBandSimulator {
    constructor() {
        this.isConnected = false;
        this.device = null;
        this.batteryLevel = 85;
        this.deviceId = 'WS_BAND_' + Math.random().toString(36).substr(2, 6).toUpperCase();
        this.lastHeartbeat = new Date().toISOString();
        
        // Sensor data simulation
        this.sensors = {
            accelerometer: { x: 0.0, y: 0.0, z: 9.8 },
            gyroscope: { x: 0.0, y: 0.0, z: 0.0 }
        };
        
        // Alert states
        this.alerts = {
            panicButton: false,
            bandBroken: false,
            fallDetected: false,
            lowBattery: false,
            inactivity: false
        };
        
        // Event listeners
        this.eventListeners = {
            'connected': [],
            'disconnected': [],
            'alert': [],
            'batteryChange': [],
            'sensorData': []
        };
        
        this.simulationInterval = null;
        this.heartbeatInterval = null;
    }

    // Event handling
    addEventListener(event, callback) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].push(callback);
        }
    }

    removeEventListener(event, callback) {
        if (this.eventListeners[event]) {
            const index = this.eventListeners[event].indexOf(callback);
            if (index > -1) {
                this.eventListeners[event].splice(index, 1);
            }
        }
    }

    emit(event, data) {
        if (this.eventListeners[event]) {
            this.eventListeners[event].forEach(callback => callback(data));
        }
    }

    // Simulate Web Bluetooth connection
    async connect() {
        try {
            // Simulate connection delay
            await this.delay(1500);
            
            // Check Web Bluetooth support
            if (!navigator.bluetooth) {
                throw new Error('Web Bluetooth not supported');
            }

            // Simulate device selection
            this.device = {
                id: this.deviceId,
                name: 'WomenSafetyBand',
                gatt: { connected: false }
            };

            // Simulate connection process
            this.device.gatt.connected = true;
            this.isConnected = true;
            this.lastHeartbeat = new Date().toISOString();

            // Start simulation
            this.startSimulation();
            this.startHeartbeat();

            // Emit connected event
            this.emit('connected', {
                deviceId: this.deviceId,
                batteryLevel: this.batteryLevel,
                timestamp: this.lastHeartbeat
            });

            return {
                success: true,
                device: this.device,
                message: `Connected to ${this.deviceId}`
            };

        } catch (error) {
            return {
                success: false,
                error: error.message,
                message: 'Failed to connect to band'
            };
        }
    }

    // Disconnect from band
    async disconnect() {
        if (this.isConnected) {
            this.isConnected = false;
            this.device.gatt.connected = false;
            
            // Stop simulations
            this.stopSimulation();
            this.stopHeartbeat();

            // Emit disconnected event
            this.emit('disconnected', {
                deviceId: this.deviceId,
                timestamp: new Date().toISOString()
            });

            return {
                success: true,
                message: 'Disconnected from band'
            };
        }
        return {
            success: false,
            message: 'Band was not connected'
        };
    }

    // Start sensor data simulation
    startSimulation() {
        this.simulationInterval = setInterval(() => {
            // Simulate normal sensor readings with small variations
            this.sensors.accelerometer = {
                x: (Math.random() - 0.5) * 0.4,
                y: (Math.random() - 0.5) * 0.4,
                z: 9.8 + (Math.random() - 0.5) * 0.2
            };
            
            this.sensors.gyroscope = {
                x: (Math.random() - 0.5) * 0.1,
                y: (Math.random() - 0.5) * 0.1,
                z: (Math.random() - 0.5) * 0.1
            };

            // Simulate battery drain
            if (Math.random() < 0.01) { // 1% chance per interval
                this.batteryLevel = Math.max(0, this.batteryLevel - 1);
                
                if (this.batteryLevel <= 20) {
                    this.alerts.lowBattery = true;
                    this.emit('alert', {
                        type: 'lowBattery',
                        batteryLevel: this.batteryLevel,
                        timestamp: new Date().toISOString()
                    });
                }
            }

            // Emit sensor data
            this.emit('sensorData', {
                sensors: this.sensors,
                batteryLevel: this.batteryLevel,
                timestamp: new Date().toISOString()
            });

        }, 1000); // Update every second
    }

    // Stop sensor simulation
    stopSimulation() {
        if (this.simulationInterval) {
            clearInterval(this.simulationInterval);
            this.simulationInterval = null;
        }
    }

    // Start heartbeat
    startHeartbeat() {
        this.heartbeatInterval = setInterval(() => {
            this.lastHeartbeat = new Date().toISOString();
        }, 5000); // Heartbeat every 5 seconds
    }

    // Stop heartbeat
    stopHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
    }

    // Simulate panic button press
    triggerPanicButton() {
        if (this.isConnected) {
            this.alerts.panicButton = true;
            this.emit('alert', {
                type: 'panicButton',
                message: 'Panic button pressed!',
                timestamp: new Date().toISOString(),
                priority: 'high'
            });
            
            // Reset after 5 seconds
            setTimeout(() => {
                this.alerts.panicButton = false;
            }, 5000);
            
            return true;
        }
        return false;
    }

    // Simulate band break detection
    triggerBandBreak() {
        if (this.isConnected) {
            this.alerts.bandBroken = true;
            
            // Simulate sudden acceleration spike
            this.sensors.accelerometer = {
                x: (Math.random() - 0.5) * 20,
                y: (Math.random() - 0.5) * 20,
                z: (Math.random() - 0.5) * 20
            };
            
            this.emit('alert', {
                type: 'bandBroken',
                message: 'Band broken or forcefully removed!',
                timestamp: new Date().toISOString(),
                priority: 'critical',
                sensorData: this.sensors
            });
            
            // Simulate disconnection after band break
            setTimeout(() => {
                this.disconnect();
            }, 2000);
            
            return true;
        }
        return false;
    }

    // Simulate fall detection
    triggerFallDetection() {
        if (this.isConnected) {
            this.alerts.fallDetected = true;
            
            // Simulate fall pattern in accelerometer
            this.sensors.accelerometer = {
                x: 0.1,
                y: 0.1,
                z: 0.2 // Low Z indicates horizontal position
            };
            
            this.emit('alert', {
                type: 'fallDetected',
                message: 'Fall detected!',
                timestamp: new Date().toISOString(),
                priority: 'high',
                sensorData: this.sensors
            });
            
            // Reset after 10 seconds
            setTimeout(() => {
                this.alerts.fallDetected = false;
            }, 10000);
            
            return true;
        }
        return false;
    }

    // Get current band status
    getStatus() {
        return {
            isConnected: this.isConnected,
            deviceId: this.deviceId,
            batteryLevel: this.batteryLevel,
            lastHeartbeat: this.lastHeartbeat,
            sensors: this.sensors,
            alerts: this.alerts,
            timestamp: new Date().toISOString()
        };
    }

    // Get device information
    getDeviceInfo() {
        return {
            deviceId: this.deviceId,
            name: 'Women Safety Band Simulator',
            version: '1.0.0',
            manufacturer: 'SIH Demo',
            batteryLevel: this.batteryLevel,
            features: [
                'Panic Button',
                'Break Detection', 
                'Fall Detection',
                'Battery Monitoring',
                'GPS Location (via phone)'
            ]
        };
    }

    // Update configuration
    updateConfig(config) {
        if (config.batteryLevel !== undefined) {
            this.batteryLevel = Math.max(0, Math.min(100, config.batteryLevel));
        }
        
        return {
            success: true,
            message: 'Configuration updated',
            config: this.getDeviceInfo()
        };
    }

    // Utility function for delays
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Test all alert types (for demo purposes)
    async runAlertTest() {
        if (!this.isConnected) {
            return { success: false, message: 'Band not connected' };
        }

        const tests = [
            { name: 'Panic Button', method: 'triggerPanicButton', delay: 2000 },
            { name: 'Fall Detection', method: 'triggerFallDetection', delay: 3000 },
            { name: 'Band Break', method: 'triggerBandBreak', delay: 5000 }
        ];

        for (const test of tests) {
            console.log(`Testing: ${test.name}`);
            this[test.method]();
            await this.delay(test.delay);
        }

        return { success: true, message: 'All alert tests completed' };
    }
}

// Real Web Bluetooth integration (for actual hardware)
class RealBandConnector {
    constructor() {
        this.device = null;
        this.server = null;
        this.service = null;
        this.characteristics = {};
        this.isConnected = false;
        this.batteryLevel = 0;
        this.deviceId = null;
    }

    // Connect to real hardware band
    async connect() {
        try {
            if (!navigator.bluetooth) {
                throw new Error('Web Bluetooth not supported');
            }

            console.log('Requesting Bluetooth device...');
            
            // Request device with specific services
            this.device = await navigator.bluetooth.requestDevice({
                filters: [
                    { name: 'WomenSafetyBand' },
                    { namePrefix: 'WomenSafety' },
                    { namePrefix: 'WS_' }
                ],
                optionalServices: [
                    'battery_service',
                    'device_information', 
                    '12345678-1234-5678-1234-123456789abc' // Custom women safety service UUID
                ]
            });

            console.log('Device selected:', this.device.name);
            this.deviceId = this.device.name || this.device.id;

            // Listen for disconnection
            this.device.addEventListener('gattserverdisconnected', this.onDisconnected.bind(this));

            // Connect to GATT server
            console.log('Connecting to GATT server...');
            this.server = await this.device.gatt.connect();

            // Get custom service
            console.log('Getting primary service...');
            this.service = await this.server.getPrimaryService('12345678-1234-5678-1234-123456789abc');

            // Get characteristics
            console.log('Getting characteristics...');
            this.characteristics.alert = await this.service.getCharacteristic('12345678-1234-5678-1234-123456789abd');
            this.characteristics.sensor = await this.service.getCharacteristic('12345678-1234-5678-1234-123456789abe');
            this.characteristics.battery = await this.service.getCharacteristic('12345678-1234-5678-1234-123456789abf');

            // Start notifications
            console.log('Starting notifications...');
            await this.characteristics.alert.startNotifications();
            await this.characteristics.sensor.startNotifications();
            await this.characteristics.battery.startNotifications();

            // Add event listeners
            this.characteristics.alert.addEventListener('characteristicvaluechanged', this.handleAlert.bind(this));
            this.characteristics.sensor.addEventListener('characteristicvaluechanged', this.handleSensorData.bind(this));
            this.characteristics.battery.addEventListener('characteristicvaluechanged', this.handleBatteryData.bind(this));

            this.isConnected = true;
            console.log('Successfully connected to hardware band!');

            return {
                success: true,
                device: {
                    name: this.device.name || 'WomenSafetyBand',
                    id: this.deviceId
                },
                message: `Connected to ${this.deviceId}`
            };

        } catch (error) {
            console.error('Real band connection error:', error);
            return {
                success: false,
                error: error.message,
                message: 'Failed to connect to hardware band'
            };
        }
    }

    // Handle disconnection
    onDisconnected() {
        console.log('Hardware band disconnected');
        this.isConnected = false;
        this.device = null;
        this.server = null;
        this.service = null;
        this.characteristics = {};
        
        // Notify the main app
        if (window.WomenSafetyApp && window.WomenSafetyApp.handleBandDisconnected) {
            window.WomenSafetyApp.handleBandDisconnected({
                deviceId: this.deviceId,
                timestamp: new Date().toISOString()
            });
        }
    }

    // Disconnect from band
    async disconnect() {
        if (this.device && this.device.gatt.connected) {
            this.device.gatt.disconnect();
        }
        return {
            success: true,
            message: 'Disconnected from hardware band'
        };
    }

    // Handle real band alerts
    handleAlert(event) {
        const value = event.target.value;
        const alertString = new TextDecoder().decode(value);
        
        console.log('Hardware band alert received:', alertString);
        
        // Parse alert data: "type|message|timestamp"
        const parts = alertString.split('|');
        const alertType = parseInt(parts[0]);
        const message = parts[1] || 'Hardware alert';
        const timestamp = parts[2] || new Date().toISOString();
        
        // Map alert types
        const alertTypeMap = {
            1: 'panicButton',
            2: 'bandBroken', 
            3: 'fallDetected',
            4: 'lowBattery'
        };
        
        const mappedType = alertTypeMap[alertType] || 'unknown';
        
        console.log('Processed alert:', { type: mappedType, message, timestamp });
        
        // Trigger web app alert
        if (window.WomenSafetyApp && window.WomenSafetyApp.handleBandAlert) {
            window.WomenSafetyApp.handleBandAlert({
                type: mappedType,
                message: message,
                timestamp: timestamp,
                source: 'hardware',
                raw: alertString
            });
        }
    }

    // Handle real sensor data
    handleSensorData(event) {
        const value = event.target.value;
        const sensorString = new TextDecoder().decode(value);
        
        // Parse sensor data: "x,y,z"
        const coords = sensorString.split(',');
        if (coords.length >= 3) {
            const sensorData = {
                accelerometer: {
                    x: parseFloat(coords[0]),
                    y: parseFloat(coords[1]),
                    z: parseFloat(coords[2])
                },
                timestamp: new Date().toISOString()
            };
            
            console.log('Hardware sensor data:', sensorData);
            
            // You can emit this to the main app if needed
            if (window.WomenSafetyApp && window.WomenSafetyApp.handleSensorData) {
                window.WomenSafetyApp.handleSensorData(sensorData);
            }
        }
    }

    // Handle battery data
    handleBatteryData(event) {
        const value = event.target.value;
        const batteryString = new TextDecoder().decode(value);
        
        this.batteryLevel = parseInt(batteryString);
        console.log('Hardware battery level:', this.batteryLevel + '%');
        
        // Update UI if needed
        if (window.WomenSafetyApp && window.WomenSafetyApp.updateBatteryLevel) {
            window.WomenSafetyApp.updateBatteryLevel(this.batteryLevel);
        }
    }

    // Get current status
    getStatus() {
        return {
            isConnected: this.isConnected,
            deviceId: this.deviceId,
            batteryLevel: this.batteryLevel,
            timestamp: new Date().toISOString()
        };
    }
}

// Export for use in main application
window.WomenSafetyBandSimulator = WomenSafetyBandSimulator;
window.RealBandConnector = RealBandConnector;

// Initialize simulator
window.bandSimulator = new WomenSafetyBandSimulator();

console.log('Band Simulator loaded');
console.log('Usage:');
console.log('- bandSimulator.connect() - Connect to simulated band');
console.log('- bandSimulator.triggerPanicButton() - Simulate panic button');
console.log('- bandSimulator.triggerBandBreak() - Simulate band break');
console.log('- bandSimulator.triggerFallDetection() - Simulate fall detection');
