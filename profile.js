// ==========================================
// PADHAI - MY PROFILE SYSTEM
// ==========================================


// STORAGE KEYS

const PROFILE_KEY = "padhai_user_profile";
const QUIZ_KEY = "padhai_quiz_history";
const REVISION_KEY = "padhai_revision_topics";


// ELEMENTS

const profileModal = document.getElementById("profileModal");
const profileForm = document.getElementById("profileForm");

const editProfileBtn = document.getElementById("editProfileBtn");
const editDetailsBtn = document.getElementById("editDetailsBtn");
const editPreferencesBtn = document.getElementById("editPreferencesBtn");

const closeModal = document.getElementById("closeModal");
const cancelModal = document.getElementById("cancelModal");

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");


// CUSTOM SUBJECT ELEMENTS

const otherCheckbox = document.getElementById("otherSubjectCheckbox");
const customSubjectGroup = document.getElementById("customSubjectGroup");
const customSubjectInput = document.getElementById("customSubjectInput");


// ==========================================
// DEFAULT PROFILE
// ==========================================

const defaultProfile = {
    name: "",
    email: "",
    college: "",
    course: "",
    preferredSubject: [],
    dailyGoal: "30 Minutes",
    learningLevel: "Beginner"
};


// ==========================================
// STORAGE FUNCTIONS
// ==========================================

function loadData(key, fallback) {

    try {

        const data = JSON.parse(localStorage.getItem(key));

        return data !== null ? data : fallback;

    } catch (error) {

        console.error("Storage error:", error);

        return fallback;

    }

}


function saveData(key, data) {

    try {

        localStorage.setItem(key, JSON.stringify(data));

        return true;

    } catch (error) {

        console.error("Could not save data:", error);

        alert("Unable to save changes in your browser.");

        return false;

    }

}


// ==========================================
// LOAD PROFILE
// ==========================================

let profile = {
    ...defaultProfile,
    ...loadData(PROFILE_KEY, {})
};


// CONVERT OLD SINGLE SUBJECT DATA TO ARRAY

if (typeof profile.preferredSubject === "string") {

    profile.preferredSubject = profile.preferredSubject
        ? [profile.preferredSubject]
        : [];

}


// ==========================================
// DISPLAY DATE
// ==========================================

function displayDate() {

    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        });

}


// ==========================================
// DISPLAY PROFILE INFORMATION
// ==========================================

function displayProfile() {

    const name = profile.name.trim();

    document.getElementById("displayName").textContent =
        name || "Your Name";

    document.getElementById("displayEmail").textContent =
        profile.email || "your@email.com";

    document.getElementById("fullName").textContent =
        name || "Not added";

    document.getElementById("emailAddress").textContent =
        profile.email || "Not added";

    document.getElementById("collegeName").textContent =
        profile.college || "Not added";

    document.getElementById("courseName").textContent =
        profile.course || "Not added";


    // DISPLAY MULTIPLE SUBJECTS

    const subjects = Array.isArray(profile.preferredSubject)
        ? profile.preferredSubject
        : [];

    document.getElementById("preferredSubject").textContent =
        subjects.length > 0
            ? subjects.map(subject =>
                subject.startsWith("Custom: ")
                    ? subject.replace("Custom: ", "")
                    : subject
              ).join(", ")
            : "Not selected";


    document.getElementById("dailyGoal").textContent =
        profile.dailyGoal || "30 Minutes";

    document.getElementById("learningLevel").textContent =
        profile.learningLevel || "Beginner";


    // PROFILE INITIAL

    const avatar = document.getElementById("profileAvatar");

    avatar.textContent = name
        ? name.charAt(0).toUpperCase()
        : "A";

}


// ==========================================
// OPEN PROFILE MODAL
// ==========================================

function openModal() {

    document.getElementById("nameInput").value =
        profile.name;

    document.getElementById("emailInput").value =
        profile.email;

    document.getElementById("collegeInput").value =
        profile.college;

    document.getElementById("courseInput").value =
        profile.course;


    // RESTORE SELECTED SUBJECT CHECKBOXES

    const selectedSubjects = Array.isArray(profile.preferredSubject)
        ? profile.preferredSubject
        : [];

    const customSubject = selectedSubjects.find(
        subject => subject.startsWith("Custom: ")
    );

    document.querySelectorAll(
        'input[name="preferredSubject"]'
    ).forEach(checkbox => {

        if (checkbox.value === "Other") {

            checkbox.checked = Boolean(customSubject);

        } else {

            checkbox.checked = selectedSubjects.includes(checkbox.value);

        }

    });


    // RESTORE CUSTOM SUBJECT

    if (customSubjectGroup && customSubjectInput) {

        customSubjectGroup.style.display =
            customSubject ? "block" : "none";

        customSubjectInput.value = customSubject
            ? customSubject.replace("Custom: ", "")
            : "";

    }


    document.getElementById("goalInput").value =
        profile.dailyGoal;

    document.getElementById("levelInput").value =
        profile.learningLevel;

    profileModal.classList.add("active");

    document.body.style.overflow = "hidden";

}


// ==========================================
// CUSTOM SUBJECT FIELD
// ==========================================

if (otherCheckbox && customSubjectGroup) {

    otherCheckbox.addEventListener("change", function () {

        customSubjectGroup.style.display =
            this.checked ? "block" : "none";

        if (!this.checked) {

            customSubjectInput.value = "";

        }

    });

}


// ==========================================
// CLOSE PROFILE MODAL
// ==========================================

function hideModal() {

    profileModal.classList.remove("active");

    document.body.style.overflow = "";

}


editProfileBtn.addEventListener("click", openModal);

editDetailsBtn.addEventListener("click", openModal);

editPreferencesBtn.addEventListener("click", openModal);

closeModal.addEventListener("click", hideModal);

cancelModal.addEventListener("click", hideModal);


// CLOSE MODAL BY CLICKING OUTSIDE

profileModal.addEventListener("click", function (event) {

    if (event.target === profileModal) {
        hideModal();
    }

});


// CLOSE MODAL WITH ESCAPE KEY

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        hideModal();
    }

});


// ==========================================
// SAVE PROFILE INFORMATION
// ==========================================

profileForm.addEventListener("submit", function (event) {

    event.preventDefault();


    // GET CHECKED SUBJECTS

    let selectedSubjects = Array.from(
        document.querySelectorAll(
            'input[name="preferredSubject"]:checked'
        )
    )
    .filter(checkbox => checkbox.value !== "Other")
    .map(checkbox => checkbox.value);


    // SAVE CUSTOM SUBJECT

    if (otherCheckbox && otherCheckbox.checked) {

        const customValue = customSubjectInput.value.trim();

        if (!customValue) {

            alert("Please enter your custom subject.");

            customSubjectInput.focus();

            return;

        }

        selectedSubjects.push("Custom: " + customValue);

    }


    const updatedProfile = {

        name: document.getElementById("nameInput").value.trim(),

        email: document.getElementById("emailInput").value.trim(),

        college: document.getElementById("collegeInput").value.trim(),

        course: document.getElementById("courseInput").value.trim(),

        preferredSubject: selectedSubjects,

        dailyGoal: document.getElementById("goalInput").value,

        learningLevel: document.getElementById("levelInput").value

    };


    if (!updatedProfile.name) {

        alert("Please enter your full name.");

        return;

    }


    const saved = saveData(PROFILE_KEY, updatedProfile);

    if (!saved) return;


    profile = updatedProfile;

    displayProfile();

    hideModal();

    alert("Your profile has been updated successfully!");

});


// ==========================================
// LOAD QUIZ STATISTICS
// ==========================================

function updateLearningSummary() {

    const quizzes = loadData(QUIZ_KEY, []);

    const revisions = loadData(REVISION_KEY, []);

    let totalCorrect = 0;
    let totalQuestions = 0;


    // QUIZ STATISTICS

    quizzes.forEach(quiz => {

        totalCorrect += Number(quiz.correct) || 0;

        totalQuestions += Number(quiz.total) || 0;

    });


    const averageAccuracy = totalQuestions > 0
        ? Math.round((totalCorrect / totalQuestions) * 100)
        : 0;


    document.getElementById("summaryQuizzes").textContent =
        quizzes.length;

    document.getElementById("summaryAccuracy").textContent =
        averageAccuracy + "%";


    // REVISION STATISTICS

    let totalRevisionSessions = 0;

    revisions.forEach(topic => {

        totalRevisionSessions +=
            Number(topic.revisionCount) || 0;

    });


    document.getElementById("summaryRevisions").textContent =
        totalRevisionSessions;

    document.getElementById("summaryTopics").textContent =
        revisions.length;

}


// ==========================================
// MOBILE SIDEBAR
// ==========================================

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


// ==========================================
// INITIALIZE PROFILE PAGE
// ==========================================

function initializeProfile() {

    displayDate();

    displayProfile();

    updateLearningSummary();

}


initializeProfile();