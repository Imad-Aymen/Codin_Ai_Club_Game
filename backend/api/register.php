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

// Validate username
if (strlen($username) < 3 || strlen($username) > 50) {
    sendResponse(false, ['error' => 'Username must be 3-50 characters'], 400);
}

if (!preg_match('/^[a-zA-Z0-9_-]+$/', $username)) {
    sendResponse(false, ['error' => 'Username can only contain letters, numbers, hyphens, and underscores'], 400);
}

try {
    $pdo = getDBConnection();
    
    // Check if device fingerprint already exists
    $stmt = $pdo->prepare("SELECT id, username FROM users WHERE device_fingerprint = ?");
    $stmt->execute([$fingerprint]);
    $existingUser = $stmt->fetch();
    
    if ($existingUser) {
        sendResponse(false, [
            'error' => 'Device already registered',
            'existing_username' => $existingUser['username']
        ], 409);
    }
    
    // Check if username is taken
    $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
    $stmt->execute([$username]);
    if ($stmt->fetch()) {
        sendResponse(false, ['error' => 'Username already taken'], 409);
    }
    
    // Create new user
    $stmt = $pdo->prepare("INSERT INTO users (username, device_fingerprint) VALUES (?, ?)");
    $stmt->execute([$username, $fingerprint]);
    $userId = $pdo->lastInsertId();
    
    // Set session
    $_SESSION['user_id'] = $userId;
    $_SESSION['username'] = $username;
    
    sendResponse(true, [
        'user_id' => $userId,
        'username' => $username,
        'message' => 'Registration successful'
    ], 201);
    
} catch (PDOException $e) {
    sendResponse(false, ['error' => 'Database error: ' . $e->getMessage()], 500);
}
