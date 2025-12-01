<?php
require_once '../config.php';

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, ['error' => 'Only POST requests allowed'], 405);
}

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    sendResponse(false, ['error' => 'Not authenticated'], 401);
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['completion_time'])) {
    sendResponse(false, ['error' => 'Completion time required'], 400);
}

$completionTime = intval($input['completion_time']);
$userId = $_SESSION['user_id'];

// Validate completion time (should be positive and reasonable - less than 1 hour)
if ($completionTime <= 0 || $completionTime > 3600) {
    sendResponse(false, ['error' => 'Invalid completion time'], 400);
}

try {
    $pdo = getDBConnection();
    
    // Get current user data
    $stmt = $pdo->prepare("SELECT completion_time, total_games FROM users WHERE id = ?");
    $stmt->execute([$userId]);
    $user = $stmt->fetch();
    
    if (!$user) {
        sendResponse(false, ['error' => 'User not found'], 404);
    }
    
    $currentBestTime = $user['completion_time'];
    $isNewRecord = false;
    
    // Update user stats: increment total_games, update last_played
    // Only update completion_time if this is a new best (or first time)
    if ($currentBestTime === null || $completionTime < $currentBestTime) {
        $stmt = $pdo->prepare("
            UPDATE users 
            SET completion_time = ?, 
                total_games = total_games + 1,
                last_played = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        $stmt->execute([$completionTime, $userId]);
        $bestTime = $completionTime;
        $isNewRecord = true;
    } else {
        // Just increment game count and update last_played
        $stmt = $pdo->prepare("
            UPDATE users 
            SET total_games = total_games + 1,
                last_played = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        $stmt->execute([$userId]);
        $bestTime = $currentBestTime;
    }
    
    sendResponse(true, [
        'message' => 'Time saved successfully',
        'completion_time' => $completionTime,
        'best_time' => $bestTime,
        'is_new_record' => $isNewRecord,
        'total_games' => intval($user['total_games']) + 1
    ]);
    
} catch (PDOException $e) {
    sendResponse(false, ['error' => 'Database error: ' . $e->getMessage()], 500);
}
