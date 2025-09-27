<?php
// Start session
session_start();

// If user is already logged in, redirect to the appropriate dashboard
if (isset($_SESSION['user_id'])) {
    if ($_SESSION['role'] === 'admin') {
        header('Location: ../admin/dashboard.php');
    } elseif ($_SESSION['role'] === 'salesperson') {
        header('Location: ../salesperson/dashboard.php');
    } elseif ($_SESSION['role'] === 'stock_manager') {
        header('Location: ../stock_manager/dashboard.php');
    }
    exit;
}

// Process login request
$error_message = "";
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require_once '../config/database.php';
    $conn = getConnection();
    
    // Sanitize inputs
    $username = sanitizeInput($_POST['username'], $conn);
    $password = $_POST['password']; // We'll verify the password directly against database
    
    // Query to get user data
    $query = "SELECT user_id, username, full_name, role, status, password FROM users WHERE username = ? AND status = 'active'";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 1) {
        $user = $result->fetch_assoc();
        
        // Verify password - temporarily using direct comparison since we need to migrate to hashed passwords
        if ($password == $user['password']) {
        
        // Set session variables
        $_SESSION['user_id'] = $user['user_id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['full_name'] = $user['full_name'];
        $_SESSION['role'] = $user['role'];
        
        // Update last login time
        $update_query = "UPDATE users SET last_login = NOW() WHERE user_id = ?";
        $update_stmt = $conn->prepare($update_query);
        $update_stmt->bind_param("i", $user['user_id']);
        $update_stmt->execute();
        $update_stmt->close();
        
        // Redirect to appropriate dashboard based on role
        if ($user['role'] === 'admin') {
            header('Location: ../admin/dashboard.php');
        } elseif ($user['role'] === 'salesperson') {
            header('Location: ../salesperson/dashboard.php');
        } elseif ($user['role'] === 'stock_manager') {
            header('Location: ../stock_manager/dashboard.php');
        }
        exit;
        } else {
            $error_message = "Invalid password. Please try again.";
        }
    } else {
        $error_message = "Invalid username or password. Please try again.";
    }
    
    // Close the database connection
    mysqli_close($conn);
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Retail POS - Login</title>
    <link rel="stylesheet" href="/dbms_project/assets/css/style.css">
    <!-- Font Awesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css">
</head>
<body class="login-page">
    <!-- Interactive Background Elements -->
    <div id="interactive-background-container">
        <!-- Orbs will be added here by JS -->
    </div>
    <div class="grid-overlay"></div>
    <div class="noise-texture"></div>
    <canvas id="particle-canvas"></canvas>
    <!-- End Interactive Background Elements -->

    <div class="login-container">
        <div class="login-header">
            <h1>Retail POS System</h1>
            <p>Enter your credentials to access the system</p>
        </div>
        
        <?php if (!empty($error_message)): ?>
            <div class="alert alert-danger">
                <?php echo $error_message; ?>
            </div>
        <?php endif; ?>
        
        <form class="login-form" action="index.php" method="post">
            <div class="form-group">
                <label for="username"><i class="fas fa-user"></i> Username</label>
                <input type="text" id="username" name="username" required>
            </div>
            
            <div class="form-group">
                <label for="password"><i class="fas fa-lock"></i> Password</label>
                <input type="password" id="password" name="password" required>
            </div>
            
            <div class="form-actions">
                <button type="submit" class="btn btn-primary btn-block">
                    <i class="fas fa-sign-in-alt"></i> Login
                </button>
            </div>
        </form>
        
        <div class="login-footer">
            <p>&copy; <?php echo date('Y'); ?> Retail POS System. All rights reserved.</p>
        </div>
    </div>

    <style>
        /* Base styles from Next.js globals.css */
        :root {
          --background: #06071b; /* Dark background */
          --foreground: #ffffff; /* Light text */
        }

        /* Interactive Background Styles */
        #interactive-background-container {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
            z-index: -1; /* Ensure it's behind the login form */
        }

        body.login-page {
            /* Replace existing gradient with the one from Next.js */
            background: linear-gradient(180deg, #0b132b, #1c2541, #3a506b); /* Adjusted gradient */
            height: 100vh;
            margin: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            color: var(--foreground); /* Use foreground color */
            overflow: hidden; /* Prevent scrollbars from background */
            position: relative; /* Needed for z-index */
        }

        /* Remove the old gradient animation */
        /* @keyframes gradientBG { ... } */

        .orb {
            position: absolute;
            border-radius: 50%; /* Changed from rounded-full */
            filter: blur(60px); /* Increased blur */
            transition: transform 0.5s ease-out, left 1s linear, top 1s linear; /* Smooth transitions */
            will-change: transform, left, top; /* Performance hint */
        }

        .grid-overlay {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            background-image: linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
            background-size: 40px 40px;
            opacity: 0.5;
            z-index: -1;
        }

        .noise-texture {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
            opacity: 0.05; /* Subtle noise */
            z-index: -1;
            pointer-events: none;
        }

        #particle-canvas {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            z-index: -1;
            pointer-events: none;
        }

        /* Ensure login container is above the background */
        .login-container {
            width: 400px;
            background-color: rgba(255, 255, 255, 0.1); /* More transparent */
            border-radius: 10px;
            box-shadow: 0 5px 30px rgba(0, 0, 0, 0.3);
            padding: 40px;
            backdrop-filter: blur(15px); /* Increased blur */
            border: 1px solid rgba(255, 255, 255, 0.1); /* Subtle border */
            transform: translateY(0);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            z-index: 1; /* Make sure it's above the background */
            color: #f0f0f0; /* Lighter text for contrast */
        }

        .login-container:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
        }

        .login-header h1 {
            font-size: 28px;
            color: #ffffff; /* White heading */
            margin-bottom: 10px;
            font-weight: 700;
            letter-spacing: 0.5px;
            text-shadow: 1px 1px 3px rgba(0,0,0,0.3); /* Enhanced shadow */
        }

        .login-header p {
            color: #cccccc; /* Lighter paragraph text */
            margin: 0;
            font-size: 16px;
            letter-spacing: 0.3px;
        }

        .form-group label {
            display: block;
            margin-bottom: 8px; /* Slightly more space */
            color: #cccccc; /* Lighter label text */
            font-weight: 500;
        }

        .form-group input {
            width: 100%;
            padding: 12px; /* Slightly larger padding */
            border: 1px solid rgba(255, 255, 255, 0.2); /* Lighter border */
            border-radius: 5px; /* Slightly more rounded */
            font-size: 16px;
            background-color: rgba(255, 255, 255, 0.05); /* Darker input background */
            color: #ffffff; /* White input text */
            transition: all 0.3s ease;
        }
        .form-group input::placeholder { /* Style placeholder text */
            color: #aaaaaa;
        }

        .form-group input:focus {
            border-color: rgba(99, 102, 241, 0.7); /* Indigo focus border */
            outline: none;
            box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2); /* Indigo focus glow */
            background-color: rgba(255, 255, 255, 0.1);
        }

        .form-actions {
            margin-top: 30px;
        }

        .btn.btn-primary.btn-block {
            background-color: #6366f1; /* Indigo button */
            border: none;
            color: white;
            padding: 12px 0;
            font-size: 16px;
            font-weight: 600;
            border-radius: 5px;
            cursor: pointer;
            transition: background-color 0.3s ease, transform 0.2s ease, box-shadow 0.3s ease;
            width: 100%; /* Ensure button takes full width */
            display: flex; /* Align icon and text */
            align-items: center;
            justify-content: center;
            gap: 8px; /* Space between icon and text */
            text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
        }

        .btn.btn-primary.btn-block:hover {
            background-color: #4f46e5; /* Darker indigo on hover */
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);
        }

        .alert.alert-danger {
            background-color: rgba(239, 68, 68, 0.1); /* Red background with transparency */
            color: #f87171; /* Lighter red text */
            border: 1px solid rgba(239, 68, 68, 0.3);
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
            text-align: center;
        }

        .login-footer {
            text-align: center;
            margin-top: 30px;
            color: #aaaaaa; /* Lighter footer text */
            font-size: 14px;
        }

        /* Font Awesome icons */
        .fas {
            margin-right: 5px;
        }
    </style>

    <script>
      document.addEventListener('DOMContentLoaded', () => {
        const backgroundContainer = document.getElementById('interactive-background-container');
        const canvas = document.getElementById('particle-canvas');
        const ctx = canvas.getContext('2d');

        let mousePosition = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        let orbs = [];
        let particles = [];

        const colors = [
          'rgba(79, 70, 229, 0.3)',  // indigo
          'rgba(67, 56, 202, 0.3)',  // deeper indigo
          'rgba(99, 102, 241, 0.3)', // lighter indigo
          'rgba(129, 140, 248, 0.2)', // very light indigo
          'rgba(139, 92, 246, 0.3)',  // purple
        ];

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        function createOrbs() {
            orbs = []; // Clear existing orbs if any
            backgroundContainer.innerHTML = ''; // Clear existing orb elements
            const numOrbs = 15;
            for (let i = 0; i < numOrbs; i++) {
                const size = Math.random() * 250 + 50;
                const orbData = {
                    id: i,
                    x: Math.random() * window.innerWidth,
                    y: Math.random() * window.innerHeight,
                    size: size,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    speed: Math.random() * 0.5 + 0.1,
                    element: document.createElement('div')
                };
                orbData.element.className = 'orb';
                orbData.element.style.width = `${size}px`;
                orbData.element.style.height = `${size}px`;
                orbData.element.style.background = orbData.color;
                orbData.element.style.left = `${orbData.x - size / 2}px`;
                orbData.element.style.top = `${orbData.y - size / 2}px`;
                backgroundContainer.appendChild(orbData.element);
                orbs.push(orbData);
            }
        }

        function createParticles() {
            particles = [];
            const numParticles = 100;
            for (let i = 0; i < numParticles; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    size: Math.random() * 1.5 + 0.5,
                    color: 'rgba(255, 255, 255, 0.5)'
                });
            }
        }

        function handleMouseMove(e) {
            mousePosition.x = e.clientX;
            mousePosition.y = e.clientY;
        }

        function animate() {
            // Animate Orbs
            orbs.forEach(orb => {
                const dx = (mousePosition.x - orb.x) * 0.002; // Slower reaction to mouse
                const dy = (mousePosition.y - orb.y) * 0.002;

                const timeFactor = Date.now() * 0.0005 * orb.speed; // Slower oscillation
                const naturalX = Math.sin(timeFactor) * 0.3;
                const naturalY = Math.cos(timeFactor) * 0.3;

                orb.x += dx + naturalX;
                orb.y += dy + naturalY;

                // Keep orbs loosely within bounds + wrap around
                const buffer = orb.size; // Use orb size as buffer
                if (orb.x < -buffer) orb.x = window.innerWidth + buffer;
                if (orb.x > window.innerWidth + buffer) orb.x = -buffer;
                if (orb.y < -buffer) orb.y = window.innerHeight + buffer;
                if (orb.y > window.innerHeight + buffer) orb.y = -buffer;

                orb.element.style.left = `${orb.x - orb.size / 2}px`;
                orb.element.style.top = `${orb.y - orb.size / 2}px`;
                orb.element.style.transform = `scale(${1 + Math.sin(timeFactor * 2) * 0.03})`; // Subtle pulsing
            });

            // Animate Particles
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;

                // Bounce off edges
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                // Draw particle
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });

            requestAnimationFrame(animate);
        }

        // Initial setup
        resizeCanvas();
        createOrbs();
        createParticles();

        // Event listeners
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('resize', () => {
            resizeCanvas();
            // Optional: Recreate orbs/particles on resize for better distribution
            // createOrbs();
             createParticles(); // Particles adapt better to resize
        });

        // Start animation
        animate();
      });
    </script>
</body>
</html>