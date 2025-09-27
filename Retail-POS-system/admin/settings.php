<?php
// Start session and include database connection
session_start();
require_once '../config/database.php';

// Check if user is logged in and is an admin
if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'admin') {
    header('Location: ../public/index.php');
    exit;
}

// Get database connection
$conn = getConnection();

// Process form submission
$message = '';
$messageType = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Validate and sanitize inputs
    $companyName = isset($_POST['company_name']) ? mysqli_real_escape_string($conn, $_POST['company_name']) : '';
    $currency = isset($_POST['currency']) ? mysqli_real_escape_string($conn, $_POST['currency']) : '$';
    $taxRate = isset($_POST['tax_rate']) ? (float)$_POST['tax_rate'] : 0;
    $lowStockThreshold = isset($_POST['low_stock_threshold']) ? (int)$_POST['low_stock_threshold'] : 10;
    $receiptFooter = isset($_POST['receipt_footer']) ? mysqli_real_escape_string($conn, $_POST['receipt_footer']) : '';
    
    // Update settings in database
    $settings = [
        'company_name' => $companyName,
        'currency' => $currency,
        'tax_rate' => $taxRate,
        'low_stock_threshold' => $lowStockThreshold,
        'receipt_footer' => $receiptFooter
    ];
    
    // Begin transaction
    mysqli_begin_transaction($conn);
    
    try {
        foreach ($settings as $key => $value) {
            $updateQuery = "UPDATE settings SET setting_value = ? WHERE setting_key = ?";
            $stmt = mysqli_prepare($conn, $updateQuery);
            mysqli_stmt_bind_param($stmt, "ss", $value, $key);
            mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);
        }
        
        mysqli_commit($conn);
        $message = "Settings updated successfully!";
        $messageType = "success";
    } catch (Exception $e) {
        mysqli_rollback($conn);
        $message = "Error updating settings: " . $e->getMessage();
        $messageType = "danger";
    }
}

// Get current settings
$settingsQuery = "SELECT setting_key, setting_value FROM settings WHERE setting_key IN ('company_name', 'currency', 'tax_rate', 'low_stock_threshold', 'receipt_footer')";
$result = mysqli_query($conn, $settingsQuery);

$settings = [];
if ($result) {
    while ($row = mysqli_fetch_assoc($result)) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }
    mysqli_free_result($result);
}

include '../includes/header/header.php';
?>

<div class="container">
    <?php if ($message): ?>
    <div class="alert alert-<?php echo $messageType; ?> alert-dismissible fade show" role="alert">
        <?php echo $message; ?>
        <button type="button" class="close" data-dismiss="alert" aria-label="Close">
            <span aria-hidden="true">&times;</span>
        </button>
    </div>
    <?php endif; ?>
    
    <div class="card mb-4">
        <div class="card-header">
            <h5 class="mb-0"><i class="fas fa-cog"></i> System Settings</h5>
        </div>
        <div class="card-body">
            <form action="settings.php" method="post">
                <div class="form-group row">
                    <label for="company_name" class="col-sm-3 col-form-label">Company Name</label>
                    <div class="col-sm-9">
                        <input type="text" class="form-control" id="company_name" name="company_name" 
                            value="<?php echo isset($settings['company_name']) ? htmlspecialchars($settings['company_name']) : ''; ?>" required>
                    </div>
                </div>
                
                <div class="form-group row">
                    <label for="currency" class="col-sm-3 col-form-label">Currency Symbol</label>
                    <div class="col-sm-9">
                        <input type="text" class="form-control" id="currency" name="currency" 
                            value="<?php echo isset($settings['currency']) ? htmlspecialchars($settings['currency']) : '$'; ?>" required>
                    </div>
                </div>
                
                <div class="form-group row">
                    <label for="tax_rate" class="col-sm-3 col-form-label">Tax Rate (%)</label>
                    <div class="col-sm-9">
                        <input type="number" class="form-control" id="tax_rate" name="tax_rate" min="0" max="100" step="0.01"
                            value="<?php echo isset($settings['tax_rate']) ? htmlspecialchars($settings['tax_rate']) : '0'; ?>" required>
                    </div>
                </div>
                
                <div class="form-group row">
                    <label for="low_stock_threshold" class="col-sm-3 col-form-label">Low Stock Threshold</label>
                    <div class="col-sm-9">
                        <input type="number" class="form-control" id="low_stock_threshold" name="low_stock_threshold" min="1" 
                            value="<?php echo isset($settings['low_stock_threshold']) ? htmlspecialchars($settings['low_stock_threshold']) : '10'; ?>" required>
                    </div>
                </div>
                
                <div class="form-group row">
                    <label for="receipt_footer" class="col-sm-3 col-form-label">Receipt Footer</label>
                    <div class="col-sm-9">
                        <textarea class="form-control" id="receipt_footer" name="receipt_footer" rows="3"><?php echo isset($settings['receipt_footer']) ? htmlspecialchars($settings['receipt_footer']) : ''; ?></textarea>
                    </div>
                </div>
                
                <div class="form-group row">
                    <div class="col-sm-9 offset-sm-3">
                        <button type="submit" class="btn btn-primary">Save Settings</button>
                    </div>
                </div>
            </form>
        </div>
    </div>
</div>

<?php include '../includes/footer/footer.php'; ?>