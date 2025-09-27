<?php
// Test prediction script to verify it works
header('Content-Type: text/plain');

echo "Testing prediction module...\n\n";

// Path to Python interpreter and script
$python = '/opt/lampp/htdocs/Rpos/venv/bin/python';
$script = '/opt/lampp/htdocs/Rpos/Retail-POS-system/ai_module/predict_json.py';

// Execute the prediction script
$cmd = escapeshellcmd("$python $script");
echo "Executing: $cmd\n\n";
$output = shell_exec($cmd);

// Display output
echo "Output:\n$output\n\n";

// Test JSON parsing
$data = json_decode($output, true);
if ($data === null) {
    echo "Error: Failed to parse JSON output\n";
} else {
    echo "Successfully parsed JSON output\n";
    echo "Start date: " . $data['start_date'] . "\n";
    echo "End date: " . $data['end_date'] . "\n";
    echo "Number of predictions: " . count($data['predictions']) . "\n";
    
    if (!empty($data['predictions'])) {
        echo "\nFirst prediction:\n";
        print_r($data['predictions'][0]);
    }
}

echo "\nTest complete.\n";
