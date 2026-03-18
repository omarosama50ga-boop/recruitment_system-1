<?php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'jobseeker') {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$job_id = $_POST['job_id'] ?? 0;
$application_text = $_POST['application_text'] ?? '';

if (!$job_id || empty($application_text)) {
    echo json_encode(['success' => false, 'message' => 'Job ID and application text are required']);
    exit;
}

// Check if already applied
$check = $pdo->prepare("SELECT id FROM applications WHERE job_id = ? AND user_id = ?");
$check->execute([$job_id, $_SESSION['user_id']]);
if ($check->rowCount() > 0) {
    echo json_encode(['success' => false, 'message' => 'You have already applied for this job']);
    exit;
}

$stmt = $pdo->prepare("INSERT INTO applications (job_id, user_id, application_text) VALUES (?, ?, ?)");
if ($stmt->execute([$job_id, $_SESSION['user_id'], $application_text])) {
    echo json_encode(['success' => true, 'message' => 'Application submitted successfully']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to submit application']);
}
?>