<?php
// api/booking_api.php
error_reporting(0);
ini_set('display_errors', 0);

require_once 'connect.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$action = $_GET['action'] ?? '';

// GET запросы
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    switch ($action) {
        case 'get_instructors':
            getInstructors();
            break;
        case 'get_available_slots':
            getAvailableSlots();
            break;
        case 'get_user_bookings':
            getUserBookings();
            break;
        case 'get_booking_stats':
            getBookingStats();
            break;
        default:
            echo json_encode(['success' => false, 'message' => 'Неизвестное действие']);
    }
}

// POST запросы
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    switch ($action) {
        case 'create_booking':
            createBooking();
            break;
        case 'cancel_booking':
            cancelBooking();
            break;
        default:
            echo json_encode(['success' => false, 'message' => 'Неизвестное действие']);
    }
}

function getInstructors() {
    global $pdo;
    
    try {
        $stmt = $pdo->query("SELECT * FROM instructors WHERE is_active = 1 ORDER BY rating DESC");
        $instructors = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'instructors' => $instructors
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Ошибка загрузки инструкторов']);
    }
}

function getAvailableSlots() {
    global $pdo;
    
    $instructor_id = $_GET['instructor_id'] ?? 0;
    $date = $_GET['date'] ?? date('Y-m-d');
    
    // Все возможные временные слоты
    $allSlots = [
        '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
    ];
    
    try {
        // Получаем уже занятые слоты
        $stmt = $pdo->prepare("SELECT booking_time FROM bookings WHERE instructor_id = ? AND booking_date = ? AND status IN ('pending', 'confirmed')");
        $stmt->execute([$instructor_id, $date]);
        $bookedSlots = $stmt->fetchAll(PDO::FETCH_COLUMN);
        
        $availableSlots = array_diff($allSlots, $bookedSlots);
        
        echo json_encode([
            'success' => true,
            'available_slots' => array_values($availableSlots)
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Ошибка загрузки слотов']);
    }
}

function createBooking() {
    global $pdo;
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data) {
        echo json_encode(['success' => false, 'message' => 'Нет данных']);
        return;
    }
    
    $user_id = $data['user_id'] ?? 0;
    $instructor_id = $data['instructor_id'] ?? 0;
    $booking_date = $data['booking_date'] ?? '';
    $booking_time = $data['booking_time'] ?? '';
    $lesson_type = $data['lesson_type'] ?? 'practice';
    $notes = $data['notes'] ?? '';
    
    if (!$user_id || !$instructor_id || !$booking_date || !$booking_time) {
        echo json_encode(['success' => false, 'message' => 'Заполните все поля']);
        return;
    }
    
    try {
        // Проверяем, не занят ли слот
        $stmt = $pdo->prepare("SELECT id FROM bookings WHERE instructor_id = ? AND booking_date = ? AND booking_time = ? AND status IN ('pending', 'confirmed')");
        $stmt->execute([$instructor_id, $booking_date, $booking_time]);
        if ($stmt->fetch()) {
            echo json_encode(['success' => false, 'message' => 'Это время уже занято']);
            return;
        }
        
        // Создаем бронирование
        $stmt = $pdo->prepare("INSERT INTO bookings (user_id, instructor_id, booking_date, booking_time, lesson_type, notes, status) VALUES (?, ?, ?, ?, ?, ?, 'pending')");
        $stmt->execute([$user_id, $instructor_id, $booking_date, $booking_time, $lesson_type, $notes]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Заявка на занятие отправлена! Инструктор свяжется с вами для подтверждения.'
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Ошибка создания бронирования']);
    }
}

function getUserBookings() {
    global $pdo;
    
    $user_id = $_GET['user_id'] ?? 0;
    
    try {
        $stmt = $pdo->prepare("
            SELECT b.*, i.firstname as instructor_firstname, i.lastname as instructor_lastname, i.car_model
            FROM bookings b
            JOIN instructors i ON b.instructor_id = i.id
            WHERE b.user_id = ? 
            ORDER BY b.booking_date ASC, b.booking_time ASC
        ");
        $stmt->execute([$user_id]);
        $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'bookings' => $bookings
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Ошибка загрузки бронирований']);
    }
}

function cancelBooking() {
    global $pdo;
    
    $data = json_decode(file_get_contents('php://input'), true);
    $booking_id = $data['booking_id'] ?? 0;
    
    try {
        $stmt = $pdo->prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?");
        $stmt->execute([$booking_id]);
        
        echo json_encode([
            'success' => true,
            'message' => 'Бронирование отменено'
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Ошибка отмены']);
    }
}

function getBookingStats() {
    global $pdo;
    
    $user_id = $_GET['user_id'] ?? 0;
    
    try {
        // Получаем количество completed занятий
        $stmt = $pdo->prepare("SELECT COUNT(*) as completed FROM bookings WHERE user_id = ? AND status = 'completed'");
        $stmt->execute([$user_id]);
        $completed = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Получаем предстоящие занятия
        $stmt = $pdo->prepare("SELECT COUNT(*) as upcoming FROM bookings WHERE user_id = ? AND booking_date >= CURDATE() AND status IN ('pending', 'confirmed')");
        $stmt->execute([$user_id]);
        $upcoming = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true,
            'stats' => [
                'completed' => $completed['completed'] ?? 0,
                'upcoming' => $upcoming['upcoming'] ?? 0
            ]
        ]);
    } catch(PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Ошибка']);
    }
}
?>