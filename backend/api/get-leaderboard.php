<?php
require_once '../config.php';

// Only accept GET requests
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendResponse(false, ['error' => 'Only GET requests allowed'], 405);
}

try {
    $pdo = getDBConnection();
    
    // Get leaderboard directly from users table
    // Only show users who have completed at least one game (completion_time IS NOT NULL)
    // Order by best time (ascending)
    $stmt = $pdo->query("
        SELECT 
            id,
            username,
            completion_time as best_time,
            total_games,
            last_played,
            created_at
        FROM users 
        WHERE completion_time IS NOT NULL
        ORDER BY completion_time ASC, created_at ASC
        LIMIT 100
    ");
    $leaderboard = $stmt->fetchAll();
    
    // Format times for display
    foreach ($leaderboard as &$entry) {
        $entry['best_time_formatted'] = formatTime($entry['best_time']);
        $entry['total_games'] = intval($entry['total_games']);
        $entry['rank'] = 0; // Will be set below
    }
    
    // Add rank numbers
    for ($i = 0; $i < count($leaderboard); $i++) {
        $leaderboard[$i]['rank'] = $i + 1;
    }
    
    sendResponse(true, [
        'leaderboard' => $leaderboard,
        'total_users' => count($leaderboard)
    ]);
    
} catch (PDOException $e) {
    sendResponse(false, ['error' => 'Database error: ' . $e->getMessage()], 500);
}

// Helper function to format time
function formatTime($seconds) {
    if ($seconds === null) {
        return 'N/A';
    }
    
    $minutes = floor($seconds / 60);
    $secs = $seconds % 60;
    
    if ($minutes > 0) {
        return sprintf('%d:%02d', $minutes, $secs);
    }
    return $seconds . 's';
}
