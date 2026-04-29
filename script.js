// ==================== НАВИГАЦИЯ ====================
function go(page) {
    window.location.href = page;
}

// ==================== МОДАЛЬНОЕ ОКНО ====================
function openModal() {
    const modal = document.getElementById('modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function toggleForm() {
    const loginForm = document.getElementById('login');
    const registerForm = document.getElementById('register');
    
    if (loginForm && registerForm) {
        loginForm.classList.toggle('hidden');
        registerForm.classList.toggle('hidden');
    }
}

// ==================== ВАЛИДАЦИЯ ====================
function validateLogin() {
    const phoneInput = document.querySelector('#login input[type="tel"]');
    const passwordInput = document.querySelector('#login input[type="password"]');
    
    if (!phoneInput || !passwordInput) return false;
    
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;
    
    if (!phone) {
        alert('Введите номер телефона');
        return false;
    }
    
    if (!password) {
        alert('Введите пароль');
        return false;
    }
    
    if (password.length < 4) {
        alert('Пароль должен быть не менее 4 символов');
        return false;
    }
    
    return true;
}

function validateRegister() {
    const firstNameInput = document.querySelector('#register input[placeholder="Имя"]');
    const lastNameInput = document.querySelector('#register input[placeholder="Фамилия"]');
    const phoneInput = document.querySelector('#register input[type="tel"]');
    const passwordInput = document.querySelector('#register input[type="password"]');
    
    if (!firstNameInput || !lastNameInput || !phoneInput || !passwordInput) return false;
    
    const firstName = firstNameInput.value.trim();
    const lastName = lastNameInput.value.trim();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;
    
    if (!firstName) {
        alert('Введите имя');
        return false;
    }
    
    if (!lastName) {
        alert('Введите фамилию');
        return false;
    }
    
    if (!phone) {
        alert('Введите номер телефона');
        return false;
    }
    
    if (!password) {
        alert('Введите пароль');
        return false;
    }
    
    if (password.length < 4) {
        alert('Пароль должен быть не менее 4 символов');
        return false;
    }
    
    return true;
}

// ==================== ВХОД И РЕГИСТРАЦИЯ ====================
async function handleLogin() {
    if (!validateLogin()) return;
    
    const phoneInput = document.querySelector('#login input[type="tel"]');
    const passwordInput = document.querySelector('#login input[type="password"]');
    
    try {
        const response = await fetch('api/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone: phoneInput.value.trim(),
                password: passwordInput.value
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Сохраняем все данные пользователя
            localStorage.setItem('user_id', result.data.user_id);
            localStorage.setItem('user_name', result.data.firstname);
            localStorage.setItem('user_lastname', result.data.lastname);
            localStorage.setItem('user_phone', result.data.phone);
            localStorage.setItem('token', result.data.token);
            
            alert(result.message);
            closeModal();
            go('profile.html');
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка соединения с сервером. Убедитесь, что сервер запущен.');
    }
}

async function handleRegister() {
    if (!validateRegister()) return;
    
    const firstNameInput = document.querySelector('#register input[placeholder="Имя"]');
    const lastNameInput = document.querySelector('#register input[placeholder="Фамилия"]');
    const phoneInput = document.querySelector('#register input[type="tel"]');
    const passwordInput = document.querySelector('#register input[type="password"]');
    
    try {
        const response = await fetch('api/register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                firstname: firstNameInput.value.trim(),
                lastname: lastNameInput.value.trim(),
                phone: phoneInput.value.trim(),
                password: passwordInput.value
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            // Сохраняем все данные пользователя
            localStorage.setItem('user_id', result.data.user_id);
            localStorage.setItem('user_name', result.data.firstname);
            localStorage.setItem('user_lastname', result.data.lastname);
            localStorage.setItem('user_phone', result.data.phone);
            localStorage.setItem('token', result.data.token);
            
            alert(result.message);
            closeModal();
            go('profile.html');
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка соединения с сервером. Убедитесь, что сервер запущен.');
    }
}

function logout() {
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_lastname');
    localStorage.removeItem('user_phone');
    localStorage.removeItem('token');
    go('index.html');
}

async function checkAuth() {
    const userId = localStorage.getItem('user_id');
    const userName = localStorage.getItem('user_name');
    const userPhone = localStorage.getItem('user_phone');
    
    if (userId && userName) {
        // Обновляем имя
        const profileNameElements = document.querySelectorAll('.profile-name');
        profileNameElements.forEach(el => {
            el.textContent = userName;
        });
        
        // Обновляем инициалы
        const profileInitials = document.querySelector('.profile-initials');
        if (profileInitials) {
            profileInitials.textContent = userName.charAt(0).toUpperCase();
        }
        
        // Обновляем телефон
        const profilePhone = document.querySelector('.profile-phone');
        if (profilePhone && userPhone) {
            let formattedPhone = userPhone;
            const digits = userPhone.replace(/\D/g, '');
            if (digits.length === 11) {
                formattedPhone = `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
            } else if (digits.length === 10) {
                formattedPhone = `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
            }
            profilePhone.innerHTML = `📞 ${formattedPhone}`;
        }
        
        // Загружаем статистику из БД
        try {
            const response = await fetch(`api/test_api.php?action=get_user_stats&user_id=${userId}`);
            const result = await response.json();
            
            if (result.success && result.data) {
                const theoryProgress = result.data.theory_progress || 0;
                const testsPassed = result.data.tests_passed || 0;
                const averageScore = result.data.average_score || 0;
                
                // Обновляем статистику на странице
                const statValues = document.querySelectorAll('.stat-value');
                if (statValues.length >= 4) {
                    statValues[0].textContent = '12'; // Занятия пока статические
                    statValues[1].textContent = testsPassed;
                    statValues[2].textContent = averageScore;
                    statValues[3].textContent = theoryProgress + '%';
                }
                
                // Обновляем прогресс-бары
                const progressFills = document.querySelectorAll('.progress-bar-fill');
                const progressTexts = document.querySelectorAll('.progress-header span:last-child');
                
                if (progressFills.length >= 3) {
                    progressFills[0].style.width = theoryProgress + '%';
                    progressFills[1].style.width = '60%';
                    progressFills[2].style.width = Math.min(theoryProgress + 20, 100) + '%';
                }
                
                if (progressTexts.length >= 3) {
                    progressTexts[0].textContent = theoryProgress + '%';
                    progressTexts[2].textContent = Math.min(theoryProgress + 20, 100) + '%';
                }
            }
        } catch (error) {
            console.error('Ошибка загрузки статистики:', error);
        }
    } else {
        if (window.location.pathname.includes('profile.html')) {
            go('index.html');
        }
    }
}

// ==================== ТАРИФЫ ====================
function showTariffDetails(category) {
    const modal = document.getElementById(`tariff-modal-${category}`);
    if (modal) {
        modal.style.display = 'flex';
    }
}

function closeTariffModal(category) {
    const modal = document.getElementById(`tariff-modal-${category}`);
    if (modal) {
        modal.style.display = 'none';
    }
}

function signUp(category) {
    const userId = localStorage.getItem('user_id');
    
    if (!userId) {
        openModal();
        alert('Сначала войдите или зарегистрируйтесь');
        return;
    }
    
    const categories = {
        'B': 'Категория B (Легковой автомобиль) - 29 000 ₽',
        'B1': 'Категория B1 (Трициклы и квадрициклы) - 54 000 ₽',
        'C': 'Категория C (Грузовой автомобиль) - 10 000 ₽'
    };
    
    alert(`Спасибо! Заявка на курс "${categories[category]}" отправлена. Наш менеджер свяжется с вами.`);
    closeTariffModal(category);
}


// ==================== ТЕСТ ПДД ====================
async function selectTicket(ticketNum) {
    currentTicket = ticketNum;
    
    try {
        const response = await fetch(`api/test_api.php?action=get_questions&ticket=${ticketNum}`);
        const result = await response.json();
        
        if (result.success && result.questions.length > 0) {
            currentQuestions = result.questions;
            currentIndex = 0;
            userAnswers = [];
            testActive = true;
            
            document.getElementById('tickets-section')?.classList.add('hidden');
            document.getElementById('test-section')?.classList.remove('hidden');
            document.getElementById('results-section')?.classList.add('hidden');
            
            const currentTicketEl = document.getElementById('current-ticket');
            if (currentTicketEl) currentTicketEl.textContent = `Билет №${ticketNum}`;
            
            const totalQuestionsEl = document.getElementById('total-questions');
            if (totalQuestionsEl) totalQuestionsEl.textContent = currentQuestions.length;
            
            const errorsCountEl = document.getElementById('errors-count');
            if (errorsCountEl) errorsCountEl.textContent = '0';
            
            loadQuestion();
        } else {
            alert('Вопросы для этого билета еще не загружены');
        }
    } catch (error) {
        console.error('Ошибка загрузки:', error);
        alert('Ошибка загрузки вопросов');
    }
}

function abortTest() {
    if (confirm('Вы уверены, что хотите прервать тест?')) {
        location.reload();
    }
}

function restartTest() {
    location.reload();
}

function backToTickets() {
    location.reload();
}


async function finishTest() {
    const errors = userAnswers.filter(a => !a.isCorrect).length;
    const isPassed = errors <= maxErrors;
    const correctAnswers = currentQuestions.length - errors;
    const score = Math.round((correctAnswers / currentQuestions.length) * 100);
    
    // Сохраняем результат в БД
    const userId = localStorage.getItem('user_id');
    if (userId) {
        try {
            const response = await fetch('api/test_api.php?action=save_result', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId,
                    ticket_number: currentTicket,
                    score: score,
                    total_questions: currentQuestions.length,
                    correct_answers: correctAnswers,
                    errors_count: errors,
                    passed: isPassed,
                    answers_data: userAnswers
                })
            });
            const result = await response.json();
            if (result.success && result.stats) {
                // Обновляем локальные данные
                localStorage.setItem('theory_progress', result.stats.average_score);
                localStorage.setItem('tests_passed', result.stats.tests_passed);
            }
        } catch (error) {
            console.error('Ошибка сохранения:', error);
        }
    }
    
    showResults(isPassed, score);
}

function toggleMistakesReview() {
    const mistakesReview = document.getElementById('mistakes-review');
    if (mistakesReview) {
        mistakesReview.classList.toggle('hidden');
    }
}
// ==================== ТЕСТ ПДД - НЕДОСТАЮЩИЕ ФУНКЦИИ ====================

let currentQuestions = [];
let currentIndex = 0;
let userAnswers = [];
let testActive = false;
let maxErrors = 2;

function loadQuestion() {
    if (!testActive) return;
    
    const question = currentQuestions[currentIndex];
    
    const currentQuestionEl = document.getElementById('current-question');
    if (currentQuestionEl) currentQuestionEl.textContent = currentIndex + 1;
    
    const progressBar = document.getElementById('progress-bar');
    if (progressBar) {
        const progress = ((currentIndex + 1) / currentQuestions.length) * 100;
        progressBar.style.width = progress + '%';
    }
    
    const questionTextEl = document.getElementById('question-text');
    if (questionTextEl) questionTextEl.textContent = question.question_text;
    
    const tipEl = document.getElementById('question-tip');
    if (tipEl) tipEl.classList.add('hidden');
    
    const answersList = document.getElementById('answers-list');
    if (answersList) {
        answersList.innerHTML = '';
        
        const answers = [
            question.answer_1,
            question.answer_2,
            question.answer_3,
            question.answer_4
        ].filter(a => a && a.trim() !== '');
        
        answers.forEach((answer, idx) => {
            const answerDiv = document.createElement('div');
            answerDiv.className = 'answer-item';
            answerDiv.innerHTML = `
                <input type="radio" name="answer" id="answer${idx}" value="${idx}">
                <label for="answer${idx}">${answer}</label>
            `;
            answersList.appendChild(answerDiv);
        });
    }
    
    const nextBtn = document.getElementById('next-btn');
    const finishBtn = document.getElementById('finish-btn');
    if (nextBtn) nextBtn.classList.add('hidden');
    if (finishBtn) finishBtn.classList.add('hidden');
}

function selectAnswer() {
    if (!testActive) return;
    
    const selectedRadio = document.querySelector('input[name="answer"]:checked');
    if (!selectedRadio) return;
    
    const selectedIdx = parseInt(selectedRadio.value);
    const question = currentQuestions[currentIndex];
    const isCorrect = (selectedIdx + 1) === question.correct_answer;
    
    document.querySelectorAll('input[name="answer"]').forEach(r => r.disabled = true);
    
    const labels = document.querySelectorAll('.answer-item label');
    labels[question.correct_answer - 1].classList.add('correct-answer');
    
    if (!isCorrect) {
        labels[selectedIdx].classList.add('wrong-answer');
    }
    
    userAnswers.push({
        question: question.question_text,
        answers: [
            question.answer_1,
            question.answer_2,
            question.answer_3,
            question.answer_4
        ].filter(a => a && a.trim() !== ''),
        selected: selectedIdx,
        correct: question.correct_answer - 1,
        isCorrect: isCorrect,
        tip: question.tip || 'Правильный ответ выделен зеленым'
    });
    
    const errors = userAnswers.filter(a => !a.isCorrect).length;
    const errorsCountEl = document.getElementById('errors-count');
    if (errorsCountEl) errorsCountEl.textContent = errors;
    
    const tipDiv = document.getElementById('question-tip');
    if (tipDiv && question.tip) {
        tipDiv.innerHTML = `<strong>💡 Пояснение:</strong> ${question.tip}`;
        tipDiv.classList.remove('hidden');
    }
    
    if (errors >= 3) {
        setTimeout(() => {
            alert('Вы допустили 3 ошибки. Билет не сдан. Попробуйте заново.');
            finishTest();
        }, 500);
        return;
    }
    
    if (currentIndex < currentQuestions.length - 1) {
        const nextBtn = document.getElementById('next-btn');
        if (nextBtn) nextBtn.classList.remove('hidden');
    } else {
        const finishBtn = document.getElementById('finish-btn');
        if (finishBtn) finishBtn.classList.remove('hidden');
    }
}

async function nextQuestion() {
    if (currentIndex < currentQuestions.length - 1) {
        console.log(currentIndex)
        currentIndex = currentIndex + 1;
        loadQuestion();
    }
}

function showResults(isPassed, score) {
    testActive = false;
    
    document.getElementById('test-section')?.classList.add('hidden');
    document.getElementById('results-section')?.classList.remove('hidden');
    
    const total = currentQuestions.length;
    const correct = userAnswers.filter(a => a.isCorrect).length;
    const errors = total - correct;
    
    const resultHeader = document.getElementById('result-header');
    if (resultHeader) {
        resultHeader.className = 'result-header ' + (isPassed ? 'passed' : 'failed');
        resultHeader.innerHTML = `
            <div class="result-emoji">${isPassed ? '🎉' : '😔'}</div>
            <h2>${isPassed ? 'Тест сдан!' : 'Тест не сдан'}</h2>
            <p class="result-subtitle">${isPassed ? `Ваш результат: ${score}%` : 'Не расстраивайтесь, попробуйте еще раз'}</p>
        `;
    }
    
    const resultDetails = document.getElementById('result-details');
    if (resultDetails) {
        resultDetails.innerHTML = `
            <div class="result-stats-grid">
                <div class="stat-card">
                    <div class="stat-value">${total}</div>
                    <div class="stat-label">Всего вопросов</div>
                </div>
                <div class="stat-card correct">
                    <div class="stat-value">${correct}</div>
                    <div class="stat-label">Правильно</div>
                </div>
                <div class="stat-card wrong">
                    <div class="stat-value">${errors}</div>
                    <div class="stat-label">Ошибок</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${score}%</div>
                    <div class="stat-label">Результат</div>
                </div>
            </div>
        `;
    }
    
    const mistakes = userAnswers.filter(a => !a.isCorrect);
    const mistakesList = document.getElementById('mistakes-list');
    if (mistakesList) {
        if (mistakes.length > 0) {
            mistakesList.innerHTML = mistakes.map((m, idx) => `
                <div class="mistake-card">
                    <div class="mistake-header">
                        <span class="mistake-number">Ошибка ${idx + 1}</span>
                    </div>
                    <p class="mistake-question"><strong>Вопрос:</strong> ${m.question}</p>
                    <p class="mistake-answer"><strong>Ваш ответ:</strong> ${m.answers[m.selected]}</p>
                    <p class="mistake-correct"><strong>Правильный ответ:</strong> ${m.answers[m.correct]}</p>
                    <p class="mistake-tip"><strong>💡 Пояснение:</strong> ${m.tip}</p>
                </div>
            `).join('');
        } else {
            mistakesList.innerHTML = '<p class="no-mistakes">Отлично! У вас нет ошибок!</p>';
        }
    }
}

// ==================== БРОНИРОВАНИЕ ЗАНЯТИЙ ====================

async function loadInstructors() {
    try {
        const response = await fetch('api/booking_api.php?action=get_instructors');
        const result = await response.json();
        
        if (result.success) {
            const select = document.getElementById('instructor-select');
            if (select) {
                select.innerHTML = '<option value="">-- Выберите инструктора --</option>';
                result.instructors.forEach(inst => {
                    select.innerHTML += `<option value="${inst.id}">${inst.firstname} ${inst.lastname} (стаж ${inst.experience} лет, рейтинг ${inst.rating})</option>`;
                });
            }
        }
    } catch (error) {
        console.error('Ошибка загрузки инструкторов:', error);
    }
}

async function loadAvailableSlots() {
    const instructorId = document.getElementById('instructor-select')?.value;
    const date = document.getElementById('booking-date')?.value;
    const timeSelect = document.getElementById('booking-time');
    
    if (!instructorId || !date) {
        if (timeSelect) {
            timeSelect.innerHTML = '<option value="">-- Сначала выберите инструктора и дату --</option>';
            timeSelect.disabled = true;
        }
        return;
    }
    
    try {
        const response = await fetch(`api/booking_api.php?action=get_available_slots&instructor_id=${instructorId}&date=${date}`);
        const result = await response.json();
        
        if (result.success && timeSelect) {
            timeSelect.disabled = false;
            timeSelect.innerHTML = '<option value="">-- Выберите время --</option>';
            
            if (result.available_slots.length === 0) {
                timeSelect.innerHTML = '<option value="">-- Нет свободных слотов --</option>';
            } else {
                result.available_slots.forEach(slot => {
                    timeSelect.innerHTML += `<option value="${slot}">${slot}</option>`;
                });
            }
        }
    } catch (error) {
        console.error('Ошибка загрузки слотов:', error);
    }
}

async function createBooking() {
    const userId = localStorage.getItem('user_id');
    
    if (!userId) {
        alert('Сначала войдите в аккаунт');
        openModal();
        return;
    }
    
    const instructorId = document.getElementById('instructor-select')?.value;
    const bookingDate = document.getElementById('booking-date')?.value;
    const bookingTime = document.getElementById('booking-time')?.value;
    const lessonType = document.getElementById('lesson-type')?.value;
    const notes = document.getElementById('booking-notes')?.value;
    
    if (!instructorId || !bookingDate || !bookingTime) {
        alert('Заполните все обязательные поля');
        return;
    }
    
    try {
        const response = await fetch('api/booking_api.php?action=create_booking', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: userId,
                instructor_id: instructorId,
                booking_date: bookingDate,
                booking_time: bookingTime,
                lesson_type: lessonType,
                notes: notes
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert(result.message);
            // Очищаем форму
            document.getElementById('booking-date').value = '';
            document.getElementById('booking-time').innerHTML = '<option value="">-- Выберите время --</option>';
            document.getElementById('booking-notes').value = '';
            // Перезагружаем список занятий
            loadUserBookings();
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при создании бронирования');
    }
}

async function loadUserBookings() {
    const userId = localStorage.getItem('user_id');
    
    if (!userId) return;
    
    try {
        const response = await fetch(`api/booking_api.php?action=get_user_bookings&user_id=${userId}`);
        const result = await response.json();
        
        if (result.success && result.bookings) {
            updateBookingsList(result.bookings);
            updateBookingStats(result.bookings);
        }
    } catch (error) {
        console.error('Ошибка загрузки бронирований:', error);
    }
}

function updateBookingsList(bookings) {
    const lessonsList = document.querySelector('.lessons-list');
    if (!lessonsList) return;
    
    if (bookings.length === 0) {
        lessonsList.innerHTML = '<div class="no-bookings">У вас пока нет запланированных занятий</div>';
        return;
    }
    
    // Показываем только предстоящие и активные
    const upcoming = bookings.filter(b => b.status !== 'cancelled' && b.status !== 'completed');
    
    if (upcoming.length === 0) {
        lessonsList.innerHTML = '<div class="no-bookings">Нет предстоящих занятий</div>';
        return;
    }
    
    lessonsList.innerHTML = upcoming.map(booking => {
        let statusText = '';
        let statusClass = '';
        
        switch(booking.status) {
            case 'pending':
                statusText = 'Ожидает подтверждения';
                statusClass = 'pending';
                break;
            case 'confirmed':
                statusText = 'Подтверждено';
                statusClass = 'confirmed';
                break;
            case 'cancelled':
                statusText = 'Отменено';
                statusClass = 'cancelled';
                break;
            case 'completed':
                statusText = 'Пройдено';
                statusClass = 'completed';
                break;
        }
        
        const date = new Date(booking.booking_date);
        const dayNames = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
        
        return `
            <div class="lesson-item" data-id="${booking.id}">
                <div class="lesson-date">
                    <span class="lesson-day">${dayNames[date.getDay()]}</span>
                    <span class="lesson-number">${date.getDate()}</span>
                </div>
                <div class="lesson-info">
                    <div class="lesson-title">${booking.lesson_type === 'practice' ? '🚗 Практическое вождение' : '📚 Теоретическое занятие'}</div>
                    <div class="lesson-time">⏰ ${booking.booking_time}</div>
                    <div class="lesson-instructor">👨‍🏫 Инструктор: ${booking.instructor_firstname} ${booking.instructor_lastname}</div>
                    <div class="lesson-car">🚙 Автомобиль: ${booking.car_model || 'не указан'}</div>
                    ${booking.notes ? `<div class="lesson-notes">📝 ${booking.notes}</div>` : ''}
                </div>
                <div class="lesson-status ${statusClass}">${statusText}</div>
                ${booking.status === 'pending' ? `<button class="btn-cancel" onclick="cancelBooking(${booking.id})">Отменить</button>` : ''}
            </div>
        `;
    }).join('');
}

function updateBookingStats(bookings) {
    const completed = bookings.filter(b => b.status === 'completed').length;
    const upcoming = bookings.filter(b => b.status !== 'cancelled' && b.status !== 'completed' && b.booking_date >= new Date().toISOString().split('T')[0]).length;
    
    // Обновляем статистику в профиле
    const practiceHours = completed * 1.5; // Каждое занятие 1.5 часа
    
    // Обновляем прогресс практики
    const progressFills = document.querySelectorAll('.progress-bar-fill');
    const progressTexts = document.querySelectorAll('.progress-header span:last-child');
    
    if (progressFills.length >= 2) {
        const practiceProgress = Math.min(Math.round((practiceHours / 56) * 100), 100);
        progressFills[1].style.width = practiceProgress + '%';
        if (progressTexts[1]) progressTexts[1].textContent = practiceProgress + '%';
    }
    
    // Обновляем статистику
    const statValues = document.querySelectorAll('.stat-value');
    if (statValues.length >= 4) {
        statValues[0].textContent = completed;
    }
}

async function cancelBooking(bookingId) {
    if (!confirm('Вы уверены, что хотите отменить запись?')) return;
    
    try {
        const response = await fetch('api/booking_api.php?action=cancel_booking', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ booking_id: bookingId })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('Бронирование отменено');
            loadUserBookings();
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при отмене');
    }
}

// Устанавливаем минимальную дату для выбора (сегодня)
function setMinDate() {
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const todayStr = `${year}-${month}-${day}`;
        dateInput.min = todayStr;
        dateInput.value = todayStr;
    }
}


async function initProfilePage() {
    await checkAuth();
    
    const userId = localStorage.getItem('user_id');
    if (userId) {
        loadInstructors();
        setMinDate();
        loadUserBookings();
        loadUserStats();
    }
}

// Отдельная функция для загрузки статистики пользователя
async function loadUserStats() {
    const userId = localStorage.getItem('user_id');
    if (!userId) return;
    
    try {
        const response = await fetch(`api/test_api.php?action=get_user_stats&user_id=${userId}`);
        const result = await response.json();
        
        if (result.success && result.data) {
            const theoryProgress = result.data.theory_progress || 0;
            const testsPassed = result.data.tests_passed || 0;
            const averageScore = result.data.average_score || 0;
            
            // Обновляем статистику
            const testsCountEl = document.getElementById('tests-count');
            if (testsCountEl) testsCountEl.textContent = testsPassed;
            
            const avgScoreEl = document.getElementById('average-score');
            if (avgScoreEl) avgScoreEl.textContent = averageScore;
            
            const examReadyEl = document.getElementById('exam-ready');
            if (examReadyEl) examReadyEl.textContent = theoryProgress + '%';
            
            // Обновляем прогресс-бары
            const theoryProgressBar = document.getElementById('theory-progress-bar');
            const theoryProgressText = document.getElementById('theory-progress-text');
            if (theoryProgressBar) theoryProgressBar.style.width = theoryProgress + '%';
            if (theoryProgressText) theoryProgressText.textContent = theoryProgress + '%';
            
            const examProgressBar = document.getElementById('exam-progress-bar');
            const examProgressText = document.getElementById('exam-progress-text');
            const examProgress = Math.min(theoryProgress + 20, 100);
            if (examProgressBar) examProgressBar.style.width = examProgress + '%';
            if (examProgressText) examProgressText.textContent = examProgress + '%';
        }
    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
    }
}

// Обновляем checkAuth для загрузки бронирований
// Добавьте в конец функции checkAuth:
async function checkAuth() {
    const userId = localStorage.getItem('user_id');
    const userName = localStorage.getItem('user_name');
    const userPhone = localStorage.getItem('user_phone');
    
    if (userId && userName) {
        // Обновляем имя
        const profileNameElements = document.querySelectorAll('.profile-name');
        profileNameElements.forEach(el => {
            if (el) el.textContent = userName;
        });
        
        // Обновляем инициалы
        const profileInitials = document.querySelector('.profile-initials');
        if (profileInitials) {
            profileInitials.textContent = userName.charAt(0).toUpperCase();
        }
        
        // Обновляем телефон
        const profilePhone = document.querySelector('.profile-phone');
        if (profilePhone && userPhone) {
            let formattedPhone = userPhone;
            const digits = userPhone.replace(/\D/g, '');
            if (digits.length === 11) {
                formattedPhone = `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
            } else if (digits.length === 10) {
                formattedPhone = `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 10)}`;
            }
            profilePhone.innerHTML = `📞 ${formattedPhone}`;
        } else if (profilePhone && !userPhone) {
            profilePhone.innerHTML = `📞 Телефон не указан`;
        }
        
        return true; // Пользователь авторизован
    } else {
        // Если не авторизован, перенаправляем на главную
        if (window.location.pathname.includes('profile.html')) {
            go('index.html');
        }
        return false;
    }
}

// ==================== ЗАКРЫТИЕ МОДАЛЬНЫХ ОКОН ПО КЛИКУ ВНЕ ====================
window.onclick = function(event) {
    const modal = document.getElementById('modal');
    if (event.target === modal) {
        closeModal();
    }
    
    const tariffModals = document.querySelectorAll('.tariff-modal');
    tariffModals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Закрытие по Escape
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const modal = document.getElementById('modal');
        if (modal && modal.style.display === 'flex') {
            closeModal();
        }
        
        const tariffModals = document.querySelectorAll('.tariff-modal');
        tariffModals.forEach(modal => {
            if (modal.style.display === 'flex') {
                modal.style.display = 'none';
            }
        });
    }
});

// ==================== ИНИЦИАЛИЗАЦИЯ ====================
document.addEventListener('DOMContentLoaded', function() {
    // Для страницы профиля
    if (document.getElementById('lessons-list')) {
        checkAuth();
    }
    
    // Для страницы теста - обработчик выбора ответа
    const answersList = document.getElementById('answers-list');
    if (answersList) {
        answersList.addEventListener('change', selectAnswer);
    }
    
    const closeButtons = document.querySelectorAll('.modal-close');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const modal = this.closest('.modal');
            if (modal) modal.style.display = 'none';
        });
    });
});