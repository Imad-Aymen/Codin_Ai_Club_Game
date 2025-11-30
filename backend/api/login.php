<?php
require_once '../config.php';

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, ['error' => 'Only POST requests allowed'], 405);
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['username']) || !isset($input['fingerprint'])) {
    sendResponse(false, ['error' => 'Username and fingerprint required'], 400);
}

$username = trim($input['username']);
$fingerprint = trim($input['fingerprint']);

try {
    $pdo = getDBConnection();
    
    // Find user by username
    $stmt = $pdo->prepare("SELECT id, username, device_fingerprint FROM users WHERE username = ?");
    $stmt->execute([$username]);
    $user = $stmt->fetch();
    
    if (!$user) {
        sendResponse(false, ['error' => 'User not found'], 404);
    }
    
    // Verify device fingerprint matches
    if ($user['device_fingerprint'] !== $fingerprint) {
        sendResponse(false, [
            'error' => 'Device fingerprint mismatch',
            'message' => 'This account was created on a different device'
        ], 403);
    }
    
    // Set session
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['username'] = $user['username'];
    
    sendResponse(true, [
        'user_id' => $user['id'],
        'username' => $user['username'],
        'message' => 'Login successful'
    ]);
    
} catch (PDOException $e) {
    sendResponse(false, ['error' => 'Database error: ' . $e->getMessage()], 500);
}
