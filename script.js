
// Global variables
let currentUser = null;
let batteryReadings = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadDatabase();
    setCurrentDate();
    setDefaultDate();
});

// Database functions
function loadDatabase() {
    const savedData = localStorage.getItem('batteryDatabase');
    if (savedData) {
        batteryReadings = JSON.parse(savedData);
    }
}

function saveToDatabase() {
    localStorage.setItem('batteryDatabase', JSON.stringify(batteryReadings));
    // Also save to a JSON file format (for demonstration)
    const jsonData = {
        lastUpdated: new Date().toISOString(),
        readings: batteryReadings
    };
    console.log('Database updated:', jsonData);
}

// Navigation functions
function showLogin() {
    document.getElementById('landingPage').classList.remove('active');
    document.getElementById('loginSection').classList.add('active');
}

function showLanding() {
    document.getElementById('loginSection').classList.remove('active');
    document.getElementById('landingPage').classList.add('active');
}

function showReport() {
    document.getElementById('loginSection').classList.remove('active');
    document.getElementById('reportSection').classList.add('active');
    setCurrentDate();
    setDefaultDate();
}

function logout() {
    currentUser = null;
    document.getElementById('reportSection').classList.remove('active');
    document.getElementById('landingPage').classList.add('active');
    showNotification('Logged out successfully', 'success');
}

// Login handling
function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Simple authentication (you can enhance this)
    if (username && password) {
        currentUser = username;
        showReport();
        showNotification('Login successful!', 'success');
        // Clear form
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
    } else {
        showNotification('Please enter username and password', 'error');
    }
}

// Date functions
function setCurrentDate() {
    const now = new Date();
    const currentDate = now.toLocaleDateString('en-GB');
    document.getElementById('currentDate').textContent = currentDate;
}

function setDefaultDate() {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    document.getElementById('dateSelect').value = today;
    updateDisplayDate();
}

function updateDisplayDate() {
    const selectedDate = document.getElementById('dateSelect').value;
    if (selectedDate) {
        const date = new Date(selectedDate);
        const formattedDate = date.toLocaleDateString('en-GB');
        document.getElementById('displayDate').textContent = formattedDate;
    }
}

// Save reading function
function saveReading(event) {
    event.preventDefault();
    
    const selectedDate = document.getElementById('dateSelect').value;
    const location = document.getElementById('location').value;
    const batteryType = document.getElementById('batteryType').value;
    const qty = parseFloat(document.getElementById('qty').value);
    const capacity = parseFloat(document.getElementById('capacity').value);
    const voltagePos = parseFloat(document.getElementById('voltagePos').value);
    const voltageNeg = parseFloat(document.getElementById('voltageNeg').value);
    const trickleMin = parseFloat(document.getElementById('trickleMin').value);
    const trickleMax = parseFloat(document.getElementById('trickleMax').value);
    const actualCurrent = parseFloat(document.getElementById('actualCurrent').value);
    const floatVoltage = parseFloat(document.getElementById('floatVoltage').value);
    
    if (!selectedDate) {
        showNotification('Please select a date', 'error');
        return;
    }
    
    const reading = {
        id: Date.now(),
        date: selectedDate,
        location: location,
        batteryType: batteryType,
        qty: qty,
        capacity: capacity,
        voltagePos: voltagePos,
        voltageNeg: voltageNeg,
        trickleMin: trickleMin,
        trickleMax: trickleMax,
        actualCurrent: actualCurrent,
        floatVoltage: floatVoltage,
        timestamp: new Date().toISOString(),
        user: currentUser
    };
    
    batteryReadings.push(reading);
    saveToDatabase();
    
    // Clear form
    document.getElementById('location').value = '';
    document.getElementById('batteryType').value = '';
    document.getElementById('qty').value = '';
    document.getElementById('capacity').value = '';
    document.getElementById('voltagePos').value = '';
    document.getElementById('voltageNeg').value = '';
    document.getElementById('trickleMin').value = '';
    document.getElementById('trickleMax').value = '';
    document.getElementById('actualCurrent').value = '';
    document.getElementById('floatVoltage').value = '';
    
    showNotification('Reading saved successfully!', 'success');
}

// View reports function
function viewReports() {
    const reportsDisplay = document.getElementById('reportsDisplay');
    const reportsTable = document.getElementById('reportsTable');
    
    if (batteryReadings.length === 0) {
        reportsTable.innerHTML = '<p>No readings available.</p>';
    } else {
        // Group readings by date
        const groupedReadings = batteryReadings.reduce((acc, reading) => {
            const date = reading.date;
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push(reading);
            return acc;
        }, {});
        
        let tableHTML = '';
        
        Object.keys(groupedReadings).sort().reverse().forEach(date => {
            const dateReadings = groupedReadings[date];
            const formattedDate = new Date(date).toLocaleDateString('en-GB');
            
            tableHTML += `
                <div class="date-group">
                    <h4>DT: ${formattedDate}</h4>
                    <div class="battery-readings-table">
                        <table>
                            <thead>
                                <tr>
                                    <th rowspan="2">#</th>
                                    <th rowspan="2">LOCATION</th>
                                    <th rowspan="2">BATTERY TYPE</th>
                                    <th rowspan="2">QTY (AH)</th>
                                    <th rowspan="2">CAPACITY (AH)</th>
                                    <th colspan="2">VOLTAGE</th>
                                    <th colspan="2">TRICKLE CHARGING CURRENT(mA)</th>
                                    <th rowspan="2">ACTUAL CURRENT (mA)</th>
                                    <th rowspan="2">FLOAT VOLTAGE (V)</th>
                                </tr>
                                <tr>
                                    <th>POS TO E</th>
                                    <th>NEG TO E</th>
                                    <th>MIN</th>
                                    <th>MAX</th>
                                </tr>
                            </thead>
                            <tbody>
            `;
            
            dateReadings.forEach((reading, index) => {
                tableHTML += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${reading.location}</td>
                        <td>${reading.batteryType}</td>
                        <td class="blue-text">${reading.qty}</td>
                        <td class="blue-text">${reading.capacity}</td>
                        <td class="blue-text">${reading.voltagePos}</td>
                        <td class="blue-text">${reading.voltageNeg}</td>
                        <td class="blue-text">${reading.trickleMin}</td>
                        <td class="blue-text">${reading.trickleMax}</td>
                        <td class="blue-text">${reading.actualCurrent}</td>
                        <td class="blue-text">${reading.floatVoltage}</td>
                    </tr>
                `;
            });
            
            tableHTML += `
                            </tbody>
                        </table>
                        <div class="reported-by">
                            <p><strong>REPORTED BY: ${dateReadings[0].user}</strong></p>
                        </div>
                    </div>
                </div>
                <br>
            `;
        });
        
        reportsTable.innerHTML = tableHTML;
    }
    
    reportsDisplay.classList.add('show');
}

// Notification function
function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Export data function (for debugging/backup)
function exportData() {
    const dataStr = JSON.stringify({
        lastUpdated: new Date().toISOString(),
        readings: batteryReadings
    }, null, 2);
    
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'battery_readings.json';
    link.click();
    URL.revokeObjectURL(url);
}

// Initialize calendar with today's date when page loads
window.addEventListener('load', function() {
    setCurrentDate();
    setDefaultDate();
});
