// ======================================
// PADHAI REVISION SYSTEM
// ======================================


// ELEMENTS

const topicList = document.getElementById("topicList");
const emptyState = document.getElementById("emptyState");

const topicModal = document.getElementById("topicModal");
const topicForm = document.getElementById("topicForm");

const addTopicBtn = document.getElementById("addTopicBtn");
const emptyAddBtn = document.getElementById("emptyAddBtn");

const closeModal = document.getElementById("closeModal");
const cancelModal = document.getElementById("cancelModal");

const revisionFilter = document.getElementById("revisionFilter");

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");


// LOCAL STORAGE

const STORAGE_KEY = "padhai_revision_topics";

let topics = loadTopics();

let activityHistory = JSON.parse(
    localStorage.getItem("padhai_revision_activity") || "[]"
);


// DATE HELPERS

function dateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function parseDate(value) {
    const [year, month, day] = value.split("-").map(Number);

    return new Date(year, month - 1, day);
}


function addDays(dateString, days) {
    const date = parseDate(dateString);

    date.setDate(date.getDate() + days);

    return dateKey(date);
}


function formatDate(dateString) {
    return parseDate(dateString).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


function getToday() {
    return dateKey(new Date());
}


// LOAD AND SAVE DATA

function loadTopics() {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}


function saveTopics() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(topics));
}


function saveActivity() {
    localStorage.setItem(
        "padhai_revision_activity",
        JSON.stringify(activityHistory)
    );
}


// SPACED REPETITION INTERVALS

const revisionIntervals = [1, 3, 7, 14, 30];


// ADD ACTIVITY

function addActivity(message) {

    activityHistory.unshift({
        message: message,
        date: new Date().toISOString()
    });

    activityHistory = activityHistory.slice(0, 8);

    saveActivity();

    renderActivity();
}


// CURRENT DATE

function displayDate() {

    const dateElement = document.getElementById("currentDate");

    dateElement.textContent = new Date().toLocaleDateString(
        "en-IN",
        {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );
}


// MODAL FUNCTIONS

function openModal() {

    topicModal.classList.add("show");

    document.getElementById("firstRevision").value = getToday();

    document.getElementById("topicName").focus();
}


function hideModal() {

    topicModal.classList.remove("show");

    topicForm.reset();
}


addTopicBtn.addEventListener("click", openModal);

emptyAddBtn.addEventListener("click", openModal);

closeModal.addEventListener("click", hideModal);

cancelModal.addEventListener("click", hideModal);


topicModal.addEventListener("click", function(event) {

    if (event.target === topicModal) {
        hideModal();
    }

});


// ADD NEW TOPIC

topicForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("topicName").value.trim();

    const subject = document.getElementById("topicSubject").value;

    const firstRevision = document.getElementById("firstRevision").value;

    if (!name || !subject || !firstRevision) {
        alert("Please fill in all fields.");
        return;
    }

    if (firstRevision < getToday()) {
        alert("Please select today or a future date.");
        return;
    }

    const newTopic = {

        id: Date.now(),

        name: name,

        subject: subject,

        createdDate: getToday(),

        nextRevision: firstRevision,

        revisionCount: 0,

        completedDates: [],

        status: "active"

    };

    topics.unshift(newTopic);

    saveTopics();

    addActivity(`Added "${name}" to your revision schedule`);

    hideModal();

    renderAll();

});


// CHECK WHETHER TOPIC IS COMPLETED TODAY

function isCompletedToday(topic) {

    return topic.completedDates.includes(getToday());

}


// CHECK WHETHER TOPIC IS DUE

function isDue(topic) {

    return topic.nextRevision <= getToday() &&
        !isCompletedToday(topic);

}


// GET TOPIC STATUS

function getTopicStatus(topic) {

    if (isCompletedToday(topic)) {
        return "completed";
    }

    if (topic.nextRevision <= getToday()) {
        return "due";
    }

    return "upcoming";
}


// FILTER TOPICS

function getFilteredTopics() {

    const filter = revisionFilter.value;

    let filtered = [...topics];

    if (filter === "due") {
        filtered = filtered.filter(topic => isDue(topic));
    }

    else if (filter === "upcoming") {
        filtered = filtered.filter(topic =>
            topic.nextRevision > getToday()
        );
    }

    else if (filter === "completed") {
        filtered = filtered.filter(topic => isCompletedToday(topic));
    }

    // Sort due topics first, followed by upcoming topics.
    filtered.sort((a, b) => {

        const priority = {
            due: 0,
            upcoming: 1,
            completed: 2
        };

        return priority[getTopicStatus(a)] -
            priority[getTopicStatus(b)] ||
            a.nextRevision.localeCompare(b.nextRevision);

    });

    return filtered;
}


// RENDER TOPICS

function renderTopics() {

    const filteredTopics = getFilteredTopics();

    topicList.innerHTML = "";

    if (filteredTopics.length === 0) {

        emptyState.style.display = "block";

        return;

    }

    emptyState.style.display = "none";


    filteredTopics.forEach(topic => {

        const status = getTopicStatus(topic);

        let statusHTML = "";

        if (status === "due") {

            statusHTML = `
                <span class="due-tag">Due Today</span>
            `;

        }

        else if (status === "upcoming") {

            statusHTML = `
                <span class="due-tag">
                    Due ${formatDate(topic.nextRevision)}
                </span>
            `;

        }

        else {

            statusHTML = `
                <span class="completed-tag">Completed Today</span>
            `;

        }


        const card = document.createElement("div");

        card.className = "topic-card";

        const info = document.createElement("div");
        info.className = "topic-info";

        const title = document.createElement("h4");
        title.textContent = topic.name;

        const meta = document.createElement("div");
        meta.className = "topic-meta";

        const subject = document.createElement("span");
        subject.className = "subject-tag";
        subject.textContent = topic.subject;

        const count = document.createElement("span");
        count.textContent = `${topic.revisionCount} revisions completed`;

        const statusHolder = document.createElement("div");
        statusHolder.innerHTML = statusHTML;

        meta.append(subject, count, statusHolder);

        info.append(title, meta);


        const actions = document.createElement("div");
        actions.className = "topic-actions";

        if (status === "due") {

            const completeButton = document.createElement("button");

            completeButton.className = "complete-btn";
            completeButton.textContent = "✓ Complete";

            completeButton.addEventListener("click", function() {
                completeRevision(topic.id);
            });

            actions.appendChild(completeButton);

        }

        else if (status === "completed") {

            const completedLabel = document.createElement("span");

            completedLabel.className = "completed-label";
            completedLabel.textContent = "✓ Done";

            actions.appendChild(completedLabel);

        }


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete topic";

        deleteButton.addEventListener("click", function() {
            deleteTopic(topic.id);
        });

        actions.appendChild(deleteButton);


        card.append(info, actions);

        topicList.appendChild(card);

    });

}


// COMPLETE REVISION

function completeRevision(id) {

    const topic = topics.find(item => item.id === id);

    if (!topic) return;

    if (isCompletedToday(topic)) return;


    const currentDate = getToday();

    topic.completedDates.push(currentDate);

    topic.revisionCount++;


    // Schedule next revision.

    const intervalIndex = Math.min(
        topic.revisionCount - 1,
        revisionIntervals.length - 1
    );

    const nextInterval = revisionIntervals[intervalIndex];

    topic.nextRevision = addDays(currentDate, nextInterval);


    saveTopics();

    addActivity(`Completed revision of "${topic.name}"`);

    renderAll();

}


// DELETE TOPIC

function deleteTopic(id) {

    const topic = topics.find(item => item.id === id);

    if (!topic) return;

    const confirmDelete = confirm(
        `Are you sure you want to delete "${topic.name}"?`
    );

    if (!confirmDelete) return;

    topics = topics.filter(item => item.id !== id);

    saveTopics();

    addActivity(`Deleted "${topic.name}" from revision schedule`);

    renderAll();

}


// UPDATE STATISTICS

function updateStats() {

    const today = getToday();

    const total = topics.length;

    const due = topics.filter(topic => isDue(topic)).length;

    const completed = topics.filter(topic =>
        isCompletedToday(topic)
    ).length;

    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    document.getElementById("totalTopics").textContent = total;

    document.getElementById("dueTopics").textContent = due;

    document.getElementById("completedTopics").textContent = completed;

    document.getElementById("completionRate").textContent = rate + "%";


    document.getElementById("goalText").textContent =
        `${completed} / ${total} completed`;


    const progress = total === 0
        ? 0
        : (completed / total) * 100;


    document.getElementById("goalProgress").style.width =
        progress + "%";

}


// RENDER ACTIVITY

function renderActivity() {

    const activityList = document.getElementById("activityList");

    activityList.innerHTML = "";


    if (activityHistory.length === 0) {

        activityList.innerHTML = `
            <p class="no-activity">
                Your revision activity will appear here.
            </p>
        `;

        return;

    }


    activityHistory.slice(0, 5).forEach(activity => {

        const item = document.createElement("div");

        item.className = "activity-item";

        const icon = document.createElement("div");
        icon.className = "activity-icon";
        icon.textContent = "✓";

        const content = document.createElement("div");

        const message = document.createElement("strong");
        message.textContent = activity.message;

        const time = document.createElement("small");

        time.textContent = new Date(
            activity.date
        ).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit"
        });

        content.append(message, time);

        item.append(icon, content);

        activityList.appendChild(item);

    });

}


// RENDER EVERYTHING

function renderAll() {

    renderTopics();

    updateStats();

    renderActivity();

}


// FILTER EVENT

revisionFilter.addEventListener("change", renderTopics);


// MOBILE SIDEBAR

menuToggle.addEventListener("click", function() {

    sidebar.classList.toggle("show");

});


// CLOSE SIDEBAR WHEN CLICKING OUTSIDE

document.addEventListener("click", function(event) {

    if (
        window.innerWidth <= 850 &&
        !sidebar.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {

        sidebar.classList.remove("show");

    }

});


// INITIALIZE PAGE

displayDate();

renderAll();