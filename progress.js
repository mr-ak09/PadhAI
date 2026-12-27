// ==========================================
// PADHAI - MY PROGRESS SYSTEM
// ==========================================


// STORAGE KEYS

const QUIZ_STORAGE_KEY = "padhai_quiz_history";
const REVISION_STORAGE_KEY = "padhai_revision_topics";


// ELEMENTS

const periodFilter = document.getElementById("periodFilter");
const activityChart = document.getElementById("activityChart");
const subjectList = document.getElementById("subjectList");
const quizHistoryList = document.getElementById("quizHistoryList");


// DATE HELPERS

function getDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function parseDate(value) {
    if (!value) return null;

    const date = new Date(value);

    if (isNaN(date.getTime())) return null;

    return date;
}


function formatDate(value) {
    const date = parseDate(value);

    if (!date) return "Unknown date";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


// LOAD DATA

function loadStorage(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");

        return Array.isArray(data) ? data : [];

    } catch (error) {
        console.error("Storage loading error:", error);
        return [];
    }
}


let quizHistory = loadStorage(QUIZ_STORAGE_KEY);
let revisionTopics = loadStorage(REVISION_STORAGE_KEY);


// DATE FILTER

function getFilteredQuizzes() {

    const period = periodFilter.value;

    if (period === "all") {
        return quizHistory;
    }

    const days = Number(period);

    const cutoff = new Date();

    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - days + 1);

    return quizHistory.filter(quiz => {

        const date = parseDate(quiz.date);

        return date && date >= cutoff && date <= new Date();

    });

}


// GET QUIZ STATISTICS

function getQuizStatistics(quizzes) {

    let totalQuestions = 0;
    let correctAnswers = 0;
    let wrongAnswers = 0;

    quizzes.forEach(quiz => {

        const total = Number(quiz.total) || 0;
        const correct = Number(quiz.correct) || 0;
        const wrong = Number(quiz.wrong) || 0;

        totalQuestions += total;
        correctAnswers += correct;
        wrongAnswers += wrong;

    });

    const accuracy = totalQuestions > 0
        ? Math.round((correctAnswers / totalQuestions) * 100)
        : 0;

    return {
        totalQuizzes: quizzes.length,
        totalQuestions,
        correctAnswers,
        wrongAnswers,
        accuracy
    };

}


// UPDATE OVERVIEW CARDS

function updateOverview(quizzes) {

    const stats = getQuizStatistics(quizzes);

    document.getElementById("totalQuizzes").textContent =
        stats.totalQuizzes;

    document.getElementById("averageAccuracy").textContent =
        stats.accuracy + "%";

    document.getElementById("correctAnswers").textContent =
        stats.correctAnswers;

    document.getElementById("wrongAnswers").textContent =
        stats.wrongAnswers;

    document.getElementById("ringAccuracy").textContent =
        stats.accuracy + "%";

    const ring = document.getElementById("accuracyRing");

    ring.style.background = `
        conic-gradient(
            var(--sage) ${stats.accuracy * 3.6}deg,
            #edf1f2 ${stats.accuracy * 3.6}deg
        )
    `;

}


// GET REVISION STATISTICS

function getRevisionStatistics() {

    const today = getDateKey();

    let completedToday = 0;
    let totalRevisionSessions = 0;
    let pending = 0;
    let topicsRevised = 0;

    revisionTopics.forEach(topic => {

        const completedDates = Array.isArray(topic.completedDates)
            ? topic.completedDates
            : [];

        totalRevisionSessions += Number(topic.revisionCount) || 0;

        completedToday += completedDates.filter(
            date => date === today
        ).length;

        if ((Number(topic.revisionCount) || 0) > 0) {
            topicsRevised++;
        }

        if (
            topic.nextRevision &&
            topic.nextRevision <= today &&
            !completedDates.includes(today)
        ) {
            pending++;
        }

    });

    const completionRate = revisionTopics.length > 0
        ? Math.round((topicsRevised / revisionTopics.length) * 100)
        : 0;

    return {
        totalTopics: revisionTopics.length,
        completedToday,
        totalRevisionSessions,
        pending,
        completionRate
    };

}


// UPDATE REVISION SECTION

function updateRevisionOverview() {

    const stats = getRevisionStatistics();

    document.getElementById("totalRevisions").textContent =
        stats.totalRevisionSessions;

    document.getElementById("revisionTotalTopics").textContent =
        stats.totalTopics;

    document.getElementById("revisionCompletedToday").textContent =
        stats.completedToday;

    document.getElementById("revisionPending").textContent =
        stats.pending;

    document.getElementById("revisionCompletionRate").textContent =
        stats.completionRate + "%";

    document.getElementById("revisionProgressFill").style.width =
        stats.completionRate + "%";

}


// LEARNING ACTIVITY

function getActivityData() {

    const days = periodFilter.value === "7"
        ? 7
        : periodFilter.value === "30"
            ? 30
            : 30;

    const activity = {};

    for (let i = days - 1; i >= 0; i--) {

        const date = new Date();

        date.setDate(date.getDate() - i);

        const key = getDateKey(date);

        activity[key] = 0;

    }


    // Count quiz attempts

    quizHistory.forEach(quiz => {

        const date = parseDate(quiz.date);

        if (!date) return;

        const key = getDateKey(date);

        if (key in activity) {
            activity[key]++;
        }

    });


    // Count completed revision sessions

    revisionTopics.forEach(topic => {

        const completedDates = Array.isArray(topic.completedDates)
            ? topic.completedDates
            : [];

        completedDates.forEach(date => {

            if (date in activity) {
                activity[date]++;
            }

        });

    });

    return activity;

}


// RENDER ACTIVITY CHART

function renderActivityChart() {

    const activity = getActivityData();

    const entries = Object.entries(activity);

    const total = entries.reduce(
        (sum, entry) => sum + entry[1],
        0
    );

    document.getElementById("weeklyActivityTotal").textContent = total;

    activityChart.innerHTML = "";

    const maxValue = Math.max(
        ...entries.map(entry => entry[1]),
        1
    );


    entries.forEach(([date, count]) => {

        const column = document.createElement("div");
        column.className = "chart-column";

        const wrapper = document.createElement("div");
        wrapper.className = "chart-bar-wrapper";

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        const height = count === 0
            ? 3
            : Math.max((count / maxValue) * 100, 8);

        bar.style.height = height + "%";
        bar.title = `${count} activities on ${date}`;

        const label = document.createElement("span");
        label.className = "chart-bar-label";

        label.textContent = new Date(
            date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short"
        });

        wrapper.appendChild(bar);

        column.append(wrapper, label);

        activityChart.appendChild(column);

    });

}


// SUBJECT-WISE PERFORMANCE

function renderSubjectPerformance(quizzes) {

    subjectList.innerHTML = "";

    document.getElementById("subjectEmpty").style.display =
        quizzes.length === 0 ? "block" : "none";

    if (quizzes.length === 0) return;


    const subjects = {};


    quizzes.forEach(quiz => {

        const subject = quiz.subject || "Other";

        if (!subjects[subject]) {

            subjects[subject] = {
                correct: 0,
                total: 0
            };

        }

        subjects[subject].correct += Number(quiz.correct) || 0;
        subjects[subject].total += Number(quiz.total) || 0;

    });


    Object.entries(subjects).forEach(([name, data]) => {

        const accuracy = data.total > 0
            ? Math.round((data.correct / data.total) * 100)
            : 0;


        const row = document.createElement("div");
        row.className = "subject-row";

        const subjectName = document.createElement("span");
        subjectName.className = "subject-name";
        subjectName.textContent = name;

        const track = document.createElement("div");
        track.className = "subject-track";

        const fill = document.createElement("div");
        fill.className = "subject-fill";
        fill.style.width = accuracy + "%";

        const score = document.createElement("span");
        score.className = "subject-score";
        score.textContent = accuracy + "%";

        track.appendChild(fill);

        row.append(subjectName, track, score);

        subjectList.appendChild(row);

    });

}


// RECENT QUIZ HISTORY

function renderQuizHistory(quizzes) {

    quizHistoryList.innerHTML = "";

    const historyEmpty = document.getElementById("historyEmpty");

    const recentQuizzes = [...quizzes]
        .sort((a, b) => {
            return new Date(b.date) - new Date(a.date);
        })
        .slice(0, 5);


    historyEmpty.style.display =
        recentQuizzes.length === 0 ? "block" : "none";


    recentQuizzes.forEach(quiz => {

        const total = Number(quiz.total) || 0;
        const correct = Number(quiz.correct) || 0;

        const accuracy = total > 0
            ? Math.round((correct / total) * 100)
            : 0;


        const item = document.createElement("div");
        item.className = "history-item";

        const icon = document.createElement("div");
        icon.className = "history-icon";
        icon.textContent = "✎";

        const info = document.createElement("div");
        info.className = "history-info";

        const title = document.createElement("h4");
        title.textContent = quiz.topic || quiz.subject || "Smart Quiz";

        const details = document.createElement("p");
        details.textContent =
            `${quiz.subject || "General"} • ${formatDate(quiz.date)}`;

        info.append(title, details);

        const score = document.createElement("div");
        score.className = "history-score";

        const percentage = document.createElement("strong");
        percentage.textContent = accuracy + "%";

        const scoreDetails = document.createElement("span");
        scoreDetails.textContent = `${correct}/${total} correct`;

        score.append(percentage, scoreDetails);

        item.append(icon, info, score);

        quizHistoryList.appendChild(item);

    });

}


// CALCULATE LEARNING STREAK

function calculateLearningStreak() {

    const activeDates = new Set();

    quizHistory.forEach(quiz => {

        const date = parseDate(quiz.date);

        if (date) {
            activeDates.add(getDateKey(date));
        }

    });


    revisionTopics.forEach(topic => {

        const completedDates = Array.isArray(topic.completedDates)
            ? topic.completedDates
            : [];

        completedDates.forEach(date => activeDates.add(date));

    });


    let streak = 0;

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    // A streak can continue from yesterday if today has no activity yet.

    if (!activeDates.has(getDateKey(today))) {
        today.setDate(today.getDate() - 1);
    }

    while (activeDates.has(getDateKey(today))) {

        streak++;

        today.setDate(today.getDate() - 1);

    }

    return streak;

}


// UPDATE STREAK

function updateLearningStreak() {

    const streak = calculateLearningStreak();

    document.getElementById("learningStreak").textContent =
        streak + (streak === 1 ? " Day" : " Days");

}


// DISPLAY DATE

function displayDate() {

    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        });

}


// MOBILE SIDEBAR

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

menuToggle.addEventListener("click", function () {
    sidebar.classList.toggle("show");
});


document.addEventListener("click", function (event) {

    if (
        window.innerWidth <= 850 &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        sidebar.classList.remove("show");
    }

});


// REFRESH ALL DATA

function renderProgress() {

    quizHistory = loadStorage(QUIZ_STORAGE_KEY);

    revisionTopics = loadStorage(REVISION_STORAGE_KEY);

    const filteredQuizzes = getFilteredQuizzes();

    updateOverview(filteredQuizzes);

    updateRevisionOverview();

    renderActivityChart();

    renderSubjectPerformance(filteredQuizzes);

    renderQuizHistory(filteredQuizzes);

    updateLearningStreak();

}


// PERIOD FILTER

periodFilter.addEventListener("change", renderProgress);


// INITIALIZE

displayDate();

renderProgress();