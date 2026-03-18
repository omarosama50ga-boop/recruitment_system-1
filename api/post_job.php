<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'employer') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$title = $_POST['title'] ?? '';
$description = $_POST['description'] ?? '';
$requirements = $_POST['requirements'] ?? '';
$location = $_POST['location'] ?? '';
$deadline = $_POST['deadline'] ?? '';

if (empty($title) || empty($description) || empty($deadline)) {
    echo json_encode(['success' => false, 'message' => 'Title, description and deadline are required']);
    exit;
}

$stmt = $pdo->prepare("INSERT INTO jobs (employer_id, title, description, requirements, location, deadline) VALUES (?, ?, ?, ?, ?, ?)");
if ($stmt->execute([$_SESSION['user_id'], $title, $description, $requirements, $location, $deadline])) {
    echo json_encode(['success' => true, 'message' => 'Job posted successfully']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to post job']);
}
?>