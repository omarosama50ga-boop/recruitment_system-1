<?php
require_once 'config.php';

$stmt = $pdo->query("SELECT jobs.*, users.name AS employer_name FROM jobs JOIN users ON jobs.employer_id = users.id ORDER BY posted_at DESC");
$jobs = $stmt->fetchAll(PDO::FETCH_ASSOC);
echo json_encode(['success' => true, 'jobs' => $jobs]);
?>