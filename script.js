// Women Safety Alert Demo - JavaScript Functionality

// Configuration
const CONFIG = {
    userName: "Emergency User", // Default username - can be customized
    emergencyMessage: "Emergency Alert! {userName} is in danger. Current location: {locationLink}. Please help immediately!",
    phoneNumber: "", // Optional: specific phone number for WhatsApp
    locationTimeout: 10000 // 10 seconds timeout for geolocation
};

// DOM Elements
let triggerBtn, modal, closeBtn, statusDiv, loadingDiv;
let bandConnectBtn, bandDot, bandText, demoControls, panicBtn, fallBtn, breakBtn;

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    setupEventListeners();
    setupBandIntegration();
    checkGeolocationSupport();
});

// Initialize DOM elements
function initializeElements() {
    triggerBtn = document.getElementById('triggerBtn');
    modal = document.getElementById('alertModal');
    closeBtn = document.querySelector('.close');
    statusDiv = document.getElementById('status');
    loadingDiv = document.getElementById('loadingDiv');
    
    // Band elements
    bandConnectBtn = document.getElementById('bandConnectBtn');
    bandDot = document.getElementById('bandDot');
    bandText = document.getElementById('bandText');
    demoControls = document.getElementById('demoControls');
    panicBtn = document.getElementById('panicBtn');
    fallBtn = document.getElementById('fallBtn');
    breakBtn = document.getElementById('breakBtn');
}

// Setup event listeners
function setupEventListeners() {
    // Trigger button click
    triggerBtn.addEventListener('click', handleTriggerAlert);
    
    // Modal close button
    closeBtn.addEventListener('click', closeModal);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });
    
    // Keyboard events
    document.addEventListener('keydown', function(event) {
        // Close modal with Escape key
        if (event.key === 'Escape' && modal.style.display === 'block') {
            closeModal();
        }
        // Trigger alert with spacebar (accessibility)
        if (event.key === ' ' && document.activeElement === triggerBtn) {
            event.preventDefault();
            handleTriggerAlert();
        }
    });
}

// Check if geolocation is supported
function checkGeolocationSupport() {
    if (!navigator.geolocation) {
        showStatus('warning', 'Location services not supported by your browser');
    }
}

// Main trigger alert handler
async function handleTriggerAlert() {
    try {
        // Add visual feedback
        triggerBtn.classList.add('pulse');
        triggerBtn.disabled = true;
        triggerBtn.innerHTML = '🚨 Triggering Alert...';
        
        // Show modal
        showModal();
        
        // Get location and send WhatsApp message
        await processEmergencyAlert();
        
    } catch (error) {
        console.error('Emergency alert error:', error);
        showStatus('error', 'Failed to trigger alert: ' + error.message);
        closeModal();
    } finally {
        // Reset button
        resetTriggerButton();
    }
}

// Process the emergency alert flow
async function processEmergencyAlert() {
    try {
        // Show loading state
        showLoadingState();
        
        // Get user's location
        const position = await getCurrentPosition();
        const { latitude, longitude } = position.coords;
        
        // Create Google Maps link
        const locationLink = `https://maps.google.com/?q=${latitude},${longitude}`;
        
        // Prepare WhatsApp message
        const whatsappMessage = CONFIG.emergencyMessage
            .replace('{userName}', CONFIG.userName)
            .replace('{locationLink}', locationLink);
        
        // Open WhatsApp
        openWhatsApp(whatsappMessage);
        
        // Show success status
        showStatus('success', `Emergency alert sent! Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        
        // Close modal after a short delay
        setTimeout(() => {
            closeModal();
        }, 2000);
        
    } catch (error) {
        if (error.code === 1) { // Permission denied
            handleLocationPermissionDenied();
        } else if (error.code === 2) { // Position unavailable
            handleLocationUnavailable();
        } else if (error.code === 3) { // Timeout
            handleLocationTimeout();
        } else {
            throw error;
        }
    }
}

// Get current position using Geolocation API
function getCurrentPosition() {
    return new Promise((resolve, reject) => {
        const options = {
            enableHighAccuracy: true,
            timeout: CONFIG.locationTimeout,
            maximumAge: 60000 // Accept cached location up to 1 minute old
        };
        
        navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
}

// Handle location permission denied
function handleLocationPermissionDenied() {
    const fallbackMessage = CONFIG.emergencyMessage
        .replace('{userName}', CONFIG.userName)
        .replace('{locationLink}', 'Location access denied - manual location sharing required');
    
    openWhatsApp(fallbackMessage);
    showStatus('warning', 'Location access denied. Please share your location manually in WhatsApp.');
    
    setTimeout(() => closeModal(), 3000);
}

// Handle location unavailable
function handleLocationUnavailable() {
    const fallbackMessage = CONFIG.emergencyMessage
        .replace('{userName}', CONFIG.userName)
        .replace('{locationLink}', 'Location currently unavailable - manual location sharing required');
    
    openWhatsApp(fallbackMessage);
    showStatus('warning', 'Location unavailable. Please share your location manually in WhatsApp.');
    
    setTimeout(() => closeModal(), 3000);
}

// Handle location timeout
function handleLocationTimeout() {
    const fallbackMessage = CONFIG.emergencyMessage
        .replace('{userName}', CONFIG.userName)
        .replace('{locationLink}', 'Location request timed out - manual location sharing required');
    
    openWhatsApp(fallbackMessage);
    showStatus('warning', 'Location request timed out. Please share your location manually in WhatsApp.');
    
    setTimeout(() => closeModal(), 3000);
}

// Open WhatsApp with pre-filled message
function openWhatsApp(message) {
    const encodedMessage = encodeURIComponent(message);
    let whatsappUrl;
    
    if (CONFIG.phoneNumber) {
        // Send to specific phone number
        whatsappUrl = `https://wa.me/${CONFIG.phoneNumber}?text=${encodedMessage}`;
    } else {
        // Open WhatsApp without specific contact
        whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
    }
    
    // Open WhatsApp in new window/tab
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
}

// Show modal
function showModal() {
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent scrolling
    
    // Focus trap for accessibility
    const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusableElements.length > 0) {
        focusableElements[0].focus();
    }
}

// Close modal
function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto'; // Restore scrolling
    
    // Return focus to trigger button
    triggerBtn.focus();
}

// Show loading state in modal
function showLoadingState() {
    if (loadingDiv) {
        loadingDiv.style.display = 'block';
    }
}

// Hide loading state in modal
function hideLoadingState() {
    if (loadingDiv) {
        loadingDiv.style.display = 'none';
    }
}

// Show status message
function showStatus(type, message) {
    statusDiv.textContent = message;
    statusDiv.className = `status show ${type}`;
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        statusDiv.classList.remove('show');
    }, 5000);
}

// Reset trigger button to initial state
function resetTriggerButton() {
    triggerBtn.classList.remove('pulse');
    triggerBtn.disabled = false;
    triggerBtn.innerHTML = '🚨 Trigger Alert';
}

// Utility function to detect mobile device
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

// Custom configuration function (can be called to customize settings)
function configureApp(options = {}) {
    if (options.userName) CONFIG.userName = options.userName;
    if (options.phoneNumber) CONFIG.phoneNumber = options.phoneNumber;
    if (options.emergencyMessage) CONFIG.emergencyMessage = options.emergencyMessage;
    if (options.locationTimeout) CONFIG.locationTimeout = options.locationTimeout;
}

// Service Worker registration (for PWA capabilities - optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Uncomment if you want to add PWA capabilities
        // navigator.serviceWorker.register('/sw.js')
        //     .then(function(registration) {
        //         console.log('SW registered: ', registration);
        //     })
        //     .catch(function(registrationError) {
        //         console.log('SW registration failed: ', registrationError);
        //     });
    });
}

// === BAND INTEGRATION FUNCTIONS ===

// Setup band integration
function setupBandIntegration() {
    if (!bandConnectBtn) return;
    
    // Band connection button
    bandConnectBtn.addEventListener('click', handleBandConnection);
    
    // Demo control buttons
    if (panicBtn) panicBtn.addEventListener('click', () => simulateBandAlert('panic'));
    if (fallBtn) fallBtn.addEventListener('click', () => simulateBandAlert('fall'));
    if (breakBtn) breakBtn.addEventListener('click', () => simulateBandAlert('break'));
    
    // Setup band event listeners
    if (window.bandSimulator) {
        window.bandSimulator.addEventListener('connected', handleBandConnected);
        window.bandSimulator.addEventListener('disconnected', handleBandDisconnected);
        window.bandSimulator.addEventListener('alert', handleBandAlert);
    }
}

// Handle band connection
async function handleBandConnection() {
    try {
        // Update UI to connecting state
        updateBandUI('connecting');
        bandConnectBtn.disabled = true;
        bandConnectBtn.textContent = 'Connecting...';
        bandDot.classList.add('connecting');
        
        let result;
        let bandType = 'simulator';
        
        // Try to connect to real hardware first
        if (navigator.bluetooth) {
            console.log('Attempting to connect to real hardware...');
            const realBand = new window.RealBandConnector();
            result = await realBand.connect();
            
            if (result.success) {
                bandType = 'hardware';
                window.currentBand = realBand;
                console.log('Connected to real hardware band!');
            } else {
                console.log('Real hardware connection failed, trying simulator:', result.error);
            }
        }
        
        // Fallback to simulator if real hardware connection failed
        if (!result || !result.success) {
            if (!window.bandSimulator) {
                throw new Error('No band connection method available');
            }
            
            console.log('Connecting to band simulator...');
            result = await window.bandSimulator.connect();
            bandType = 'simulator';
            window.currentBand = window.bandSimulator;
        }
        
        if (result.success) {
            updateBandUI('connected');
            
            const deviceName = result.device?.name || 'Band';
            const connectionType = bandType === 'hardware' ? '🔗 Hardware' : '🎛️ Simulator';
            showStatus('success', `${connectionType}: Connected to ${deviceName}`);
            
            // Show demo controls only for simulator
            if (demoControls) {
                demoControls.style.display = bandType === 'simulator' ? 'block' : 'none';
            }
            
            // Update button text to show connection type
            bandConnectBtn.setAttribute('data-connection-type', bandType);
            
        } else {
            throw new Error(result.message || 'Connection failed');
        }
        
    } catch (error) {
        console.error('Band connection error:', error);
        updateBandUI('disconnected');
        showStatus('error', 'Failed to connect to band: ' + error.message);
    }
}

// Handle band connected event
function handleBandConnected(data) {
    console.log('Band connected:', data);
    updateBandUI('connected');
    showStatus('success', `Band ${data.deviceId} connected successfully`);
}

// Handle band disconnected event
function handleBandDisconnected(data) {
    console.log('Band disconnected:', data);
    updateBandUI('disconnected');
    showStatus('warning', 'Band disconnected');
    
    // Hide demo controls
    if (demoControls) {
        demoControls.style.display = 'none';
    }
}

// Handle band alert events
function handleBandAlert(alertData) {
    console.log('Band alert received:', alertData);
    
    let alertMessage = 'Band Alert!';
    let alertType = alertData.type || 'unknown';
    
    switch (alertType) {
        case 'panicButton':
            alertMessage = 'Panic button pressed!';
            break;
        case 'bandBroken':
            alertMessage = 'Band broken/removed!';
            break;
        case 'fallDetected':
            alertMessage = 'Fall detected!';
            break;
        case 'lowBattery':
            alertMessage = `Low battery: ${alertData.batteryLevel}%`;
            showStatus('warning', alertMessage);
            return; // Don't trigger emergency for low battery
        default:
            alertMessage = alertData.message || 'Emergency detected!';
    }
    
    // Update modal message
    const modalBody = document.querySelector('.modal-body p');
    if (modalBody) {
        modalBody.textContent = alertMessage;
    }
    
    // Automatically trigger emergency alert
    handleTriggerAlert();
}

// Simulate band alerts for demo
function simulateBandAlert(type) {
    if (!window.bandSimulator || !window.bandSimulator.isConnected) {
        showStatus('error', 'Band not connected');
        return;
    }
    
    switch (type) {
        case 'panic':
            window.bandSimulator.triggerPanicButton();
            break;
        case 'fall':
            window.bandSimulator.triggerFallDetection();
            break;
        case 'break':
            window.bandSimulator.triggerBandBreak();
            break;
    }
}

// Update band UI based on connection status
function updateBandUI(status) {
    switch (status) {
        case 'connected':
            bandDot.classList.add('connected');
            bandDot.classList.remove('connecting');
            bandText.textContent = 'Band Connected';
            bandText.classList.add('connected');
            bandConnectBtn.textContent = 'Disconnect';
            bandConnectBtn.classList.add('connected');
            bandConnectBtn.disabled = false;
            bandConnectBtn.onclick = handleBandDisconnection;
            break;
            
        case 'connecting':
            bandDot.classList.remove('connected');
            bandDot.classList.add('connecting');
            bandText.textContent = 'Connecting...';
            bandText.classList.remove('connected');
            bandConnectBtn.textContent = 'Connecting...';
            break;
            
        case 'disconnected':
        default:
            bandDot.classList.remove('connected', 'connecting');
            bandText.textContent = 'Band Disconnected';
            bandText.classList.remove('connected');
            bandConnectBtn.textContent = 'Connect Band';
            bandConnectBtn.classList.remove('connected');
            bandConnectBtn.disabled = false;
            bandConnectBtn.onclick = handleBandConnection;
            break;
    }
}

// Handle band disconnection
async function handleBandDisconnection() {
    if (window.bandSimulator && window.bandSimulator.isConnected) {
        try {
            await window.bandSimulator.disconnect();
            updateBandUI('disconnected');
            showStatus('success', 'Band disconnected');
            
            // Hide demo controls
            if (demoControls) {
                demoControls.style.display = 'none';
            }
        } catch (error) {
            showStatus('error', 'Failed to disconnect band');
        }
    }
}

// Export functions for external use (if needed)
window.WomenSafetyApp = {
    configure: configureApp,
    triggerAlert: handleTriggerAlert,
    isMobile: isMobileDevice,
    handleBandAlert: handleBandAlert,
    connectBand: handleBandConnection,
    disconnectBand: handleBandDisconnection
};

// Console welcome message
console.log('Women Safety Alert Demo - System Ready');
console.log('To customize: WomenSafetyApp.configure({userName: "Your Name", phoneNumber: "1234567890"});');
console.log('Band integration enabled - Connect a band to test automatic alerts');
