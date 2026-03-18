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

$application_id = $_POST['application_id'] ?? 0;
$status = $_POST['status'] ?? '';

$allowed = ['pending', 'reviewed', 'accepted', 'rejected'];
if (!$application_id || !in_array($status, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Invalid data']);
    exit;
}

// Verify application belongs to a job of this employer
$stmt = $pdo->prepare("SELECT jobs.employer_id FROM applications JOIN jobs ON applications.job_id = jobs.id WHERE applications.id = ?");
$stmt->execute([$application_id]);
$result = $stmt->fetch();
if (!$result || $result['employer_id'] != $_SESSION['user_id']) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$update = $pdo->prepare("UPDATE applications SET status = ? WHERE id = ?");
if ($update->execute([$status, $application_id])) {
    echo json_encode(['success' => true, 'message' => 'Status updated']);
} else {
    echo json_encode(['success' => false, 'message' => 'Update failed']);
}
?>