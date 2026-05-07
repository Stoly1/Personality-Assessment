// === Данные опроса ===
const QUESTIONS = [
    { num: 1,  options: ['Сдержанный', 'Настойчивый', 'Предусмотрительный', 'Яркий'] },
    { num: 2,  options: ['Технологичный', 'Аккуратный', 'Увлекательный', 'Довольный'] },
    { num: 3,  options: ['Инициативный', 'Активный', 'Смелый', 'Аккуратный'] },
    { num: 4,  options: ['Аргументирующий', 'Все взвешивающий', 'Робкий', 'Непредсказуемый'] },
    { num: 5,  options: ['Уважающий', 'Общительный', 'Терпеливый', 'Дерзкий'] },
    { num: 6,  options: ['Убеждающий', 'Уверенный в себе', 'Логичный', 'Мягкий, ласковый'] },
    { num: 7,  options: ['Предусмотрительный', 'Уравновешенный', 'Решающий', 'Душа компании'] },
    { num: 8,  options: ['Популярный', 'Напористый', 'Перфекционист', 'Отзывчивый'] },
    { num: 9,  options: ['Харизматичный', 'Скромный', 'С легким характером', 'Неприклонный'] },
    { num: 10, options: ['Системный', 'Оптимистичный', 'Целеустремленный', 'Адаптивный'] },
    { num: 11, options: ['Неотступный', 'Уступчивый', 'Дружелюбный', 'Общительный'] },
    { num: 12, options: ['Дружелюбный', 'Внимательный', 'Кокетливый', 'Волевой'] },
    { num: 13, options: ['Очаровывающий', 'Авантюрный', 'Дисциплинированный', 'Рациональный'] },
    { num: 14, options: ['Сдержанный', 'Стабильный', 'Дающий отпор', 'Притягательный'] },
    { num: 15, options: ['Увлеченный', 'Анализирующий', 'Обаятельный', 'Решительный'] },
    { num: 16, options: ['Командующий', 'Импульсивный', 'Неторопливый', 'Требовательный'] },
    { num: 17, options: ['Последовательный', 'Волевой', 'Непоседливый', 'Свободный'] },
    { num: 18, options: ['Влиятельный', 'Добрый', 'Независимый', 'Организованный'] },
    { num: 19, options: ['Перфекционист', 'Популярный', 'Обаятельный', 'Откровенный'] },
    { num: 20, options: ['Нетерпеливый', 'Серьезный', 'Прокрастинатор', 'Эмоциональный'] },
    { num: 21, options: ['Соперничающий', 'Спонтанный', 'Верный', 'Размышляющий'] },
    { num: 22, options: ['Самоотверженный', 'Деликатный', 'Убедительный', 'Отважный'] },
    { num: 23, options: ['Подчиняющийся', 'Переменчивый', 'Непоколебимый', 'Пробивной'] },
    { num: 24, options: ['Терпеливый', 'Обыкновенный', 'Побуждающий', 'Направляющий'] },
];

const QUESTION_TITLE = 'Выделите только одно слово в строке, которое наилучшим образом характеризует Вас';
const STORAGE_KEY = 'personality_assessment_responses';

// === Состояние ===
let state = {
    userId: '',
    gender: '',
    answers: {}, // { 1: 'Настойчивый', 2: ... }
    currentQuestion: 1,
    startTime: null,
};

// === Утилиты ===
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function getResponses() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch { return []; }
}

function saveResponse(response) {
    const all = getResponses();
    all.push(response);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

function formatDateTime(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

// === Рендеринг вопросов ===
function renderQuestions() {
    const container = $('#questions-container');
    QUESTIONS.forEach((q) => {
        const section = document.createElement('section');
        section.className = 'screen';
        section.id = `screen-q${q.num}`;
        section.innerHTML = `
            <div class="question">
                <span class="question-num">Вопрос ${q.num} из 24</span>
                <h2>${QUESTION_TITLE}</h2>
                <div class="options" data-question="${q.num}">
                    ${q.options.map((opt) => `
                        <div class="option" data-value="${opt}">
                            <div class="option-radio"></div>
                            <span>${opt}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="nav-buttons">
                    <button class="btn-secondary nav-back" data-q="${q.num}">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                        Назад
                    </button>
                    <button class="btn-primary nav-next" data-q="${q.num}" disabled>
                        ${q.num === QUESTIONS.length ? 'Отправить' : 'Далее'}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(section);
    });

    // Делегирование кликов на опции
    container.addEventListener('click', (e) => {
        const opt = e.target.closest('.option');
        if (opt) {
            const optionsBlock = opt.closest('.options');
            const qNum = parseInt(optionsBlock.dataset.question, 10);
            optionsBlock.querySelectorAll('.option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            state.answers[qNum] = opt.dataset.value;
            const nextBtn = optionsBlock.parentElement.querySelector('.nav-next');
            nextBtn.disabled = false;
            return;
        }
        const back = e.target.closest('.nav-back');
        if (back) {
            const q = parseInt(back.dataset.q, 10);
            goToQuestion(q - 1);
            return;
        }
        const next = e.target.closest('.nav-next');
        if (next) {
            const q = parseInt(next.dataset.q, 10);
            if (!state.answers[q]) return;
            if (q === QUESTIONS.length) {
                finishSurvey();
            } else {
                goToQuestion(q + 1);
            }
        }
    });
}

// === Навигация ===
function showScreen(id) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    const s = document.getElementById(id);
    if (s) s.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goToQuestion(n) {
    if (n < 1) {
        showScreen('screen-welcome');
        $('#progressWrap').style.display = 'none';
        return;
    }
    if (n > QUESTIONS.length) return;
    state.currentQuestion = n;
    showScreen(`screen-q${n}`);
    updateProgress();
    // Восстановить выделение при возврате
    const optsBlock = document.querySelector(`#screen-q${n} .options`);
    optsBlock.querySelectorAll('.option').forEach(o => {
        o.classList.toggle('selected', o.dataset.value === state.answers[n]);
    });
    const nextBtn = document.querySelector(`#screen-q${n} .nav-next`);
    nextBtn.disabled = !state.answers[n];
}

function updateProgress() {
    const wrap = $('#progressWrap');
    wrap.style.display = 'block';
    const pct = Math.round(((state.currentQuestion - 1) / QUESTIONS.length) * 100);
    $('#progressFill').style.width = pct + '%';
    $('#progressLabel').textContent = `Вопрос ${state.currentQuestion} из ${QUESTIONS.length}`;
    $('#progressPercent').textContent = pct + '%';
}

// === Старт опроса ===
function startSurvey() {
    const userId = $('#userId').value.trim();
    const userIdError = $('#userIdError');
    const genderError = $('#genderError');
    let ok = true;

    userIdError.textContent = '';
    genderError.textContent = '';

    if (!userId) {
        userIdError.textContent = 'Пожалуйста, введите идентификатор';
        ok = false;
    }
    if (!state.gender) {
        genderError.textContent = 'Пожалуйста, выберите пол';
        ok = false;
    }
    if (!ok) return;

    state.userId = userId;
    state.startTime = new Date();
    goToQuestion(1);
}

// === Завершение ===
function finishSurvey() {
    const now = new Date();
    const response = {
        id: 'r_' + now.getTime() + '_' + Math.random().toString(36).slice(2, 8),
        submittedAt: now.toISOString(),
        submittedAtHuman: formatDateTime(now),
        userId: state.userId,
        gender: state.gender,
        answers: { ...state.answers },
    };
    saveResponse(response);
    state._lastResponse = response;
    showScreen('screen-final');
    $('#progressFill').style.width = '100%';
    $('#progressPercent').textContent = '100%';
    $('#progressLabel').textContent = 'Готово';
}

// === Экспорт в Excel/CSV (формат Яндекс.Форм) ===
function buildRows(responses) {
    // Колонки в стиле Яндекс.Форм
    const headers = [
        'ID ответа',
        'Дата и время',
        'Введите Ваш идентификатор',
        'Ваш пол',
        ...QUESTIONS.map(q => `${q.num}. ${QUESTION_TITLE}`),
    ];
    const rows = responses.map(r => {
        const row = [
            r.id,
            r.submittedAtHuman || formatDateTime(new Date(r.submittedAt)),
            r.userId,
            r.gender,
        ];
        QUESTIONS.forEach(q => row.push(r.answers[q.num] || ''));
        return row;
    });
    return { headers, rows };
}

function exportXlsx(responses, filename) {
    const { headers, rows } = buildRows(responses);
    const aoa = [headers, ...rows];
    const ws = XLSX.utils.aoa_to_sheet(aoa);

    // Ширина колонок
    ws['!cols'] = headers.map((h, i) => {
        if (i === 0) return { wch: 28 };
        if (i === 1) return { wch: 20 };
        if (i === 2) return { wch: 22 };
        if (i === 3) return { wch: 12 };
        return { wch: 30 };
    });

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Ответы');
    XLSX.writeFile(wb, filename);
}

function exportCsv(responses, filename) {
    const { headers, rows } = buildRows(responses);
    const escape = (v) => {
        const s = String(v ?? '');
        if (/[",;\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
        return s;
    };
    const csv = [headers, ...rows].map(r => r.map(escape).join(';')).join('\r\n');
    // BOM для Excel + windows-1251 совместимость через UTF-8 BOM
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// === Инициализация ===
document.addEventListener('DOMContentLoaded', () => {
    renderQuestions();

    // Пол
    $$('.gender-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.gender-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            state.gender = btn.dataset.gender;
            $('#genderError').textContent = '';
        });
    });

    // Старт
    $('#startBtn').addEventListener('click', startSurvey);

    // Enter в поле userId
    $('#userId').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') startSurvey();
    });

    // Финал — кнопки
    $('#downloadBtn').addEventListener('click', () => {
        if (state._lastResponse) {
            const fname = `ответ_${state._lastResponse.userId}_${Date.now()}.xlsx`;
            exportXlsx([state._lastResponse], fname);
        }
    });

    $('#restartBtn').addEventListener('click', () => {
        state = { userId: '', gender: '', answers: {}, currentQuestion: 1, startTime: null };
        $('#userId').value = '';
        $$('.gender-btn').forEach(b => b.classList.remove('selected'));
        $$('.option').forEach(o => o.classList.remove('selected'));
        $$('.nav-next').forEach(b => b.disabled = true);
        $('#userIdError').textContent = '';
        $('#genderError').textContent = '';
        $('#progressWrap').style.display = 'none';
        showScreen('screen-welcome');
    });

    // Admin модалка
    const modal = $('#adminModal');
    $('#adminBtn').addEventListener('click', () => {
        $('#responsesCount').textContent = getResponses().length;
        modal.classList.add('active');
    });
    $('#modalClose').addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    $('#exportXlsxBtn').addEventListener('click', () => {
        const all = getResponses();
        if (!all.length) { alert('Нет сохранённых ответов'); return; }
        exportXlsx(all, `responses_${new Date().toISOString().slice(0, 10)}.xlsx`);
    });
    $('#exportCsvBtn').addEventListener('click', () => {
        const all = getResponses();
        if (!all.length) { alert('Нет сохранённых ответов'); return; }
        exportCsv(all, `responses_${new Date().toISOString().slice(0, 10)}.csv`);
    });
    $('#clearBtn').addEventListener('click', () => {
        if (confirm('Удалить все сохранённые ответы? Действие необратимо.')) {
            localStorage.removeItem(STORAGE_KEY);
            $('#responsesCount').textContent = '0';
        }
    });
});
