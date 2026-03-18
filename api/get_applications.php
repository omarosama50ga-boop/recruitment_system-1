<?php
require_once 'config.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$role = $_SESSION['role'];
$user_id = $_SESSION['user_id'];

if ($role === 'employer') {
    // Employer wants applications for a specific job
    $job_id = $_GET['job_id'] ?? 0;
    if (!$job_id) {
        echo json_encode(['success' => false, 'message' => 'Job ID required']);
        exit;
    }
    // Verify job belongs to employer
    $stmt = $pdo->prepare("SELECT id FROM jobs WHERE id = ? AND employer_id = ?");
    $stmt->execute([$job_id, $user_id]);
    if (!$stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Unauthorized']);
        exit;
    }
    $stmt = $pdo->prepare("SELECT applications.*, users.name, users.email FROM applications JOIN users ON applications.user_id = users.id WHERE job_id = ? ORDER BY applied_at DESC");
    $stmt->execute([$job_id]);
    $apps = $stmt->fetchAll(PDO::FETCH_ASSOC);
} else {
    // Jobseeker wants his applications
    $stmt = $pdo->prepare("SELECT applications.*, jobs.title AS job_title, users.name AS employer_name FROM applications JOIN jobs ON applications.job_id = jobs.id JOIN users ON jobs.employer_id = users.id WHERE applications.user_id = ? ORDER BY applied_at DESC");
    $stmt->execute([$user_id]);
    $apps = $stmt->fetchAll(PDO::FETCH_ASSOC);
}

echo json_encode(['success' => true, 'applications' => $apps, 'role' => $role]);
?>