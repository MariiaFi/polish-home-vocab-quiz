/**
 * Ucz się polskiego — Przedmioty domowe
 * Słownictwo + Quiz z 3 trybami, jasny/ciemny motyw, Web Speech API
 * Czysty JavaScript, działa offline.
 */

// ========== SŁOWNICTWO — 36 SŁÓW ==========
const VOCAB = [
    { pl: "krzesło", ipa: "[ˈkʂɛswɔ]", ru: "стул" },
    { pl: "stół", ipa: "[stuw]", ru: "стол" },
    { pl: "łóżko", ipa: "[ˈwuʂkɔ]", ru: "кровать" },
    { pl: "szafa", ipa: "[ˈʂafa]", ru: "шкаф" },
    { pl: "kanapa", ipa: "[kaˈnapa]", ru: "диван" },
    { pl: "lampa", ipa: "[ˈlampa]", ru: "лампа" },
    { pl: "dywan", ipa: "[ˈdɨvan]", ru: "ковер" },
    { pl: "zasłona", ipa: "[zaˈswɔna]", ru: "штора" },
    { pl: "poduszka", ipa: "[pɔˈduʂka]", ru: "подушка" },
    { pl: "lustro", ipa: "[ˈlustrɔ]", ru: "зеркало" },
    { pl: "półka", ipa: "[ˈpuwka]", ru: "полка" },
    { pl: "biurko", ipa: "[ˈbjurkɔ]", ru: "письменный стол" },
    { pl: "fotel", ipa: "[ˈfɔtɛl]", ru: "кресло" },
    { pl: "roślina", ipa: "[rɔɕˈlina]", ru: "растение" },
    { pl: "zegar", ipa: "[ˈzɛɡar]", ru: "часы" },
    { pl: "telewizor", ipa: "[tɛlɛˈvizɔr]", ru: "телевизор" },
    { pl: "lodówka", ipa: "[lɔˈdufka]", ru: "холодильник" },
    { pl: "piekarnik", ipa: "[pjɛˈkarɲik]", ru: "духовка" },
    { pl: "zlew", ipa: "[zlɛf]", ru: "раковина" },
    { pl: "miska", ipa: "[ˈmiska]", ru: "миска" },
    { pl: "talerz", ipa: "[ˈtalɛʂ]", ru: "тарелка" },
    { pl: "szklanka", ipa: "[ˈʂklanka]", ru: "стакан" },
    { pl: "widelec", ipa: "[viˈdɛlɛt͡s]", ru: "вилка" },
    { pl: "nóż", ipa: "[nuʂ]", ru: "нож" },
    { pl: "łyżka", ipa: "[ˈwɨʂka]", ru: "ложка" },
    { pl: "patelnia", ipa: "[paˈtɛlɲa]", ru: "сковорода" },
    { pl: "garnek", ipa: "[ˈɡarnɛk]", ru: "кастрюля" },
    { pl: "pralka", ipa: "[ˈpralka]", ru: "стиральная машина" },
    { pl: "odkurzacz", ipa: "[ɔtˈkuʐat͡ʂ]", ru: "пылесос" },
    { pl: "żelazko", ipa: "[ʐɛˈlaskɔ]", ru: "утюг" },
    { pl: "szafka nocna", ipa: "[ˈʂafka ˈnɔt͡sna]", ru: "тумбочка" },
    { pl: "koc", ipa: "[kɔt͡s]", ru: "одеяло" },
    { pl: "wieszak", ipa: "[ˈvjɛʂak]", ru: "вешалка" },
    { pl: "drzwi", ipa: "[dʐvi]", ru: "дверь" },
    { pl: "okno", ipa: "[ˈɔknɔ]", ru: "окно" },
    { pl: "komoda", ipa: "[kɔˈmɔda]", ru: "комод" }
];

// ========== STAN GLOBALNY ==========
let currentScreen = 'dict';
let quizMode = 'ru2pl';
let currentQuestions = [];
let currentQuestionIndex = 0;
let score = 0;
let mistakesIds = [];
let totalQuestions = 0;

const appContent = document.getElementById('appContent');
const themeToggle = document.getElementById('themeToggle');
const backToDictBtn = document.getElementById('backToDictBtn');

const dictTemplate = document.getElementById('dict-screen-template');
const quizTemplate = document.getElementById('quiz-screen-template');

// ========== INICJALIZACJA ==========
function initApp() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.textContent = '☀️';
    }

    renderDictScreen();

    themeToggle.addEventListener('click', toggleTheme);
    backToDictBtn.addEventListener('click', () => {
        if (currentScreen !== 'dict') renderDictScreen();
    });
}

// ========== MOTYW ==========
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// ========== WEB SPEECH API (POLSKI) ==========
function speakPolish(text) {
    if (!window.speechSynthesis) {
        alert('Web Speech API nie jest wspierane.');
        return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pl-PL';
    utterance.rate = 0.9;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
}

// ========== RENDER SŁOWNIKA ==========
function renderDictScreen() {
    currentScreen = 'dict';
    const clone = dictTemplate.content.cloneNode(true);
    appContent.innerHTML = '';
    appContent.appendChild(clone);

    const vocabGrid = document.getElementById('vocabGrid');
    const searchInput = document.getElementById('searchInput');
    const sortAz = document.getElementById('sortAzBtn');
    const sortRandom = document.getElementById('sortRandomBtn');
    const startQuizBtn = document.getElementById('startQuizFromDict');

    let currentVocab = [...VOCAB];

    function displayVocab(array) {
        vocabGrid.innerHTML = '';
        array.forEach((item, index) => {
            const card = document.createElement('div');
            card.className = 'vocab-card';
            card.dataset.index = index;
            card.innerHTML = `
                <div class="pl-word">${item.pl}</div>
                <div class="ipa">${item.ipa}</div>
                <div class="ru-word">${item.ru}</div>
                <button class="speak-btn" data-pl="${item.pl}">🔊 Mów</button>
            `;
            vocabGrid.appendChild(card);
        });

        document.querySelectorAll('.speak-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                speakPolish(btn.dataset.pl);
            });
        });
    }

    displayVocab(currentVocab);

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = VOCAB.filter(item => 
            item.pl.toLowerCase().includes(query) || 
            item.ru.toLowerCase().includes(query)
        );
        displayVocab(filtered);
    });

    sortAz.addEventListener('click', () => {
        const sorted = [...currentVocab].sort((a, b) => a.pl.localeCompare(b.pl));
        displayVocab(sorted);
    });

    sortRandom.addEventListener('click', () => {
        const shuffled = [...currentVocab].sort(() => Math.random() - 0.5);
        displayVocab(shuffled);
    });

    startQuizBtn.addEventListener('click', () => {
        renderQuizScreen('ru2pl');
    });
}

// ========== GENEROWANIE PYTAŃ QUIZU ==========
function generateQuizQuestions(mode) {
    const questions = [];
    const usedIndices = new Set();
    const questionCount = Math.min(10, VOCAB.length);
    
    while (questions.length < questionCount) {
        let randomIndex = Math.floor(Math.random() * VOCAB.length);
        if (usedIndices.has(randomIndex)) continue;
        usedIndices.add(randomIndex);

        const word = VOCAB[randomIndex];
        let questionType = mode;
        if (mode === 'mixed') {
            questionType = Math.random() < 0.5 ? 'ru2pl' : 'pl2ru';
        }

        const isRu2Pl = (questionType === 'ru2pl');
        
        let correctAnswer, questionText, options;
        
        if (isRu2Pl) {
            questionText = word.ru;
            correctAnswer = word.pl;
            let otherOptions = [];
            while (otherOptions.length < 3) {
                let rand = VOCAB[Math.floor(Math.random() * VOCAB.length)];
                if (rand.pl !== correctAnswer && !otherOptions.includes(rand.pl)) {
                    otherOptions.push(rand.pl);
                }
            }
            options = [correctAnswer, ...otherOptions];
        } else {
            questionText = word.pl;
            correctAnswer = word.ru;
            let otherOptions = [];
            while (otherOptions.length < 3) {
                let rand = VOCAB[Math.floor(Math.random() * VOCAB.length)];
                if (rand.ru !== correctAnswer && !otherOptions.includes(rand.ru)) {
                    otherOptions.push(rand.ru);
                }
            }
            options = [correctAnswer, ...otherOptions];
        }

        options = shuffleArray(options);

        questions.push({
            vocabIndex: randomIndex,
            questionText,
            correctAnswer,
            options,
            type: isRu2Pl ? 'ru2pl' : 'pl2ru'
        });
    }
    return questions;
}

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// ========== RENDER QUIZU ==========
function renderQuizScreen(mode = 'ru2pl') {
    currentScreen = 'quiz';
    quizMode = mode;
    currentQuestions = generateQuizQuestions(quizMode);
    currentQuestionIndex = 0;
    score = 0;
    mistakesIds = [];
    totalQuestions = currentQuestions.length;

    const clone = quizTemplate.content.cloneNode(true);
    appContent.innerHTML = '';
    appContent.appendChild(clone);

    const modeTitle = document.getElementById('quizModeTitle');
    const modeNames = {
        'ru2pl': 'Rosyjski → Polski',
        'pl2ru': 'Polski → Rosyjski',
        'mixed': 'Mieszany'
    };
    modeTitle.textContent = `Quiz: ${modeNames[quizMode]}`;

    document.getElementById('backToDictFromQuiz').addEventListener('click', renderDictScreen);
    document.getElementById('backToDictFromResult').addEventListener('click', renderDictScreen);
    
    updateProgressAndScore();
    renderQuestion(currentQuestionIndex);

    document.getElementById('nextBtn').addEventListener('click', () => {
        if (currentQuestionIndex < currentQuestions.length - 1) {
            currentQuestionIndex++;
            renderQuestion(currentQuestionIndex);
        } else {
            showQuizResult();
        }
        updateProgressAndScore();
    });

    document.getElementById('retryMistakesBtn')?.addEventListener('click', retryMistakes);
    document.getElementById('playAgainBtn')?.addEventListener('click', () => renderQuizScreen(quizMode));
}

function updateProgressAndScore() {
    const progressBar = document.getElementById('progressBar');
    const scoreCounter = document.getElementById('scoreCounter');
    if (progressBar) {
        const percent = (currentQuestionIndex / totalQuestions) * 100;
        progressBar.style.width = `${percent}%`;
    }
    if (scoreCounter) {
        scoreCounter.textContent = `Poprawne: ${score} / ${totalQuestions}`;
    }
}

function renderQuestion(index) {
    const q = currentQuestions[index];
    if (!q) return;

    const questionWordEl = document.getElementById('questionWord');
    const optionsContainer = document.getElementById('optionsContainer');
    const nextBtn = document.getElementById('nextBtn');

    questionWordEl.textContent = q.questionText;
    
    if (q.type === 'pl2ru') {
        const wordData = VOCAB[q.vocabIndex];
        if (wordData) {
            questionWordEl.innerHTML = `${wordData.pl} <span style="font-size: 1rem; color: var(--text-secondary);">${wordData.ipa}</span>`;
        }
    }

    optionsContainer.innerHTML = '';
    q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.addEventListener('click', (e) => handleAnswer(e, q.correctAnswer, q.vocabIndex));
        optionsContainer.appendChild(btn);
    });

    nextBtn.disabled = true;
}

function handleAnswer(event, correctAnswer, vocabIndex) {
    const selectedBtn = event.target;
    const allOptions = document.querySelectorAll('.option-btn');
    const nextBtn = document.getElementById('nextBtn');

    allOptions.forEach(btn => btn.disabled = true);

    const isCorrect = (selectedBtn.textContent === correctAnswer);
    
    if (isCorrect) {
        selectedBtn.classList.add('correct');
        score++;
    } else {
        selectedBtn.classList.add('wrong');
        allOptions.forEach(btn => {
            if (btn.textContent === correctAnswer) {
                btn.classList.add('correct');
            }
        });
        if (!mistakesIds.includes(vocabIndex)) {
            mistakesIds.push(vocabIndex);
        }
    }

    updateProgressAndScore();
    nextBtn.disabled = false;
}

function showQuizResult() {
    document.querySelector('.quiz-card').classList.add('hidden');
    const resultScreen = document.getElementById('resultScreen');
    resultScreen.classList.remove('hidden');
    
    const resultStats = document.getElementById('resultStats');
    const percent = Math.round((score / totalQuestions) * 100);
    resultStats.innerHTML = `✅ ${score} / ${totalQuestions} (${percent}%)`;
}

function retryMistakes() {
    if (mistakesIds.length === 0) {
        alert('Brak błędów! Świetna robota!');
        renderQuizScreen(quizMode);
        return;
    }
    
    const mistakeWords = mistakesIds.map(id => VOCAB[id]);
    const mistakeQuestions = [];
    
    mistakeWords.forEach((word, idx) => {
        let otherOptions = [];
        while (otherOptions.length < 3) {
            let rand = VOCAB[Math.floor(Math.random() * VOCAB.length)];
            if (rand.pl !== word.pl && !otherOptions.includes(rand.pl)) {
                otherOptions.push(rand.pl);
            }
        }
        let options = [word.pl, ...otherOptions];
        options = shuffleArray(options);
        mistakeQuestions.push({
            vocabIndex: mistakesIds[idx],
            questionText: word.ru,
            correctAnswer: word.pl,
            options,
            type: 'ru2pl'
        });
    });

    currentQuestions = mistakeQuestions;
    currentQuestionIndex = 0;
    score = 0;
    mistakesIds = [];
    totalQuestions = currentQuestions.length;

    document.querySelector('.quiz-card').classList.remove('hidden');
    document.getElementById('resultScreen').classList.add('hidden');
    renderQuestion(0);
    updateProgressAndScore();
    document.getElementById('quizModeTitle').textContent = 'Quiz: Popraw błędy';
}

// ========== START ==========
document.addEventListener('DOMContentLoaded', initApp);
