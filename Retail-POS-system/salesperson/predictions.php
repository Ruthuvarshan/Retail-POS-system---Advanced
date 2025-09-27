<?php
session_start();
require '../config/database.php';
require '../includes/header/header.php'; // Ensure this path is correct

if (!isset($_SESSION['user_id']) || $_SESSION['role'] !== 'salesperson') {
    header('Location: ../public/index.php');
    exit;
}

$conn = getConnection();
$salesperson_id = $_SESSION['user_id'];
$salesperson_name = $_SESSION['full_name'];

// HTML and JavaScript for displaying predictions will go here
// This will be adapted from the admin's report page and the previous salesperson dashboard
?>

<div class="container-fluid">
    <div class="welcome-banner">
        <div class="welcome-message">
            <h2>Sales Predictions for <?php echo $salesperson_name; ?></h2>
            <p><?php echo date('l, F d, Y'); ?></p>
        </div>
    </div>

    <!-- Sales Predictions (e.g., next 7 days) -->
    <div class="row mt-4">
        <div class="col-12">
            <div class="card">
                <div class="card-header">
                    <h3><i class="fas fa-chart-line"></i> Sales Predictions (Next 7 Days)</h3>
                </div>
                <div class="card-content">
                    <canvas id="predictionChart" height="100"></canvas>
                    <table class="table table-striped mt-3" id="predictionTable">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Day</th>
                                <th>Predicted Sales (₹)</th>
                                <th>Confidence</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- Prediction data will be loaded here by JavaScript -->
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- Custom Date Range Prediction -->
    <div class="row mt-4">
        <div class="col-12">
            <div class="card">
                <div class="card-header">
                    <h3><i class="fas fa-calendar-alt"></i> Custom Date Range Prediction</h3>
                </div>
                <div class="card-content">
                    <div class="row mb-3">
                        <div class="col-md-4">
                            <label for="startDate">Start Date</label>
                            <input type="date" id="startDate" class="form-control">
                        </div>
                        <div class="col-md-4">
                            <label for="endDate">End Date</label>
                            <input type="date" id="endDate" class="form-control">
                        </div>
                        <div class="col-md-4">
                            <label>&nbsp;</label><br>
                            <button id="generateCustomPrediction" class="btn btn-primary">Generate Prediction</button>
                        </div>
                    </div>
                    <div id="customPredictionResult" class="mt-3">
                        <canvas id="customPredictionChart" height="80"></canvas>
                        <table class="table table-striped mt-3" id="customPredictionTable">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Day</th>
                                    <th>Predicted Sales (₹)</th>
                                    <th>Confidence</th>
                                </tr>
                            </thead>
                            <tbody id="customPredictionTableBody">
                                <!-- Custom prediction data will be loaded here -->
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Chart.js from CDN -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@3.9.1/dist/chart.min.js"></script>
<script>
document.addEventListener('DOMContentLoaded', function() {
    let predictionChartInstance = null;
    let customPredictionChartInstance = null;

    // Fetch and display standard predictions (e.g., next 7 days)
    fetch('get_predictions.php') // This script should be aware of the salesperson context if needed
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error('Error fetching predictions:', data.error);
                document.querySelector('#predictionTable tbody').innerHTML = `<tr><td colspan="4">Error loading predictions: ${data.error}</td></tr>`;
                return;
            }
            const predictions = data.predictions || [];
            if (predictions.length === 0) {
                document.querySelector('#predictionTable tbody').innerHTML = '<tr><td colspan="4">No prediction data available.</td></tr>';
                return;
            }

            const labels = predictions.map(p => p.date);
            const values = predictions.map(p => parseFloat(p.total_sales));

            const ctx = document.getElementById('predictionChart').getContext('2d');
            if (predictionChartInstance) {
                predictionChartInstance.destroy();
            }
            predictionChartInstance = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Predicted Sales',
                        data: values,
                        borderColor: '#4e73df',
                        backgroundColor: 'rgba(78, 115, 223, 0.1)',
                        fill: true,
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: { beginAtZero: true, title: { display: true, text: 'Predicted Amount (₹)' } }
                    }
                }
            });

            const tbody = document.querySelector('#predictionTable tbody');
            tbody.innerHTML = '';
            predictions.forEach(prediction => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${prediction.date}</td>
                    <td>${prediction.day}</td>
                    <td>₹${parseFloat(prediction.total_sales).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td>${prediction.confidence}%</td>
                `;
                tbody.appendChild(row);
            });
        })
        .catch(error => {
            console.error('Error fetching predictions:', error);
            document.querySelector('#predictionTable tbody').innerHTML = `<tr><td colspan="4">Error loading predictions. Check console.</td></tr>`;
        });

    // Handle custom predictions
    document.getElementById('generateCustomPrediction').addEventListener('click', function() {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;

        if (!startDate || !endDate) {
            alert('Please select both start and end dates.');
            return;
        }
        
        // Note: get_custom_prediction.php might need adjustment if it's not salesperson-specific
        fetch(`get_custom_prediction.php?start=${startDate}&end=${endDate}`)
            .then(response => response.json())
            .then(data => {
                if (data.error) {
                    console.error('Error fetching custom predictions:', data.error);
                    document.getElementById('customPredictionTableBody').innerHTML = `<tr><td colspan="4">Error loading custom predictions: ${data.error}</td></tr>`;
                    return;
                }
                const predictions = data.predictions || [];
                if (predictions.length === 0) {
                    document.getElementById('customPredictionTableBody').innerHTML = '<tr><td colspan="4">No custom prediction data available for the selected range.</td></tr>';
                    if(customPredictionChartInstance) customPredictionChartInstance.destroy(); // Clear previous chart
                    document.getElementById('customPredictionChart').style.display = 'none';
                    return;
                }
                 document.getElementById('customPredictionChart').style.display = 'block';

                const labels = predictions.map(p => p.date);
                const values = predictions.map(p => parseFloat(p.total_sales));

                const ctx = document.getElementById('customPredictionChart').getContext('2d');
                if (customPredictionChartInstance) {
                    customPredictionChartInstance.destroy();
                }
                customPredictionChartInstance = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: labels,
                        datasets: [{
                            label: 'Custom Predicted Sales',
                            data: values,
                            borderColor: '#1cc88a',
                            backgroundColor: 'rgba(28, 200, 138, 0.1)',
                            fill: true,
                            tension: 0.3
                        }]
                    },
                    options: {
                        responsive: true,
                        scales: {
                            y: { beginAtZero: true, title: { display: true, text: 'Predicted Amount (₹)' } }
                        }
                    }
                });

                const tbody = document.getElementById('customPredictionTableBody');
                tbody.innerHTML = '';
                predictions.forEach(prediction => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${prediction.date}</td>
                        <td>${prediction.day}</td>
                        <td>₹${parseFloat(prediction.total_sales).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td>${prediction.confidence}%</td>
                    `;
                    tbody.appendChild(row);
                });
            })
            .catch(error => {
                console.error('Error fetching custom predictions:', error);
                document.getElementById('customPredictionTableBody').innerHTML = `<tr><td colspan="4">Error loading custom predictions. Check console.</td></tr>`;
            });
    });
});
</script>

<?php
require '../includes/footer/footer.php'; // Ensure this path is correct
?>
