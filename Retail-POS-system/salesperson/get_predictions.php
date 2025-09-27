<?php
session_start();
require_once '../config/database.php';

// Only allow salesperson or admin
if (!isset($_SESSION['user_id']) || ($_SESSION['role'] !== 'salesperson' && $_SESSION['role'] !== 'admin')) {
    http_response_code(403);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

// Load Python paths from config
$python_config_path = '../config/python_paths.json';
if (file_exists($python_config_path)) {
    $python_config = json_decode(file_get_contents($python_config_path), true);
    $python = $python_config['python_interpreter'];
    $script = $python_config['ai_module_path'] . '\\predict_json.py';
} else {
    // Fallback to default paths
    $python = 'python';  // Use system Python
    $script = 'c:\\xampp\\htdocs\\Rpos\\Retail-POS-system\\ai_module\\predict_json.py';
}

// Get salesperson ID if the role is salesperson
$salesperson_id_arg = "";
if ($_SESSION['role'] === 'salesperson') {
    $salesperson_id_arg = escapeshellarg($_SESSION['user_id']);
}

// Check if Python script exists
if (!file_exists($script)) {
    error_log("Python script not found at: $script");
    http_response_code(500);
    echo json_encode(['error' => 'Python script not found', 'path' => $script]);
    exit;
}

try {
    // Execute Python script with proper error handling
    $descriptorspec = [
        0 => ["pipe", "r"],  // stdin
        1 => ["pipe", "w"],  // stdout
        2 => ["pipe", "w"]   // stderr
    ];
    
    // Append salesperson_id argument if available
    $command = "$python $script";
    if (!empty($salesperson_id_arg)) {
        $command .= " --salesperson_id " . $salesperson_id_arg;
    }
    
    $process = proc_open($command, $descriptorspec, $pipes);
    
    if (is_resource($process)) {
        // Get output and errors
        $output = stream_get_contents($pipes[1]);
        $error = stream_get_contents($pipes[2]);
        
        // Close pipes
        fclose($pipes[0]);
        fclose($pipes[1]);
        fclose($pipes[2]);
        
        // Get process exit code
        $exit_code = proc_close($process);
        
        // Handle errors
        if ($exit_code !== 0) {
            error_log("Python script execution failed with code $exit_code: $error");
            http_response_code(500);
            echo json_encode([
                'error' => 'Failed to generate predictions',
                'exit_code' => $exit_code,
                'message' => $error
            ]);
            exit;
        }
        
        // Handle empty output
        if (empty($output)) {
            http_response_code(500);
            echo json_encode(['error' => 'Empty prediction output', 'stderr' => $error]);
            exit;
        }
        
        // Validate JSON output
        $json_data = json_decode($output, true);
        if (json_last_error() !== JSON_ERROR_NONE) {
            error_log("Invalid JSON output from Python script: " . json_last_error_msg());
            http_response_code(500);
            echo json_encode([
                'error' => 'Invalid prediction data format',
                'json_error' => json_last_error_msg(),
                'raw_output' => substr($output, 0, 1000) // Show first 1000 chars
            ]);
            exit;
        }
        
        // Return valid JSON
        header('Content-Type: application/json');
        echo $output;
    } else {
        throw new Exception("Failed to start process");
    }
} catch (Exception $e) {
    error_log("Error running predictions: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Failed to run prediction script', 'message' => $e->getMessage()]);
    exit;
}
