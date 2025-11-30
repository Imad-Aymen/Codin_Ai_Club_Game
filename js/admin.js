const API_BASE = 'backend/api/';

// State
let leaderboardData = [];
let filteredData = [];
let sortConfig = {
    column: 'best_time',
    direction: 'asc'
};

/**
 * Initialize on page load
 */
document.addEventListener('DOMContentLoaded', () => {
    loadLeaderboard();
    setupEventListeners();
    
    // Auto-refresh every 30 seconds
    setInterval(loadLeaderboard, 30000);
});

/**
 * Load leaderboard data from API
 */
async function loadLeaderboard() {
    try {
        const response = await fetch(API_BASE + 'get-leaderboard.php');
        const data = await response.json();
        
        if (data.success) {
            leaderboardData = data.leaderboard;
            filteredData = [...leaderboardData];
            
            updateStats();
            applySortAndRender();
        } else {
            showError('Failed to load leaderboard');
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        showError('Network error');
    }
}

/**
 * Update statistics cards
 */
function updateStats() {
    const totalPlayers = leaderboardData.length;
    const totalGames = leaderboardData.reduce((sum, player) => sum + player.total_games, 0);
    
    // Find best time (lowest)
    let bestTime = null;
    leaderboardData.forEach(player => {
        if (player.best_time !== null) {
            if (bestTime === null || player.best_time < bestTime) {
                bestTime = player.best_time;
            }
        }
    });
    
    document.getElementById('totalPlayers').textContent = totalPlayers;
    document.getElementById('totalGames').textContent = totalGames;
    document.getElementById('bestTime').textContent = bestTime ? formatTime(bestTime) : '--:--';
}

/**
 * Apply sorting and render table
 */
function applySortAndRender() {
    // Sort data
    filteredData.sort((a, b) => {
        let aVal = a[sortConfig.column];
        let bVal = b[sortConfig.column];
        
        // Handle null values for best_time
        if (sortConfig.column === 'best_time') {
            if (aVal === null) return 1;
            if (bVal === null) return -1;
        }
        
        // Convert to numbers if numeric
        if (typeof aVal === 'string' && !isNaN(aVal)) {
            aVal = Number(aVal);
            bVal = Number(bVal);
        }
        
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });
    
    renderTable();
}

/**
 * Render leaderboard table
 */
function renderTable() {
    const tbody = document.getElementById('leaderboardBody');
    
    if (filteredData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No players found</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    
    filteredData.forEach((player, index) => {
        const row = document.createElement('tr');
        
        const rank = index + 1;
        let rankClass = 'rank-cell';
        if (rank === 1) rankClass += ' rank-1';
        else if (rank === 2) rankClass += ' rank-2';
        else if (rank === 3) rankClass += ' rank-3';
        
        const lastPlayed = player.last_played ? formatDate(player.last_played) : 'Never';
        const bestTimeDisplay = player.best_time !== null ? formatTime(player.best_time) : 'N/A';
        
        row.innerHTML = `
            <td class="${rankClass}">#${rank}</td>
            <td class="username-cell">${escapeHtml(player.username)}</td>
            <td class="time-cell">${bestTimeDisplay}</td>
            <td>${player.total_games} ${player.total_games === 1 ? 'game' : 'games'}</td>
            <td>${lastPlayed}</td>
        `;
        
        tbody.appendChild(row);
    });
}

/**
 * Handle search/filter
 */
function handleSearch(query) {
    const searchTerm = query.toLowerCase().trim();
    
    if (!searchTerm) {
        filteredData = [...leaderboardData];
    } else {
        filteredData = leaderboardData.filter(player => 
            player.username.toLowerCase().includes(searchTerm)
        );
    }
    
    applySortAndRender();
}

/**
 * Handle column sort
 */
function handleSort(column) {
    if (sortConfig.column === column) {
        // Toggle direction
        sortConfig.direction = sortConfig.direction === 'asc' ? 'desc' : 'asc';
    } else {
        // New column
        sortConfig.column = column;
        sortConfig.direction = column === 'best_time' ? 'asc' : 'desc';
    }
    
    updateSortIndicators();
    applySortAndRender();
}

/**
 * Update sort indicators in table headers
 */
function updateSortIndicators() {
    document.querySelectorAll('.leaderboard-table th').forEach(th => {
        th.classList.remove('sorted-asc', 'sorted-desc');
        
        if (th.dataset.sort === sortConfig.column) {
            th.classList.add(sortConfig.direction === 'asc' ? 'sorted-asc' : 'sorted-desc');
        }
    });
}

/**
 * Handle refresh button
 */
function handleRefresh() {
    const icon = document.getElementById('refreshIcon');
    icon.classList.add('spinning');
    
    loadLeaderboard().finally(() => {
        setTimeout(() => {
            icon.classList.remove('spinning');
        }, 500);
    });
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Search input
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', (e) => {
        handleSearch(e.target.value);
    });
    
    // Refresh button
    document.getElementById('refreshBtn').addEventListener('click', handleRefresh);
    
    // Sort headers
    document.querySelectorAll('.leaderboard-table th.sortable').forEach(th => {
        th.addEventListener('click', () => {
            handleSort(th.dataset.sort);
        });
    });
}

/**
 * Format time in seconds to MM:SS
 */
function formatTime(seconds) {
    if (seconds === null || seconds === undefined) {
        return 'N/A';
    }
    
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
}

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Show error message
 */
function showError(message) {
    const tbody = document.getElementById('leaderboardBody');
    tbody.innerHTML = `<tr><td colspan="5" class="empty-state" style="color: var(--error-color);">${message}</td></tr>`;
}
