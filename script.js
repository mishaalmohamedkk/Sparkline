// SparkLine - Advanced Power Line Monitoring System
document.addEventListener('DOMContentLoaded', function() {
    // System State
    const systemState = {
        lines: [],
        alerts: [],
        notifications: [],
        totalLines: 142,
        activeAlerts: 0,
        isAlarmActive: false,
        alarmSound: document.getElementById('alarm-sound'),
        testMode: false
    };

    // DOM Elements
    const activityList = document.getElementById('activity-list');
    const alertList = document.getElementById('alert-list');
    const alertCount = document.getElementById('alert-count');
    const activeAlertsElement = document.getElementById('active-alerts');
    const networkMap = document.getElementById('network-map');
    const notificationCenter = document.getElementById('notification-center');
    const testAlertBtn = document.getElementById('test-alert');

    // Initialize the system
    function init() {
        generateTransmissionLines();
        renderNetworkMap();
        setupEventListeners();
        startSystemMonitoring();
        addActivity('System initialized successfully', 'normal');
        
        // Add some initial activity
        setTimeout(() => {
            addActivity('All transmission lines operational', 'normal');
        }, 1000);
        
        setTimeout(() => {
            addActivity('Weather monitoring systems active', 'normal');
        }, 2000);
    }

    // Generate transmission lines data
    function generateTransmissionLines() {
        const areas = ['Northern Grid', 'Southern Corridor', 'Eastern Zone', 'Western Sector', 'Central Network'];
        
        for (let i = 0; i < systemState.totalLines; i++) {
            const area = areas[Math.floor(Math.random() * areas.length)];
            // Most lines are normal, some are warning, very few are danger
            const status = i < 135 ? 'normal' : 
                          i < 140 ? 'warning' : 'danger';
            
            systemState.lines.push({
                id: `TL-${String(i+1).padStart(3, '0')}`,
                status: status,
                area: area,
                length: Math.floor(Math.random() * 50) + 10, // km
                capacity: Math.floor(Math.random() * 400) + 100, // MW
                lastMaintenance: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
                riskFactor: Math.random()
            });
        }
    }

    // Render network map visualization
    function renderNetworkMap() {
        const mapContainer = networkMap;
        const width = mapContainer.offsetWidth;
        const height = mapContainer.offsetHeight;
        
        // Clear existing elements
        mapContainer.querySelectorAll('.power-line, .power-node').forEach(el => el.remove());
        
        // Generate power lines and nodes
        const nodeCount = 15;
        const nodes = [];
        
        // Create nodes
        for (let i = 0; i < nodeCount; i++) {
            const node = document.createElement('div');
            node.className = 'power-node';
            
            // Position nodes in a grid-like pattern
            const row = Math.floor(i / 5);
            const col = i % 5;
            const x = (col + 1) * (width / 6);
            const y = (row + 1) * (height / 4);
            
            node.style.left = `${x}px`;
            node.style.top = `${y}px`;
            
            // Assign random status based on system state
            const randomLine = systemState.lines[Math.floor(Math.random() * systemState.lines.length)];
            if (randomLine.status !== 'normal') {
                node.classList.add(randomLine.status);
            }
            
            mapContainer.appendChild(node);
            nodes.push({ element: node, x, y });
        }
        
        // Create connecting lines
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                // Only connect some nodes (to avoid clutter)
                if (Math.random() > 0.7) continue;
                
                const line = document.createElement('div');
                line.className = 'power-line';
                
                const nodeA = nodes[i];
                const nodeB = nodes[j];
                
                // Calculate line properties
                const length = Math.sqrt(Math.pow(nodeB.x - nodeA.x, 2) + Math.pow(nodeB.y - nodeA.y, 2));
                const angle = Math.atan2(nodeB.y - nodeA.y, nodeB.x - nodeA.x) * 180 / Math.PI;
                
                line.style.width = `${length}px`;
                line.style.left = `${nodeA.x}px`;
                line.style.top = `${nodeA.y}px`;
                line.style.transform = `rotate(${angle}deg)`;
                
                // Assign random status
                const randomLine = systemState.lines[Math.floor(Math.random() * systemState.lines.length)];
                if (randomLine.status !== 'normal') {
                    line.classList.add(randomLine.status);
                }
                
                mapContainer.appendChild(line);
            }
        }
    }

    // Set up event listeners
    function setupEventListeners() {
        testAlertBtn.addEventListener('click', simulateFault);
        
        // Handle window resize
        window.addEventListener('resize', debounce(renderNetworkMap, 250));
        
        // Handle navigation clicks
        document.querySelectorAll('nav a').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
                this.classList.add('active');
                
                const targetId = this.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    // Start system monitoring simulation
    function startSystemMonitoring() {
        // Simulate random system events
        setInterval(() => {
            if (Math.random() < 0.02) { // 2% chance of warning
                simulateWarning();
            }
            
            if (Math.random() < 0.005) { // 0.5% chance of fault
                simulateFault();
            }
            
            // Occasionally clear warnings
            if (Math.random() < 0.1) {
                clearRandomWarnings();
            }
        }, 10000); // Check every 10 seconds
    }

    // Simulate a warning condition
    function simulateWarning() {
        const normalLines = systemState.lines.filter(line => line.status === 'normal' && line.riskFactor > 0.7);
        if (normalLines.length === 0) return;
        
        const line = normalLines[Math.floor(Math.random() * normalLines.length)];
        line.status = 'warning';
        
        addActivity(`High wind warning detected on ${line.id}`, 'warning');
        showNotification('High Wind Warning', `Line ${line.id} in ${line.area} is experiencing high wind conditions`, 'warning');
        renderNetworkMap();
    }

    // Simulate a line fault
    function simulateFault() {
        const candidateLines = systemState.lines.filter(line => line.status !== 'danger');
        if (candidateLines.length === 0) return;
        
        const line = candidateLines[Math.floor(Math.random() * candidateLines.length)];
        const wasWarning = line.status === 'warning';
        line.status = 'danger';
        
        systemState.activeAlerts++;
        updateAlertDisplay();
        
        const alert = {
            id: Date.now(),
            lineId: line.id,
            area: line.area,
            timestamp: new Date(),
            type: 'conductor_snap',
            message: `Conductor snapped on ${line.id} in ${line.area}. Automatic isolation activated.`,
            wasWarning: wasWarning
        };
        
        systemState.alerts.unshift(alert);
        displayAlert(alert);
        
        addActivity(`CRITICAL: Conductor snapped on ${line.id} - Section isolated`, 'danger');
        showNotification('LINE FAULT DETECTED', `Line ${line.id} in ${line.area} has snapped. Immediate attention required.`, 'danger');
        triggerAlarm();
        renderNetworkMap();
        
        // Simulate repair after 30 seconds
        setTimeout(() => {
            if (line.status === 'danger') {
                line.status = 'normal';
                systemState.activeAlerts--;
                updateAlertDisplay();
                addActivity(`Line ${line.id} repair completed - Back online`, 'normal');
                showNotification('Repair Completed', `Line ${line.id} has been repaired and is back online`, 'normal');
                renderNetworkMap();
                
                // Remove the alert from display
                const alertElement = document.querySelector('.alert-item');
                if (alertElement) {
                    alertElement.remove();
                    
                    // Show "no alerts" message if no alerts left
                    if (alertList.children.length === 0) {
                        alertList.innerHTML = `
                            <div class="no-alerts">
                                <i class="fas fa-check-circle" style="font-size: 3rem; color: var(--success); margin-bottom: 1rem;"></i>
                                <p>No active alerts</p>
                                <p style="color: var(--gray); font-size: 0.9rem;">All systems operational</p>
                            </div>
                        `;
                    }
                }
            }
        }, 30000);
    }

    // Clear random warnings
    function clearRandomWarnings() {
        const warningLines = systemState.lines.filter(line => line.status === 'warning');
        if (warningLines.length === 0) return;
        
        const line = warningLines[Math.floor(Math.random() * warningLines.length)];
        line.status = 'normal';
        
        addActivity(`Conditions normalized on ${line.id} - Regular monitoring`, 'normal');
        renderNetworkMap();
    }

    // Add activity to the activity log
    function addActivity(message, type) {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        
        const iconClass = {
            normal: 'fas fa-check-circle',
            warning: 'fas fa-exclamation-triangle',
            danger: 'fas fa-bolt'
        }[type];
        
        activityItem.innerHTML = `
            <div class="activity-icon ${type}">
                <i class="${iconClass}"></i>
            </div>
            <div class="activity-details">
                <p>${message}</p>
                <span class="activity-time">${formatTime(new Date())}</span>
            </div>
        `;
        
        activityList.prepend(activityItem);
        
        // Keep only the last 10 activities
        if (activityList.children.length > 10) {
            activityList.removeChild(activityList.lastChild);
        }
    }

    // Display alert in the alert panel
    function displayAlert(alert) {
        // Remove "no alerts" message if present
        const noAlerts = alertList.querySelector('.no-alerts');
        if (noAlerts) {
            noAlerts.remove();
        }
        
        const alertItem = document.createElement('div');
        alertItem.className = 'alert-item';
        alertItem.innerHTML = `
            <div class="alert-icon">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div class="alert-details">
                <h4>LINE FAULT DETECTED</h4>
                <p>${alert.message}</p>
                <span class="alert-time">${formatTime(alert.timestamp)}</span>
            </div>
        `;
        
        alertList.prepend(alertItem);
        
        // Keep only the last 5 alerts
        if (alertList.children.length > 5) {
            alertList.removeChild(alertList.lastChild);
        }
    }

    // Update alert display counters
    function updateAlertDisplay() {
        alertCount.textContent = systemState.activeAlerts;
        activeAlertsElement.textContent = systemState.activeAlerts;
    }

    // Show notification
    function showNotification(title, message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const iconClass = {
            normal: 'fas fa-check-circle',
            warning: 'fas fa-exclamation-triangle',
            danger: 'fas fa-bolt'
        }[type];
        
        notification.innerHTML = `
            <div class="notification-icon">
                <i class="${iconClass}"></i>
            </div>
            <div class="notification-content">
                <h4>${title}</h4>
                <p>${message}</p>
                <span class="notification-time">${formatTime(new Date())}</span>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        notificationCenter.appendChild(notification);
        
        // Auto-remove after 8 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 8000);
        
        // Close button functionality
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    // Trigger alarm sound and visual effects
    function triggerAlarm() {
        if (systemState.isAlarmActive) return;
        
        systemState.isAlarmActive = true;
        
        // Play alarm sound
        systemState.alarmSound.currentTime = 0;
        systemState.alarmSound.play().catch(e => {
            console.log('Audio play failed:', e);
        });
        
        // Flash browser tab title
        let originalTitle = document.title;
        let isFlashing = false;
        const flashInterval = setInterval(() => {
            document.title = isFlashing ? originalTitle : '⚠️ LINE FAULT - SparkLine';
            isFlashing = !isFlashing;
        }, 1000);
        
        // Stop alarm after 10 seconds
        setTimeout(() => {
            systemState.isAlarmActive = false;
            clearInterval(flashInterval);
            document.title = originalTitle;
            systemState.alarmSound.pause();
        }, 10000);
    }

    // Utility function to format time
    function formatTime(date) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }

    // Debounce function for performance
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Initialize the system
    init();
});