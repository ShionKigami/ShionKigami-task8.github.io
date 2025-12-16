
// Элементы DOM
const openFormBtn = document.getElementById('openFormBtn');
const overlay = document.getElementById('overlay');
const popup = document.getElementById('popup');
const closeBtn = document.getElementById('closeBtn');
const feedbackForm = document.getElementById('feedbackForm');
const messageDiv = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const policyLink = document.getElementById('policyLink');

// Ключ для сохранения данных в LocalStorage
const STORAGE_KEY = 'feedbackFormData';

// URL для отправки формы (используем slapform.com для демонстрации)

// Загружаем сохраненные данные из LocalStorage
function loadFormData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
        try {
            const formData = JSON.parse(savedData);
            
            // Заполняем поля формы сохраненными значениями
            document.getElementById('fullName').value = formData.fullName || '';
            document.getElementById('email').value = formData.email || '';
            document.getElementById('phone').value = formData.phone || '';
            document.getElementById('organization').value = formData.organization || '';
            document.getElementById('messageText').value = formData.message || '';
            document.getElementById('privacyPolicy').checked = formData.privacyPolicy || false;
            
            console.log('Данные формы загружены из LocalStorage');
        } catch (e) {
            console.error('Ошибка при загрузке данных из LocalStorage:', e);
        }
    }
}

// Сохраняем данные формы в LocalStorage
function saveFormData() {
    const formData = {
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        organization: document.getElementById('organization').value,
        message: document.getElementById('messageText').value,
        privacyPolicy: document.getElementById('privacyPolicy').checked
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
}

// Очищаем сохраненные данные
function clearFormData() {
    localStorage.removeItem(STORAGE_KEY);
    feedbackForm.reset();
}

// Показываем сообщение пользователю
function showMessage(text, isSuccess) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${isSuccess ? 'success' : 'error'}`;
    messageDiv.style.display = 'block';
    
    // Автоматически скрываем сообщение через 20 секунд
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 20000);
}

// Открытие попапа с формой
function openPopup() {
    overlay.style.display = 'block';
    popup.style.display = 'block';
    
    // Загружаем сохраненные данные при открытии формы
    loadFormData();
    
    // Изменяем URL с помощью History API
    history.pushState({ formOpened: true }, '', '#feedback-form');
    
    // Блокируем прокрутку страницы
    document.body.style.overflow = 'hidden';
}

// Закрытие попапа с формой
function closePopup() {
    overlay.style.display = 'none';
    popup.style.display = 'none';
    
    // Возвращаем URL к исходному состоянию
    history.back();
    
    // Разблокируем прокрутку страницы
    document.body.style.overflow = 'auto';
}

// Обработка нажатия кнопки "Назад" в браузере
window.addEventListener('popstate', function(event) {
    if (overlay.style.display === 'block') {
        closePopup();
    }
});

// Отправка формы
async function submitForm(event) {
    event.preventDefault();
    
    // Проверяем, что все обязательные поля заполнены
    if (!feedbackForm.checkValidity()) {
        feedbackForm.reportValidity();
        return;
    }
    
    // Блокируем кнопку отправки
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
    
    // Собираем данные формы
    const formData = new FormData(feedbackForm);
    const data = Object.fromEntries(formData.entries());
    
    try {
        // Отправляем данные на сервер
        const response = await fetch('https://api.slapform.com/fyVG28LAba', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            // Показываем сообщение об успешной отправке
            showMessage('Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.', true);
            
            // Очищаем форму и LocalStorage
            clearFormData();
            
            // Закрываем попап через 20 секунд после успешной отправки
            setTimeout(() => {
                closePopup();
            }, 20000);
        } else {
            throw new Error('Ошибка при отправке формы');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showMessage('Произошла ошибка при отправке формы. Пожалуйста, попробуйте еще раз.', false);
    } finally {
        // Разблокируем кнопку отправки
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Отправить сообщение';
    }
}

// Сохранение данных формы при изменении
feedbackForm.addEventListener('input', saveFormData);
feedbackForm.addEventListener('change', saveFormData);

// Обработчики событий
openFormBtn.addEventListener('click', openPopup);
closeBtn.addEventListener('click', closePopup);
overlay.addEventListener('click', closePopup);
feedbackForm.addEventListener('submit', submitForm);

// Предотвращаем закрытие попапа при клике на сам попап
popup.addEventListener('click', function(event) {
    event.stopPropagation();
});

// Обработчик для ссылки на политику конфиденциальности
policyLink.addEventListener('click', function(event) {
    event.preventDefault();
    alert('Политика обработки персональных данных:\n\nМы обязуемся защищать вашу конфиденциальность и использовать предоставленные вами персональные данные только для обработки вашего запроса и связи с вами. Ваши данные не будут переданы третьим лицам без вашего согласия.');
});

// Закрытие попапа при нажатии клавиши Escape
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && overlay.style.display === 'block') {
        closePopup();
    }
});

// Адаптация формы для мобильных устройств
function adjustFormForMobile() {
    if (window.innerWidth <= 768) {
        // На мобильных устройствах убеждаемся, что форма полностью помещается
        const formContainer = document.querySelector('.form-container');
        const formHeight = formContainer.scrollHeight;
        const maxHeight = window.innerHeight * 0.85 - 80; // 85% высоты экрана минус заголовок
        
        if (formHeight > maxHeight) {
            formContainer.style.maxHeight = `${maxHeight}px`;
            formContainer.style.overflowY = 'auto';
        }
    }
}

// Вызываем адаптацию при загрузке и изменении размера окна
window.addEventListener('load', adjustFormForMobile);
window.addEventListener('resize', adjustFormForMobile);

// Проверяем, открыта ли форма при загрузке страницы (если в URL есть хеш)
if (window.location.hash === '#feedback-form') {
    openPopup();
}
