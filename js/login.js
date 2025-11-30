// Global variables
let deviceFingerprint = null;
const API_BASE = 'backend/api/';

/**
 * Initialize on page load
 */
document.addEventListener('DOMContentLoaded', async () => {
    await generateFingerprint();
    setupFormHandlers();
});

/**
 * Generate device fingerprint
 */
async function generateFingerprint() {
    try {
        const fp = new DeviceFingerprint();
        deviceFingerprint = await fp.generate();
        
        updateFingerprintStatus('Device secured ✓', true);
        enableSubmitButton();
    } catch (error) {
        console.error('Fingerprint generation failed:', error);
        updateFingerprintStatus('Security warning: fingerprint failed', false);
        showAlert('Warning: Device fingerprinting failed. You may experience issues.', 'error');
    }
}

/**
 * Update fingerprint status display
 */
function updateFingerprintStatus(message, success) {
    const statusEl = document.getElementById('fingerprintStatus');
    statusEl.querySelector('span').textContent = message;
    
    if (success) {
        statusEl.style.background = 'rgba(16, 185, 129, 0.1)';
        statusEl.style.borderColor = 'rgba(16, 185, 129, 0.3)';
        statusEl.style.color = 'var(--success-color)';
    }
}

/**
 * Enable submit button
 */
function enableSubmitButton() {
    const btn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const spinner = document.getElementById('btnSpinner');
    
    btn.disabled = false;
    btnText.textContent = 'Enter Game';
    spinner.classList.add('hidden');
}

/**
 * Set up form event handlers
 */
function setupFormHandlers() {
    const form = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    
    // Real-time validation
    usernameInput.addEventListener('input', (e) => {
        const value = e.target.value;
        const valid = /^[a-zA-Z0-9_-]*$/.test(value);
        
        if (!valid && value) {
            usernameInput.setCustomValidity('Only letters, numbers, hyphens, and underscores allowed');
        } else {
            usernameInput.setCustomValidity('');
        }
    });
    
    // Form submission
    form.addEventListener('submit', handleSubmit);
}

/**
 * Handle form submission
 */
async function handleSubmit(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    
    if (!deviceFingerprint) {
        showAlert('Please wait for device fingerprinting to complete', 'error');
        return;
    }
    
    if (username.length < 3 || username.length > 50) {
        showAlert('Username must be 3-50 characters', 'error');
        return;
    }
    
    setLoading(true);
    
    // Try to login first
    let result = await attemptLogin(username);
    
    // If login fails, try registration
    if (!result.success) {
        if (result.error === 'User not found') {
            result = await attemptRegistration(username);
        } else if (result.error === 'Device already registered') {
            showAlert(`This device is already registered with username: ${result.existing_username}`, 'error');
            setLoading(false);
            return;
        } else if (result.error === 'Device fingerprint mismatch') {
            showAlert('This account was created on a different device', 'error');
            setLoading(false);
            return;
        }
    }
    
    setLoading(false);
    
    if (result.success) {
        // Store user data in session
        sessionStorage.setItem('userId', result.user_id);
        sessionStorage.setItem('username', result.username);
        
        showAlert('Success! Redirecting to game...', 'success');
        
        setTimeout(() => {
            window.location.href = 'game.html';
        }, 1000);
    } else {
        showAlert(result.error || 'An error occurred', 'error');
    }
}

/**
 * Attempt login
 */
async function attemptLogin(username) {
    try {
        const response = await fetch(API_BASE + 'login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                fingerprint: deviceFingerprint
            })
        });
        
        return await response.json();
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: 'Network error' };
    }
}

/**
 * Attempt registration
 */
async function attemptRegistration(username) {
    try {
        const response = await fetch(API_BASE + 'register.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                fingerprint: deviceFingerprint
            })
        });
        
        return await response.json();
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, error: 'Network error' };
    }
}

/**
 * Show alert message
 */
function showAlert(message, type = 'info') {
    const container = document.getElementById('alertContainer');
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    container.innerHTML = '';
    container.appendChild(alert);
    
    // Auto-hide after 5 seconds for non-error messages
    if (type !== 'error') {
        setTimeout(() => {
            alert.remove();
        }, 5000);
    }
}

/**
 * Set loading state
 */
function setLoading(loading) {
    const btn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const spinner = document.getElementById('btnSpinner');
    const usernameInput = document.getElementById('username');
    
    btn.disabled = loading;
    usernameInput.disabled = loading;
    
    if (loading) {
        btnText.textContent = 'Please wait...';
        spinner.classList.remove('hidden');
    } else {
        btnText.textContent = 'Enter Game';
        spinner.classList.add('hidden');
    }
}
