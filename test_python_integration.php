<?php
// Test script to verify PHP can run the Python prediction script
$config_path = __DIR__ . '/Retail-POS-system/config/python_paths.json';

if (!file_exists($config_path)) {
    die("Python config file not found at: $config_path");
}

// Load configuration
$python_config = json_decode(file_get_contents($config_path), true);
$python = $python_config['python_interpreter'];
$script = $python_config['ai_module_path'] . '\\predict_json.py';

echo "Using Python interpreter: $python\n";
echo "Using script: $script\n\n";

// Build command
$cmd = escapeshellcmd("$python $script") . " --start 2025-05-28 --end 2025-05-30";

// Run with proper error handling
$descriptorspec = [
    0 => ["pipe", "r"],  // stdin
    1 => ["pipe", "w"],  // stdout
    2 => ["pipe", "w"]   // stderr
];

$process = proc_open($cmd, $descriptorspec, $pipes);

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
    
    // Show results
    if ($exit_code !== 0) {
        echo "ERROR: Python script execution failed with code $exit_code\n";
        echo "Error message: $error\n";
    } else {
        echo "SUCCESS: Python script executed successfully!\n";
        $json_data = json_decode($output, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            echo "Valid JSON received: " . substr($output, 0, 100) . "...\n";
            echo "Prediction summary: {$json_data['summary']['total_predicted_sales']} sales, ";
            echo "{$json_data['summary']['total_predicted_profit']} profit, ";
            echo "{$json_data['metadata']['date_range']}.\n";
        } else {
            echo "Invalid JSON: " . json_last_error_msg() . "\n";
        }
    }
} else {
    echo "Failed to start Python process";
}
