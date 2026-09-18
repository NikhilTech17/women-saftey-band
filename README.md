# Women Safety Alert Demo

# LIVE PROJECT : https://nikhiltech17.github.io/women-saftey-band/

A simple web application prototype for the SIH Women Safety Project that simulates an emergency alert system with GPS location sharing via WhatsApp.

## Features

- **🚨 Trigger Alert**: Large button to trigger emergency alert
- **📍 GPS Location**: Automatically fetches user's live location using browser geolocation API
- **💬 WhatsApp Integration**: Opens WhatsApp with pre-filled emergency message including GPS coordinates
- **📱 Mobile-Friendly**: Responsive design optimized for mobile devices
- **🎨 Modern UI**: Clean design with red/white/gray color scheme
- **🔗 Band Integration**: Connects with physical women safety band via Bluetooth
- **🎛️ Band Simulator**: Built-in simulator for testing band functionality
- **⚡ Real-time Alerts**: Automatic emergency alerts from physical band triggers

## How to Use

1. **Open the Application**: Open `index.html` in any modern web browser
2. **Click Trigger Alert**: Press the red "Trigger Alert" button
3. **Allow Location Access**: Grant permission when browser asks for location access
4. **Emergency Alert Popup**: A popup will appear showing "Emergency! Band broken / Panic detected"
5. **WhatsApp Opens**: WhatsApp will automatically open with a pre-filled message containing:
   - Emergency alert text
   - User's current GPS coordinates
   - Google Maps link to the location

## Complete Flow

```
User opens site → Clicks "Trigger Alert" → Pop-up appears → 
GPS location fetched → WhatsApp opens with emergency message + location
```

## Band Integration Features

### 🔗 Connect Physical Band
1. **Click "Connect Band"** - Establishes Bluetooth connection with women safety band
2. **Automatic Alerts** - Band automatically triggers alerts on:
   - Panic button press
   - Band break/removal detection
   - Fall detection
   - Low battery warnings

### 🎛️ Band Simulator (Demo)
- **Simulate Panic**: Test panic button functionality
- **Simulate Fall**: Test fall detection algorithm
- **Simulate Break**: Test band break detection
- **Real-time Status**: Shows connection status and battery level

### ⚡ How Band Connection Works
```
Physical Band → Bluetooth → Web App → Location API → WhatsApp
```

## Files Structure

- `index.html` - Main HTML structure with band connectivity UI
- `styles.css` - Modern, responsive styling with band status indicators
- `script.js` - Core app functionality and band integration
- `band-simulator.js` - Band simulator and Bluetooth integration
- `README.md` - This documentation
- `BAND_INTEGRATION.md` - Technical integration guide
- `HARDWARE_IMPLEMENTATION.md` - Hardware development guide

## Customization

You can customize the app by calling the configuration function in the browser console:

```javascript
WomenSafetyApp.configure({
    userName: "Your Name",
    phoneNumber: "1234567890", // Optional: specific WhatsApp number
    emergencyMessage: "Custom emergency message with {userName} and {locationLink}"
});
```

## Browser Requirements

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Location services enabled
- JavaScript enabled

## Technical Features

- **Geolocation API**: Uses HTML5 Geolocation for precise location tracking
- **WhatsApp API**: Integrates with wa.me links for cross-platform messaging
- **Error Handling**: Graceful fallback if location services are denied or unavailable
- **Accessibility**: Keyboard navigation and screen reader friendly
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Emergency Message Format

```
Emergency Alert! [User Name] is in danger. 
Current location: https://maps.google.com/?q=latitude,longitude
Please help immediately!
```

## Development Notes

- Uses vanilla JavaScript (no frameworks required)
- CSS Grid and Flexbox for responsive layout
- Modern ES6+ features (async/await, arrow functions)
- Progressive enhancement approach
- Mobile-first responsive design

## Privacy & Security

- Location data is only used temporarily for the emergency alert
- No data is stored on servers
- WhatsApp integration uses official wa.me API
- All location sharing happens through user's own device

## Future Enhancements

- PWA capabilities for offline usage
- Contact list management
- Multiple alert types
- Integration with emergency services
- Real-time tracking features

---

**Project**: SIH Women Safety Project  
**Type**: Prototype/Demo  
**Version**: 1.0  
**Last Updated**: January 2025
