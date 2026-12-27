// ========================================
// PADHAI SMART QUIZ
// ========================================


// ELEMENTS

const quizForm = document.getElementById("quizForm");

const setupSection = document.getElementById("setupSection");
const quizSection = document.getElementById("quizSection");
const resultsSection = document.getElementById("resultsSection");

const topicInput = document.getElementById("topic");
const subjectInput = document.getElementById("subject");
const difficultyInput = document.getElementById("difficulty");
const questionCountInput = document.getElementById("questionCount");
const quizTimeInput = document.getElementById("quizTime");

const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");

const questionNumber = document.getElementById("questionNumber");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");

const nextButton = document.getElementById("nextQuestion");
const submitButton = document.getElementById("submitQuiz");
const exitButton = document.getElementById("exitQuiz");

const timerElement = document.getElementById("timer");

let questions = [];
let currentQuestion = 0;
let userAnswers = [];

let timerInterval;
let remainingTime = 0;

let currentQuizTopic = "";
let currentQuizSubject = "";


// ========================================
// DEMO QUESTION BANK
// ========================================

const questionBank = [

    {
        question: "Which keyword is used to create a class in Java?",
        options: ["function", "class", "define", "object"],
        answer: 1,
        explanation: "The class keyword is used to declare a class in Java."
    },

    {
        question: "Which of the following is not a primitive data type in Java?",
        options: ["int", "boolean", "String", "char"],
        answer: 2,
        explanation: "String is a reference type in Java, not a primitive data type."
    },

    {
        question: "What is the default value of an int variable in a Java class?",
        options: ["1", "null", "0", "undefined"],
        answer: 2,
        explanation: "The default value of an instance int variable is 0."
    },

    {
        question: "Which concept allows a class to acquire properties of another class?",
        options: ["Encapsulation", "Inheritance", "Polymorphism", "Abstraction"],
        answer: 1,
        explanation: "Inheritance allows one class to inherit properties and methods from another."
    },

    {
        question: "Which SQL command is used to retrieve data?",
        options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
        answer: 2,
        explanation: "SELECT is used to retrieve records from a database."
    },

    {
        question: "Which SQL clause is used to filter records?",
        options: ["ORDER BY", "WHERE", "GROUP BY", "JOIN"],
        answer: 1,
        explanation: "The WHERE clause filters records based on a specified condition."
    },

    {
        question: "What does HTML stand for?",
        options: [
            "Hyper Text Markup Language",
            "High Text Machine Language",
            "Hyper Transfer Markup Language",
            "Home Tool Markup Language"
        ],
        answer: 0,
        explanation: "HTML stands for Hyper Text Markup Language."
    },

    {
        question: "Which CSS property changes the text color?",
        options: ["background", "font-size", "color", "text-style"],
        answer: 2,
        explanation: "The color property controls the foreground text color."
    },

    {
        question: "Which JavaScript method selects an element by its ID?",
        options: [
            "getElementById()",
            "getElementsByClass()",
            "queryById()",
            "selectId()"
        ],
        answer: 0,
        explanation: "document.getElementById() selects an element using its unique ID."
    },

    {
        question: "Which data structure follows the FIFO principle?",
        options: ["Stack", "Queue", "Tree", "Graph"],
        answer: 1,
        explanation: "A Queue follows First In, First Out (FIFO)."
    },

    {
        question: "What is the full form of DBMS?",
        options: [
            "Data Backup Management System",
            "Database Management System",
            "Digital Base Management Software",
            "Data Building Management System"
        ],
        answer: 1,
        explanation: "DBMS stands for Database Management System."
    },

    {
        question: "Which of the following is a JavaScript framework/library?",
        options: ["MySQL", "React", "HTML", "CSS"],
        answer: 1,
        explanation: "React is a JavaScript library used to build user interfaces."
    },

    {
        question: "Which protocol is commonly used for secure web communication?",
        options: ["FTP", "HTTP", "HTTPS", "SMTP"],
        answer: 2,
        explanation: "HTTPS uses encryption to secure communication between a browser and a server."
    },

    {
        question: "Which operator is used for strict equality in JavaScript?",
        options: ["=", "==", "===", "!="],
        answer: 2,
        explanation: "The === operator checks equality without type conversion."
    },

    {
        question: "What is the primary purpose of a primary key in a database?",
        options: [
            "To sort records",
            "To uniquely identify each record",
            "To delete duplicate tables",
            "To connect to the internet"
        ],
        answer: 1,
        explanation: "A primary key uniquely identifies every record in a database table."
    },

    {
        question: "Which of the following is an operating system?",
        options: ["Oracle", "Linux", "Java", "HTML"],
        answer: 1,
        explanation: "Linux is an operating system."
    },

    {
        question: "What does API stand for?",
        options: [
            "Application Programming Interface",
            "Advanced Program Integration",
            "Application Process Internet",
            "Automated Programming Instruction"
        ],
        answer: 0,
        explanation: "API stands for Application Programming Interface."
    },

    {
        question: "Which data structure uses LIFO?",
        options: ["Queue", "Stack", "Linked List", "Array"],
        answer: 1,
        explanation: "A Stack follows Last In, First Out (LIFO)."
    },

    {
        question: "Which command is used to remove a table from a database?",
        options: ["DELETE", "REMOVE", "DROP", "CLEAR"],
        answer: 2,
        explanation: "DROP TABLE removes a table and its structure from a database."
    },

    {
        question: "Which HTML tag is used to create a hyperlink?",
        options: ["<link>", "<a>", "<href>", "<url>"],
        answer: 1,
        explanation: "The anchor tag <a> creates hyperlinks in HTML."
    }

];


// ========================================
// PAGE INITIALIZATION
// ========================================

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });


// ========================================
// MOBILE SIDEBAR
// ========================================

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("show");
});


// ========================================
// SAVE QUIZ RESULT
// ========================================

function saveQuizResult(total, correct, wrong) {

    const quizResult = {
        topic: currentQuizTopic,
        subject: currentQuizSubject,
        total: total,
        correct: correct,
        wrong: wrong,
        date: new Date().toISOString()
    };

    let quizHistory = [];

    try {

        quizHistory = JSON.parse(
            localStorage.getItem("padhai_quiz_history") || "[]"
        );

        if (!Array.isArray(quizHistory)) {
            quizHistory = [];
        }

    } catch (error) {

        console.error("Could not load quiz history:", error);
        quizHistory = [];

    }

    quizHistory.push(quizResult);

    localStorage.setItem(
        "padhai_quiz_history",
        JSON.stringify(quizHistory)
    );

}


// ========================================
// START QUIZ
// ========================================

quizForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const topic = topicInput.value.trim();
    const subject = subjectInput.value;
    const difficulty = difficultyInput.value;

    const count = Number(questionCountInput.value);
    const minutes = Number(quizTimeInput.value);

    if (!topic || !subject) {
        alert("Please enter a topic and select a subject.");
        return;
    }

    currentQuizTopic = topic;
    currentQuizSubject = subject;

    // Shuffle demo questions
    let shuffledQuestions = [...questionBank].sort(() => Math.random() - 0.5);

    questions = shuffledQuestions.slice(0, count);

    currentQuestion = 0;

    userAnswers = new Array(questions.length).fill(null);

    remainingTime = minutes * 60;

    document.getElementById("quizTopic").textContent = topic;

    document.getElementById("quizDetails").textContent =
        `${subject} • ${difficulty} Level • ${count} Questions`;

    setupSection.classList.add("hidden");
    resultsSection.classList.add("hidden");
    quizSection.classList.remove("hidden");

    renderQuestion();

    startTimer();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


// ========================================
// DISPLAY QUESTION
// ========================================

function renderQuestion() {

    const question = questions[currentQuestion];

    questionText.textContent = question.question;

    questionNumber.textContent =
        `Question ${currentQuestion + 1} of ${questions.length}`;

    const percentage =
        Math.round(((currentQuestion + 1) / questions.length) * 100);

    progressPercent.textContent = `${percentage}% Completed`;

    progressFill.style.width = `${percentage}%`;

    optionsContainer.innerHTML = "";

    const letters = ["A", "B", "C", "D"];

    question.options.forEach((option, index) => {

        const optionElement = document.createElement("div");

        optionElement.className = "option";

        if (userAnswers[currentQuestion] === index) {
            optionElement.classList.add("selected");
        }

        optionElement.innerHTML = `
            <span class="option-letter">${letters[index]}</span>
            <span>${option}</span>
        `;

        optionElement.addEventListener("click", () => {

            userAnswers[currentQuestion] = index;

            renderQuestion();

        });

        optionsContainer.appendChild(optionElement);

    });

    if (currentQuestion === questions.length - 1) {

        nextButton.classList.add("hidden");
        submitButton.classList.remove("hidden");

    } else {

        nextButton.classList.remove("hidden");
        submitButton.classList.add("hidden");

    }

}


// ========================================
// NEXT QUESTION
// ========================================

nextButton.addEventListener("click", () => {

    if (userAnswers[currentQuestion] === null) {

        alert("Please select an answer before continuing.");

        return;

    }

    currentQuestion++;

    renderQuestion();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


// ========================================
// SUBMIT QUIZ
// ========================================

submitButton.addEventListener("click", () => {

    if (userAnswers[currentQuestion] === null) {

        alert("Please select an answer before submitting.");

        return;

    }

    finishQuiz();

});


// ========================================
// TIMER
// ========================================

function startTimer() {

    clearInterval(timerInterval);

    updateTimerDisplay();

    timerInterval = setInterval(() => {

        remainingTime--;

        updateTimerDisplay();

        if (remainingTime <= 0) {

            clearInterval(timerInterval);

            alert("Time is up! Your quiz will be submitted.");

            finishQuiz();

        }

    }, 1000);

}


function updateTimerDisplay() {

    const minutes = Math.floor(remainingTime / 60);

    const seconds = remainingTime % 60;

    timerElement.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (remainingTime <= 60) {

        timerElement.style.color = "#d66b6b";

    } else {

        timerElement.style.color = "#b88929";

    }

}


// ========================================
// FINISH QUIZ
// ========================================

function finishQuiz() {

    clearInterval(timerInterval);

    let correct = 0;

    questions.forEach((question, index) => {

        if (userAnswers[index] === question.answer) {
            correct++;
        }

    });

    const total = questions.length;

    const wrong = total - correct;

    const percentage = Math.round((correct / total) * 100);


    // SAVE QUIZ RESULT FOR MY PROGRESS

    saveQuizResult(total, correct, wrong);


    quizSection.classList.add("hidden");

    resultsSection.classList.remove("hidden");


    // Score

    document.getElementById("scorePercent").textContent =
        `${percentage}%`;

    document.getElementById("correctAnswers").textContent =
        correct;

    document.getElementById("wrongAnswers").textContent =
        wrong;

    document.getElementById("totalQuestions").textContent =
        total;


    // Result heading

    let heading = "Keep Practicing!";

    let message = "Every attempt helps you improve. Review your answers and try again.";

    if (percentage >= 80) {

        heading = "Excellent Work!";

        message = "Amazing! You have demonstrated a strong understanding of the topic.";

    } else if (percentage >= 60) {

        heading = "Good Job!";

        message = "You're making progress. A little more revision will help you improve.";

    } else if (percentage >= 40) {

        heading = "You're Getting There!";

        message = "Review the explanations and strengthen the concepts you missed.";

    }

    document.getElementById("resultHeading").textContent = heading;

    document.getElementById("resultMessage").textContent = message;


    // Score circle

    document.getElementById("scoreCircle").style.background =
        `conic-gradient(#67c090 ${percentage * 3.6}deg, #eaf1ed ${percentage * 3.6}deg)`;


    // Answer review

    const reviewContainer = document.getElementById("reviewContainer");

    reviewContainer.innerHTML = "";

    questions.forEach((question, index) => {

        const userAnswer = userAnswers[index];

        const isCorrect = userAnswer === question.answer;

        const userAnswerText =
            userAnswer === null
                ? "Not answered"
                : question.options[userAnswer];

        const correctAnswerText =
            question.options[question.answer];

        const reviewItem = document.createElement("div");

        reviewItem.className = "answer-item";

        reviewItem.innerHTML = `

            <h4>
                ${index + 1}. ${question.question}
            </h4>

            <p class="${isCorrect ? "correct-text" : "wrong-text"}">
                <strong>Your Answer:</strong> ${userAnswerText}
            </p>

            <p class="correct-text">
                <strong>Correct Answer:</strong> ${correctAnswerText}
            </p>

            <p>
                <strong>Explanation:</strong> ${question.explanation}
            </p>

        `;

        reviewContainer.appendChild(reviewItem);

    });


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// ========================================
// EXIT QUIZ
// ========================================

exitButton.addEventListener("click", () => {

    const confirmExit = confirm(
        "Are you sure you want to exit this quiz? Your current progress will be lost."
    );

    if (confirmExit) {

        clearInterval(timerInterval);

        quizSection.classList.add("hidden");
        resultsSection.classList.add("hidden");
        setupSection.classList.remove("hidden");

    }

});


// ========================================
// RETRY QUIZ
// ========================================

document.getElementById("retryQuiz").addEventListener("click", () => {

    currentQuestion = 0;

    userAnswers = new Array(questions.length).fill(null);

    remainingTime = Number(quizTimeInput.value) * 60;

    resultsSection.classList.add("hidden");

    quizSection.classList.remove("hidden");

    renderQuestion();

    startTimer();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


// ========================================
// CREATE NEW QUIZ
// ========================================

document.getElementById("newQuiz").addEventListener("click", () => {

    clearInterval(timerInterval);

    resultsSection.classList.add("hidden");

    quizSection.classList.add("hidden");

    setupSection.classList.remove("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});