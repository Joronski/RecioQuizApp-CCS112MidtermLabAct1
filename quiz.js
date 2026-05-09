// Quiz Data
const quizData = [
    {
        question: "What does HTML stand for?",
        options: [
            "Hyperlinks and Text Markup Language",
            "Hyper Text Markup Language",
            "Home Tool Markup Language"
        ],
        correct: 1
    },
    {
        question: "Which language is used for styling web pages?",
        options: ["HTML", "CSS", "Python"],
        correct: 1
    },
    {
        question: "Which is a JavaScript framework?",
        options: ["Django", "Laravel", "React"],
        correct: 2
    },
    {
        question: "What does CSS stand for?",
        options: [
            "Computer Style Sheets",
            "Cascading Style Sheets",
            "Creative Style Sheets"
        ],
        correct: 1
    },
    {
        question: "Which HTML tag is used to create a hyperlink?",
        options: ["<link>", "<a>", "<href>"],
        correct: 1
    },
    {
        question: "Which symbol is used to select an ID in CSS?",
        options: [".", "#", "*"],
        correct: 1
    },
    {
        question: "What is the correct way to declare a variable in JavaScript?",
        options: ["variable x = 5;", "let x = 5;", "v x = 5;"],
        correct: 1
    },
    {
        question: "Which HTML element is used for the largest heading?",
        options: ["<h6>", "<heading>", "<h1>"],
        correct: 2
    }
];

// Quiz State
let currentQuestionIndex = 0;
let userAnswers = [];
let shuffledQuestions = [];
let timerInterval;
let timeRemaining = 300; // 5 minutes
let quizStartTime;

// Cache DOM elements
const domCache = {
    previousScoreCard: null,
    lastScoreValue: null,
    lastScoreDate: null,
    progressFill: null,
    currentQ: null,
    totalQ: null,
    timerDisplay: null,
    timerBadge: null,
    questionText: null,
    optionsGrid: null,
    prevBtn: null,
    nextBtn: null,
    submitBtn: null,
    resultsIcon: null,
    scorePercentage: null,
    scoreFraction: null,
    correctStat: null,
    incorrectStat: null,
    timeStat: null,
    resultsMessage: null,
    reviewContent: null
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    cacheDOMElements();
    loadTheme();
    loadQuizHistory();
});

// ============================================
// THEME MANAGEMENT
// ============================================
function loadTheme() {
    const savedTheme = localStorage.getItem('quizTheme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('quizTheme', isDark ? 'dark' : 'light');
}

// ============================================
// QUIZ HISTORY MANAGEMENT
// ============================================
function loadQuizHistory() {
    const historyContent = document.getElementById('historyContent');
    const clearBtn = document.getElementById('clearHistoryBtn');
    
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    
    if (history.length === 0) {
        historyContent.innerHTML = '';
        const noHistory = document.createElement('div');
        noHistory.className = 'no-history';
        
        const icon = document.createElement('i');
        icon.className = 'fas fa-clipboard-list';
        
        const text = document.createElement('p');
        text.textContent = 'No quiz attempts yet';
        
        const subtext = document.createElement('span');
        subtext.textContent = 'Start your first quiz to see your results here';
        
        noHistory.appendChild(icon);
        noHistory.appendChild(text);
        noHistory.appendChild(subtext);
        historyContent.appendChild(noHistory);
        
        clearBtn.style.display = 'none';
    } else {
        clearElement(historyContent);
        const fragment = document.createDocumentFragment();
        
        // Show most recent first
        history.reverse().forEach((item, index) => {
            const historyItem = createHistoryItem(item, index);
            fragment.appendChild(historyItem);
        });
        
        historyContent.appendChild(fragment);
        clearBtn.style.display = 'flex';
    }
}

function createHistoryItem(item, index) {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    
    // Header
    const header = document.createElement('div');
    header.className = 'history-item-header';
    
    const score = document.createElement('div');
    score.className = 'history-score';
    score.textContent = item.scoreText;
    
    const badge = document.createElement('div');
    badge.className = 'history-badge';
    badge.textContent = item.percentage + '%';
    
    header.appendChild(score);
    header.appendChild(badge);
    
    // Footer
    const footer = document.createElement('div');
    footer.className = 'history-item-footer';
    
    const dateSpan = document.createElement('span');
    const dateIcon = document.createElement('i');
    dateIcon.className = 'fas fa-calendar-alt';
    dateSpan.appendChild(dateIcon);
    dateSpan.appendChild(document.createTextNode(' ' + item.date));
    
    const timeSpan = document.createElement('span');
    const timeIcon = document.createElement('i');
    timeIcon.className = 'fas fa-clock';
    timeSpan.appendChild(timeIcon);
    timeSpan.appendChild(document.createTextNode(' ' + item.time));
    
    const durationSpan = document.createElement('span');
    const durationIcon = document.createElement('i');
    durationIcon.className = 'fas fa-stopwatch';
    durationSpan.appendChild(durationIcon);
    durationSpan.appendChild(document.createTextNode(' ' + item.duration));
    
    footer.appendChild(dateSpan);
    footer.appendChild(timeSpan);
    footer.appendChild(durationSpan);
    
    historyItem.appendChild(header);
    historyItem.appendChild(footer);
    
    return historyItem;
}

function saveQuizToHistory(scoreData) {
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    history.push(scoreData);
    
    // Keep only last 10 attempts
    if (history.length > 10) {
        history.shift();
    }
    
    localStorage.setItem('quizHistory', JSON.stringify(history));
}

function clearHistory() {
    if (confirm('Are you sure you want to clear all quiz history?')) {
        localStorage.removeItem('quizHistory');
        loadQuizHistory();
    }
}

// ============================================
// CACHE DOM ELEMENTS
// ============================================
function cacheDOMElements() {
    domCache.previousScoreCard = document.getElementById('previousScoreCard');
    domCache.lastScoreValue = document.getElementById('lastScoreValue');
    domCache.lastScoreDate = document.getElementById('lastScoreDate');
    domCache.progressFill = document.getElementById('progressFill');
    domCache.currentQ = document.getElementById('currentQ');
    domCache.totalQ = document.getElementById('totalQ');
    domCache.timerDisplay = document.getElementById('timerDisplay');
    domCache.timerBadge = document.getElementById('timerBadge');
    domCache.questionText = document.getElementById('questionText');
    domCache.optionsGrid = document.getElementById('optionsGrid');
    domCache.prevBtn = document.getElementById('prevBtn');
    domCache.nextBtn = document.getElementById('nextBtn');
    domCache.submitBtn = document.getElementById('submitBtn');
    domCache.resultsIcon = document.getElementById('resultsIcon');
    domCache.scorePercentage = document.getElementById('scorePercentage');
    domCache.scoreFraction = document.getElementById('scoreFraction');
    domCache.correctStat = document.getElementById('correctStat');
    domCache.incorrectStat = document.getElementById('incorrectStat');
    domCache.timeStat = document.getElementById('timeStat');
    domCache.resultsMessage = document.getElementById('resultsMessage');
    domCache.reviewContent = document.getElementById('reviewContent');
}

// ============================================
// SHUFFLE QUESTIONS
// ============================================
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// ============================================
// START QUIZ
// ============================================
function startQuiz() {
    // Shuffle questions
    shuffledQuestions = shuffleArray(quizData);
    
    // Initialize
    userAnswers = new Array(shuffledQuestions.length).fill(null);
    currentQuestionIndex = 0;
    timeRemaining = 300;
    quizStartTime = Date.now();
    
    // Show quiz screen
    showScreen('quizScreen');
    
    // Start timer
    startTimer();
    
    // Display first question
    displayQuestion();
}

// ============================================
// TIMER
// ============================================
function startTimer() {
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            submitQuiz();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const display = minutes + ':' + seconds.toString().padStart(2, '0');
    
    domCache.timerDisplay.textContent = display;
    
    // Update badge style based on time
    domCache.timerBadge.classList.remove('warning', 'danger');
    if (timeRemaining <= 60) {
        domCache.timerBadge.classList.add('danger');
    } else if (timeRemaining <= 120) {
        domCache.timerBadge.classList.add('warning');
    }
}

// ============================================
// DISPLAY QUESTION
// ============================================
function displayQuestion() {
    const question = shuffledQuestions[currentQuestionIndex];
    
    // Update question text
    domCache.questionText.textContent = question.question;
    
    // Update progress
    updateProgress();
    
    // Render options
    renderOptions(question);
    
    // Update navigation
    updateNavigation();
}

function renderOptions(question) {
    // Clear existing options efficiently
    while (domCache.optionsGrid.firstChild) {
        domCache.optionsGrid.removeChild(domCache.optionsGrid.firstChild);
    }
    
    // Use document fragment for better performance
    const fragment = document.createDocumentFragment();
    
    question.options.forEach((option, index) => {
        const optionCard = createOptionCard(option, index);
        fragment.appendChild(optionCard);
    });
    
    domCache.optionsGrid.appendChild(fragment);
}

function createOptionCard(optionText, index) {
    const optionCard = document.createElement('div');
    optionCard.className = 'option-card';
    
    if (userAnswers[currentQuestionIndex] === index) {
        optionCard.classList.add('selected');
    }
    
    const label = String.fromCharCode(65 + index); // A, B, C, etc.
    
    // Create structure without innerHTML
    const optionHeader = document.createElement('div');
    optionHeader.className = 'option-header';
    
    const optionRadio = document.createElement('div');
    optionRadio.className = 'option-radio';
    
    const optionContent = document.createElement('div');
    optionContent.className = 'option-content';
    
    const optionLabel = document.createElement('div');
    optionLabel.className = 'option-label';
    optionLabel.textContent = 'Option ' + label;
    
    const optionTextDiv = document.createElement('div');
    optionTextDiv.className = 'option-text';
    optionTextDiv.textContent = optionText;
    
    // Assemble the structure
    optionContent.appendChild(optionLabel);
    optionContent.appendChild(optionTextDiv);
    optionHeader.appendChild(optionRadio);
    optionHeader.appendChild(optionContent);
    optionCard.appendChild(optionHeader);
    
    // Add event listener
    optionCard.addEventListener('click', () => selectOption(index));
    
    return optionCard;
}

function selectOption(index) {
    userAnswers[currentQuestionIndex] = index;
    
    // Update UI
    const cards = document.querySelectorAll('.option-card');
    cards.forEach((card, i) => {
        card.classList.toggle('selected', i === index);
    });
}

// ============================================
// NAVIGATION
// ============================================
function updateProgress() {
    const progress = ((currentQuestionIndex + 1) / shuffledQuestions.length) * 100;
    domCache.progressFill.style.width = progress + '%';
    domCache.currentQ.textContent = currentQuestionIndex + 1;
    domCache.totalQ.textContent = shuffledQuestions.length;
}

function updateNavigation() {
    domCache.prevBtn.disabled = currentQuestionIndex === 0;
    
    const isLastQuestion = currentQuestionIndex === shuffledQuestions.length - 1;
    domCache.nextBtn.style.display = isLastQuestion ? 'none' : 'inline-flex';
    domCache.submitBtn.style.display = isLastQuestion ? 'inline-flex' : 'none';
}

function nextQuestion() {
    if (currentQuestionIndex < shuffledQuestions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
    }
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayQuestion();
    }
}

// ============================================
// SUBMIT QUIZ
// ============================================
function submitQuiz() {
    clearInterval(timerInterval);
    
    // Calculate score
    let correctCount = 0;
    shuffledQuestions.forEach((question, index) => {
        if (userAnswers[index] === question.correct) {
            correctCount++;
        }
    });
    
    const totalQuestions = shuffledQuestions.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    
    // Calculate time taken
    const timeTaken = 300 - timeRemaining;
    const minutes = Math.floor(timeTaken / 60);
    const seconds = timeTaken % 60;
    const timeDisplay = minutes + ':' + seconds.toString().padStart(2, '0');
    
    // Get current date and time
    const now = new Date();
    const dateString = now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    const timeString = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
    
    // Prepare score data for history
    const scoreData = {
        scoreText: correctCount + '/' + totalQuestions,
        percentage: percentage,
        date: dateString,
        time: timeString,
        duration: timeDisplay,
        timestamp: now.getTime()
    };
    
    // Save to history
    saveQuizToHistory(scoreData);
    
    // Save last quiz data for review
    localStorage.setItem('lastQuizData', JSON.stringify({
        questions: shuffledQuestions,
        userAnswers: userAnswers,
        correctCount: correctCount,
        totalQuestions: totalQuestions,
        percentage: percentage,
        timeDisplay: timeDisplay
    }));
    
    // Show results
    showResults(correctCount, totalQuestions, percentage, timeDisplay);
}

// ============================================
// RESULTS
// ============================================
function showResults(correct, total, percentage, time) {
    showScreen('resultsScreen');
    
    // Animate score
    animateNumber('scorePercentage', 0, percentage, 1500, '%');
    
    // Update stats using cached elements
    const fractionText = correct + '/' + total + ' correct';
    domCache.scoreFraction.textContent = fractionText;
    domCache.correctStat.textContent = correct;
    domCache.incorrectStat.textContent = total - correct;
    domCache.timeStat.textContent = time;
    
    // Set icon and message
    let iconClass, message, messageStrong;
    
    if (percentage === 100) {
        iconClass = 'fas fa-trophy';
        messageStrong = 'Perfect score!';
        message = " You're a web development expert!";
        createConfetti();
    } else if (percentage >= 75) {
        iconClass = 'fas fa-star';
        messageStrong = 'Excellent work!';
        message = ' You have a solid understanding of web development.';
    } else if (percentage >= 50) {
        iconClass = 'fas fa-thumbs-up';
        messageStrong = 'Good job!';
        message = " You're on the right track. Keep practicing!";
    } else {
        iconClass = 'fas fa-book';
        messageStrong = 'Keep learning!';
        message = ' Review the material and try again.';
    }
    
    // Update icon
    clearElement(domCache.resultsIcon);
    const icon = document.createElement('i');
    icon.className = iconClass;
    domCache.resultsIcon.appendChild(icon);
    
    // Create message without innerHTML
    clearElement(domCache.resultsMessage);
    const strongElement = document.createElement('strong');
    strongElement.textContent = messageStrong;
    const textNode = document.createTextNode(message);
    domCache.resultsMessage.appendChild(strongElement);
    domCache.resultsMessage.appendChild(textNode);
}

function animateNumber(elementId, start, end, duration, suffix = '') {
    const element = document.getElementById(elementId);
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current) + suffix;
    }, 16);
}

// ============================================
// CONFETTI
// ============================================
function createConfetti() {
    const colors = ['#10B981', '#34D399', '#6EE7B7', '#A7F3D0'];
    const confettiCount = 50;
    
    for (let i = 0; i < confettiCount; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
            
            document.body.appendChild(confetti);
            
            const duration = 2000 + Math.random() * 1000;
            const startTime = Date.now();
            
            function animate() {
                const elapsed = Date.now() - startTime;
                const progress = elapsed / duration;
                
                if (progress < 1) {
                    const y = progress * window.innerHeight;
                    const x = Math.sin(progress * Math.PI * 4) * 100;
                    
                    confetti.style.transform = 'translate(' + x + 'px, ' + y + 'px) rotate(' + (progress * 720) + 'deg)';
                    confetti.style.opacity = 1 - progress;
                    
                    requestAnimationFrame(animate);
                } else {
                    confetti.remove();
                }
            }
            
            animate();
        }, i * 30);
    }
}

// ============================================
// REVIEW ANSWERS
// ============================================
function reviewAnswers() {
    showScreen('reviewScreen');
    
    clearElement(domCache.reviewContent);
    
    const quizData = JSON.parse(localStorage.getItem('lastQuizData'));
    
    if (quizData) {
        const fragment = document.createDocumentFragment();
        
        quizData.questions.forEach((question, index) => {
            const reviewItem = createReviewItem(question, index, quizData.userAnswers[index]);
            fragment.appendChild(reviewItem);
        });
        
        domCache.reviewContent.appendChild(fragment);
    }
}

function createReviewItem(question, index, userAnswer) {
    const correctAnswer = question.correct;
    const isCorrect = userAnswer === correctAnswer;
    
    const reviewItem = document.createElement('div');
    reviewItem.className = 'review-item ' + (isCorrect ? 'correct' : 'incorrect');
    
    // Question text
    const questionTextDiv = document.createElement('div');
    questionTextDiv.className = 'review-question-text';
    questionTextDiv.textContent = (index + 1) + '. ' + question.question;
    reviewItem.appendChild(questionTextDiv);
    
    // User answer
    const userAnswerDiv = createUserAnswerElement(question, userAnswer, isCorrect);
    reviewItem.appendChild(userAnswerDiv);
    
    // Correct answer (if incorrect)
    if (!isCorrect) {
        const correctAnswerDiv = createCorrectAnswerElement(question, correctAnswer);
        reviewItem.appendChild(correctAnswerDiv);
    }
    
    return reviewItem;
}

function createUserAnswerElement(question, userAnswer, isCorrect) {
    const userAnswerDiv = document.createElement('div');
    userAnswerDiv.className = 'review-answer-item user-answer ' + (isCorrect ? 'correct' : 'incorrect');
    
    const icon = document.createElement('i');
    icon.className = isCorrect ? 'fas fa-check-circle' : 'fas fa-times-circle';
    userAnswerDiv.appendChild(icon);
    
    if (userAnswer !== null) {
        const label = document.createTextNode('Your answer: ');
        userAnswerDiv.appendChild(label);
        
        const answerText = document.createTextNode(question.options[userAnswer]);
        userAnswerDiv.appendChild(answerText);
    } else {
        const label = document.createTextNode('Not answered');
        userAnswerDiv.appendChild(label);
    }
    
    return userAnswerDiv;
}

function createCorrectAnswerElement(question, correctAnswer) {
    const correctAnswerDiv = document.createElement('div');
    correctAnswerDiv.className = 'review-answer-item correct-answer';
    
    const icon = document.createElement('i');
    icon.className = 'fas fa-check-circle';
    correctAnswerDiv.appendChild(icon);
    
    const label = document.createTextNode('Correct answer: ');
    correctAnswerDiv.appendChild(label);
    
    const answerText = document.createTextNode(question.options[correctAnswer]);
    correctAnswerDiv.appendChild(answerText);
    
    return correctAnswerDiv;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function clearElement(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

// ============================================
// SCREEN NAVIGATION
// ============================================
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
    window.scrollTo(0, 0);
}

function backToResults() {
    showScreen('resultsScreen');
}

function restartQuiz() {
    showScreen('welcomeScreen');
}

function backToMainMenu() {
    loadQuizHistory();
    showScreen('welcomeScreen');
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
document.addEventListener('keydown', (e) => {
    const activeScreen = document.querySelector('.screen.active').id;
    
    if (activeScreen === 'quizScreen') {
        // Arrow keys for navigation
        if (e.key === 'ArrowRight' && currentQuestionIndex < shuffledQuestions.length - 1) {
            nextQuestion();
        }
        if (e.key === 'ArrowLeft' && currentQuestionIndex > 0) {
            previousQuestion();
        }
        
        // Number keys for selecting options
        if (e.key >= '1' && e.key <= '3') {
            const optionIndex = parseInt(e.key) - 1;
            const currentQuestion = shuffledQuestions[currentQuestionIndex];
            if (optionIndex < currentQuestion.options.length) {
                selectOption(optionIndex);
            }
        }
        
        // Enter to submit on last question
        if (e.key === 'Enter' && currentQuestionIndex === shuffledQuestions.length - 1) {
            submitQuiz();
        }
    }
});

// Prevent accidental page close during quiz
window.addEventListener('beforeunload', (e) => {
    const activeScreen = document.querySelector('.screen.active').id;
    if (activeScreen === 'quizScreen') {
        e.preventDefault();
        e.returnValue = '';
    }
});