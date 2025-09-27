<?php
// Test script for settings functionality
session_start();

// Simulate admin login
$_SESSION['user_id'] = 1;
$_SESSION['role'] = 'admin';
$_SESSION['full_name'] = 'Admin User';

// Redirect to settings page
header('Location: /Rpos/Retail-POS-system/admin/settings.php');
exit;
