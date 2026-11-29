
// =====================================
// ARJUNA - DEMO AUTHENTICATION
// =====================================

const USERS_KEY = "studyflow_users";
const CURRENT_USER_KEY = "studyflow_current_user";

const authScreen = document.getElementById("auth-screen");
const appContainer = document.getElementById("app-container");
const registerPanel = document.getElementById("register-panel");
const loginPanel = document.getElementById("login-panel");

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");

const registerName = document.getElementById("register-name");
const registerEmail = document.getElementById("register-email");
const registerPassword = document.getElementById("register-password");

const loginEmail = document.getElementById("login-email");
const loginPassword = document.getElementById("login-password");

const profileName = document.getElementById("profile-name");
const profileAvatar = document.getElementById("profile-avatar");
const logoutButton = document.getElementById("logout-button");

let currentUser = null;

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch (error) {
        console.error("Could not read accounts:", error);
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function userStorageKey(dataName) {
    return "studyflow_user_" + currentUser.id + "_" + dataName;
}

function readUserData(dataName, fallbackValue) {
    try {
        const savedData = localStorage.getItem(userStorageKey(dataName));
        return savedData ? JSON.parse(savedData) : fallbackValue;
    } catch (error) {
        console.error("Could not read " + dataName + ":", error);
        return fallbackValue;
    }
}

function writeUserData(dataName, value) {
    try {
        localStorage.setItem(userStorageKey(dataName), JSON.stringify(value));
    } catch (error) {
        console.error("Could not save " + dataName + ":", error);
        alert("Unable to save data in this browser.");
    }
}

function showAuthPanel(panelName) {
    registerPanel.hidden = panelName !== "register";
    loginPanel.hidden = panelName !== "login";
}

document.getElementById("show-login").addEventListener("click", function() {
    showAuthPanel("login");
});

document.getElementById("show-register").addEventListener("click", function() {
    showAuthPanel("register");
});

function migrateOldDataToNewUser(user) {
    const oldTasks = localStorage.getItem("studyflow_tasks");
    const newTasksKey = "studyflow_user_" + user.id + "_tasks";

    if (oldTasks && !localStorage.getItem(newTasksKey)) {
        localStorage.setItem(newTasksKey, oldTasks);
    }

    const oldSessions = localStorage.getItem("studyflow_focus_sessions");
    const newSessionsKey = "studyflow_user_" + user.id + "_focus_sessions";

    if (oldSessions && !localStorage.getItem(newSessionsKey)) {
        localStorage.setItem(newSessionsKey, oldSessions);
    }
}

registerForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = registerName.value.trim();
    const email = registerEmail.value.trim().toLowerCase();
    const password = registerPassword.value;

    if (!name || !email || password.length < 6) {
        alert("Please enter your name, a valid email, and a password with at least 6 characters.");
        return;
    }

    const users = getUsers();

    const accountExists = users.some(function(user) {
        return user.email === email;
    });

    if (accountExists) {
        alert("An account with this email already exists. Please log in.");
        showAuthPanel("login");
        loginEmail.value = email;
        return;
    }

    const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        password: password
    };

    users.push(newUser);
    saveUsers(users);
    migrateOldDataToNewUser(newUser);

    registerForm.reset();
    startUserSession(newUser);

    alert("Your Arjuna account has been created successfully.");
});

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const email = loginEmail.value.trim().toLowerCase();
    const password = loginPassword.value;

    const user = getUsers().find(function(account) {
        return account.email === email && account.password === password;
    });

    if (!user) {
        alert("Incorrect email or password. Please try again.");
        return;
    }

    loginForm.reset();
    startUserSession(user);
});

function startUserSession(user) {
    currentUser = user;
    localStorage.setItem(CURRENT_USER_KEY, user.id);

    authScreen.hidden = true;
    appContainer.hidden = false;

    profileName.textContent = user.name;
    profileAvatar.textContent = user.name.charAt(0).toUpperCase();

    loadUserWorkspace();
}

function logout() {
    pauseTimerForLogout();

    localStorage.removeItem(CURRENT_USER_KEY);
    currentUser = null;

    appContainer.hidden = true;
    authScreen.hidden = false;

    showAuthPanel("login");
    loginForm.reset();
}

logoutButton.addEventListener("click", logout);


// =====================================
// SUBJECT MANAGER
// =====================================

const subjectForm = document.getElementById("subject-form");
const subjectNameInput = document.getElementById("subject-name");
const subjectList = document.getElementById("subject-list");
const subjectSubmit = document.getElementById("subject-submit");
const cancelSubjectEdit = document.getElementById("cancel-subject-edit");

let subjects = [];
let editingSubjectName = null;

function saveSubjects() {
    writeUserData("subjects", subjects);
}

function renderSubjectOptions(selectedValue) {
    taskSubject.innerHTML = "";

    const taskPlaceholder = document.createElement("option");
    taskPlaceholder.value = "";
    taskPlaceholder.textContent = subjects.length
        ? "Select subject"
        : "Add a subject first";

    taskSubject.appendChild(taskPlaceholder);

    subjects.forEach(function(subject) {
        const option = document.createElement("option");
        option.value = subject;
        option.textContent = subject;
        taskSubject.appendChild(option);
    });

    if (selectedValue && subjects.includes(selectedValue)) {
        taskSubject.value = selectedValue;
    }

    const noteSubjectSelect = document.getElementById("note-subject");

    if (noteSubjectSelect) {
        const selectedNoteSubject = noteSubjectSelect.value;

        noteSubjectSelect.innerHTML = "";

        const generalOption = document.createElement("option");
        generalOption.value = "";
        generalOption.textContent = "General Note";

        noteSubjectSelect.appendChild(generalOption);

        subjects.forEach(function(subject) {
            const option = document.createElement("option");
            option.value = subject;
            option.textContent = subject;
            noteSubjectSelect.appendChild(option);
        });

        if (subjects.includes(selectedNoteSubject)) {
            noteSubjectSelect.value = selectedNoteSubject;
        }
    }
}

function renderSubjects() {
    subjectList.innerHTML = "";

    if (subjects.length === 0) {
        const emptyText = document.createElement("p");
        emptyText.className = "subject-empty";
        emptyText.textContent =
            "No subjects added yet. Add your first subject above.";

        subjectList.appendChild(emptyText);
    }

    subjects.forEach(function(subject) {
        const chip = document.createElement("div");
        chip.className = "subject-chip";

        const name = document.createElement("span");
        name.textContent = subject;

        const actions = document.createElement("div");
        actions.className = "subject-chip-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            subjectNameInput.value = subject;
            editingSubjectName = subject;

            subjectSubmit.textContent = "Update Subject";
            cancelSubjectEdit.hidden = false;

            subjectNameInput.focus();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "subject-delete";

        deleteButton.addEventListener("click", function() {
            const subjectIsUsedInTasks = tasks.some(function(task) {
                return task.subject === subject;
            });

            const subjectIsUsedInNotes = notes.some(function(note) {
                return note.subject === subject;
            });

            if (subjectIsUsedInTasks || subjectIsUsedInNotes) {
                alert("This subject is linked to a task or note. Update or delete those items first.");
                return;
            }

            if (!confirm('Delete the subject "' + subject + '"?')) {
                return;
            }

            subjects = subjects.filter(function(item) {
                return item !== subject;
            });

            saveSubjects();
            renderSubjects();
            renderSubjectOptions();
        });

        actions.append(editButton, deleteButton);
        chip.append(name, actions);
        subjectList.appendChild(chip);
    });

    renderSubjectOptions(taskSubject.value);
}

function resetSubjectEdit() {
    editingSubjectName = null;
    subjectForm.reset();

    subjectSubmit.textContent = "+ Add Subject";
    cancelSubjectEdit.hidden = true;
}

subjectForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newName = subjectNameInput.value.trim();

    if (!newName) return;

    const duplicate = subjects.some(function(subject) {
        return subject.toLowerCase() === newName.toLowerCase() &&
            subject !== editingSubjectName;
    });

    if (duplicate) {
        alert("This subject already exists.");
        return;
    }

    if (editingSubjectName !== null) {
        const oldName = editingSubjectName;

        subjects = subjects.map(function(subject) {
            return subject === oldName ? newName : subject;
        });

        tasks = tasks.map(function(task) {
            return task.subject === oldName
                ? { ...task, subject: newName }
                : task;
        });

        saveTasks();

        notes = notes.map(function(note) {
            return note.subject === oldName
                ? { ...note, subject: newName }
                : note;
        });

        saveNotes();
        renderNotes();
    } else {
        subjects.push(newName);
    }

    saveSubjects();
    resetSubjectEdit();
    renderSubjects();
    renderTasks();
});

cancelSubjectEdit.addEventListener("click", resetSubjectEdit);


// =====================================
// NAVIGATION
// =====================================

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("page-title");

function showPage(pageName) {
    pages.forEach(function(page) {
        page.classList.remove("active");
    });

    navLinks.forEach(function(link) {
        link.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageName + "-page");

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    const selectedLink = document.querySelector(
        '.nav-link[data-page="' + pageName + '"]'
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
    }

    pageTitle.textContent =
        pageName.charAt(0).toUpperCase() + pageName.slice(1);
}

document.querySelectorAll("[data-page]").forEach(function(button) {
    button.addEventListener("click", function() {
        showPage(button.dataset.page);
    });
});


// =====================================
// TASK MANAGER - HTML ELEMENTS
// =====================================

const taskForm = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskSubject = document.getElementById("task-subject");
const taskDate = document.getElementById("task-date");
const taskPriority = document.getElementById("task-priority");

const taskList = document.getElementById("task-list");
const taskSearch = document.getElementById("task-search");
const taskFilter = document.getElementById("task-filter");

const taskCount = document.getElementById("task-count");
const formHeading = document.getElementById("form-heading");
const taskSubmit = document.getElementById("task-submit");
const cancelEdit = document.getElementById("cancel-edit");

let tasks = [];
let editingTaskId = null;

function loadTasks() {
    const savedTasks = readUserData("tasks", []);
    return Array.isArray(savedTasks) ? savedTasks : [];
}

function saveTasks() {
    writeUserData("tasks", tasks);
}


// =====================================
// ADD OR UPDATE TASK
// =====================================

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const subject = taskSubject.value;
    const date = taskDate.value;
    const priority = taskPriority.value;

    if (!title || !subject || !date) {
        alert("Please fill in all required fields.");
        return;
    }

    if (editingTaskId !== null) {
        tasks = tasks.map(function(task) {
            if (String(task.id) === String(editingTaskId)) {
                return {
                    ...task,
                    title: title,
                    subject: subject,
                    dueDate: date,
                    priority: priority
                };
            }

            return task;
        });
    } else {
        tasks.push({
            id: Date.now(),
            title: title,
            subject: subject,
            dueDate: date,
            priority: priority,
            completed: false
        });
    }

    saveTasks();

    taskForm.reset();
    resetEditMode();
    renderTasks();
});


// =====================================
// DISPLAY TASKS
// =====================================

function renderTasks() {
    taskList.innerHTML = "";

    const searchText = taskSearch.value.toLowerCase().trim();
    const filterValue = taskFilter.value;

    const filteredTasks = tasks.filter(function(task) {
        const matchesSearch = task.title.toLowerCase().includes(searchText);

        let matchesFilter = true;

        if (filterValue === "pending") {
            matchesFilter = !task.completed;
        } else if (filterValue === "completed") {
            matchesFilter = task.completed;
        } else if (["High", "Medium", "Low"].includes(filterValue)) {
            matchesFilter = task.priority === filterValue;
        }

        return matchesSearch && matchesFilter;
    });

    taskCount.textContent = filteredTasks.length + " Tasks";

    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("div");
        emptyMessage.className = "empty-state";

        const heading = document.createElement("h4");
        heading.textContent = tasks.length === 0
            ? "No tasks yet"
            : "No matching tasks";

        const description = document.createElement("p");
        description.textContent = tasks.length === 0
            ? "Add your first task to get started."
            : "Try changing your search or filter.";

        emptyMessage.append(heading, description);
        taskList.appendChild(emptyMessage);
    }

    filteredTasks.forEach(function(task) {
        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        const taskDetails = document.createElement("div");
        taskDetails.className = "task-details";

        // Visible completion checkbox and label
        const completionLabel = document.createElement("label");
        completionLabel.className = "task-completion";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = Boolean(task.completed);

        checkbox.setAttribute(
            "aria-label",
            task.completed
                ? "Mark " + task.title + " as pending"
                : "Mark " + task.title + " as completed"
        );

        const completionText = document.createElement("span");
        completionText.className = "task-completion-text";

        completionText.textContent = task.completed
            ? "Completed"
            : "Mark as complete";

        // Save completion status immediately
        checkbox.addEventListener("change", function() {
            const taskId = String(task.id);

            tasks = tasks.map(function(item) {
                return String(item.id) === taskId
                    ? { ...item, completed: checkbox.checked }
                    : item;
            });

            saveTasks();
            renderTasks();
        });

        completionLabel.append(checkbox, completionText);

        const textContainer = document.createElement("div");

        const title = document.createElement("h4");
        title.className = "task-title";
        title.textContent = task.title;

        const info = document.createElement("div");
        info.className = "task-info";

        const subject = document.createElement("span");
        subject.textContent = task.subject;

        const date = document.createElement("span");
        date.textContent = "Due: " + task.dueDate;

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority;

        info.append(subject, date, priority);
        textContainer.append(title, info);

        taskDetails.append(completionLabel, textContainer);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "task-action-btn";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = task.id;

        const deleteButton = document.createElement("button");
        deleteButton.className = "task-action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;

        actions.append(editButton, deleteButton);

        taskItem.append(taskDetails, actions);
        taskList.appendChild(taskItem);
    });

    updateDashboard();
}


// =====================================
// EDIT, DELETE AND COMPLETE TASKS
// =====================================

function editTask(id) {
    const task = tasks.find(function(item) {
        return String(item.id) === String(id);
    });

    if (!task) return;

    taskTitle.value = task.title;
    renderSubjectOptions(task.subject);
    taskDate.value = task.dueDate;
    taskPriority.value = task.priority;

    editingTaskId = task.id;

    formHeading.textContent = "Edit Task";
    taskSubmit.textContent = "Update Task";
    cancelEdit.hidden = false;

    showPage("tasks");
    taskTitle.focus();
}

function resetEditMode() {
    editingTaskId = null;

    formHeading.textContent = "Add New Task";
    taskSubmit.textContent = "+ Add Task";
    cancelEdit.hidden = true;
}

cancelEdit.addEventListener("click", function() {
    taskForm.reset();
    resetEditMode();
});

taskList.addEventListener("click", function(event) {
    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const action = actionButton.dataset.action;
    const taskId = actionButton.dataset.id;

    if (action === "edit") {
        editTask(taskId);
    }

    if (action === "delete") {
        if (!confirm("Are you sure you want to delete this task?")) {
            return;
        }

        tasks = tasks.filter(function(task) {
            return String(task.id) !== String(taskId);
        });

        if (String(editingTaskId) === String(taskId)) {
            taskForm.reset();
            resetEditMode();
        }

        saveTasks();
        renderTasks();
    }
});

taskSearch.addEventListener("input", renderTasks);
taskFilter.addEventListener("change", renderTasks);


// =====================================
// DASHBOARD STATISTICS
// =====================================

function updateDashboard() {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return Boolean(task.completed);
    }).length;

    const pending = total - completed;

    document.getElementById("total-tasks").textContent = total;
    document.getElementById("completed-tasks").textContent = completed;
    document.getElementById("pending-tasks").textContent = pending;

    const dashboardList = document.getElementById("dashboard-task-list");
    dashboardList.innerHTML = "";

    if (total === 0) {
        const message = document.createElement("div");
        message.className = "empty-state";

        const heading = document.createElement("h4");
        heading.textContent = "No tasks yet";

        const description = document.createElement("p");
        description.textContent = "Add your first task to get started.";

        const addButton = document.createElement("button");
        addButton.className = "primary-button";
        addButton.textContent = "Add a Task";

        addButton.addEventListener("click", function() {
            showPage("tasks");
        });

        message.append(heading, description, addButton);
        dashboardList.appendChild(message);
        return;
    }

    tasks.slice(0, 4).forEach(function(task) {
        const item = document.createElement("div");
        item.className = "dashboard-task";

        const name = document.createElement("span");
        name.textContent = task.title;

        const status = document.createElement("span");
        status.textContent = task.completed ? "Completed" : "Pending";

        status.className = task.completed
            ? "task-status done"
            : "task-status pending";

        item.append(name, status);
        dashboardList.appendChild(item);
    });
}


// =====================================
// NOTES MANAGER
// =====================================

const noteForm = document.getElementById("note-form");
const noteTitleInput = document.getElementById("note-title");
const noteSubjectSelect = document.getElementById("note-subject");
const noteContentInput = document.getElementById("note-content");
const noteList = document.getElementById("notes-list");
const noteSearch = document.getElementById("notes-search");
const notesCount = document.getElementById("notes-count");
const noteFormHeading = document.getElementById("note-form-heading");
const noteSubmit = document.getElementById("note-submit");
const noteCancel = document.getElementById("note-cancel");

let notes = [];
let editingNoteId = null;

function saveNotes() {
    writeUserData("notes", notes);
}

function resetNoteForm() {
    editingNoteId = null;

    noteForm.reset();

    noteFormHeading.textContent = "Create a Note";
    noteSubmit.textContent = "Save Note";
    noteCancel.hidden = true;
}

function renderNotes() {
    const searchTerm = noteSearch.value.trim().toLowerCase();

    const filteredNotes = notes.filter(function(note) {
        return note.title.toLowerCase().includes(searchTerm) ||
            note.content.toLowerCase().includes(searchTerm) ||
            (note.subject || "").toLowerCase().includes(searchTerm);
    });

    noteList.innerHTML = "";

    notesCount.textContent = notes.length +
        (notes.length === 1 ? " note saved" : " notes saved");

    if (filteredNotes.length === 0) {
        const empty = document.createElement("p");
        empty.className = "note-empty";

        empty.textContent = notes.length === 0
            ? "No notes yet. Create your first study note."
            : "No notes match your search.";

        noteList.appendChild(empty);
        return;
    }

    filteredNotes.slice().sort(function(a, b) {
        return b.updatedAt - a.updatedAt;
    }).forEach(function(note) {
        const card = document.createElement("article");
        card.className = "note-item";

        const title = document.createElement("h4");
        title.textContent = note.title;

        const meta = document.createElement("p");
        meta.className = "note-meta";

        meta.textContent = (note.subject || "General Note") +
            " · " + new Date(note.updatedAt).toLocaleDateString();

        const preview = document.createElement("p");
        preview.className = "note-preview";
        preview.textContent = note.content;

        const actions = document.createElement("div");
        actions.className = "note-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "task-action-btn";
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {
            editingNoteId = note.id;

            noteTitleInput.value = note.title;
            noteSubjectSelect.value = note.subject || "";
            noteContentInput.value = note.content;

            noteFormHeading.textContent = "Edit Note";
            noteSubmit.textContent = "Update Note";
            noteCancel.hidden = false;

            showPage("notes");
            noteTitleInput.focus();
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "task-action-btn delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            if (!confirm('Delete the note "' + note.title + '"?')) {
                return;
            }

            notes = notes.filter(function(item) {
                return String(item.id) !== String(note.id);
            });

            if (String(editingNoteId) === String(note.id)) {
                resetNoteForm();
            }

            saveNotes();
            renderNotes();
        });

        actions.append(editButton, deleteButton);
        card.append(title, meta, preview, actions);

        noteList.appendChild(card);
    });
}

noteForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = noteTitleInput.value.trim();
    const content = noteContentInput.value.trim();
    const subject = noteSubjectSelect.value;

    if (!title || !content) {
        alert("Please enter a note title and note content.");
        return;
    }

    if (editingNoteId !== null) {
        notes = notes.map(function(note) {
            return String(note.id) === String(editingNoteId)
                ? {
                    ...note,
                    title: title,
                    content: content,
                    subject: subject,
                    updatedAt: Date.now()
                }
                : note;
        });
    } else {
        notes.push({
            id: Date.now().toString(),
            title: title,
            content: content,
            subject: subject,
            updatedAt: Date.now()
        });
    }

    saveNotes();
    resetNoteForm();
    renderNotes();
});

noteCancel.addEventListener("click", resetNoteForm);
noteSearch.addEventListener("input", renderNotes);


// =====================================
// FOCUS TIMER - POMODORO + 50/10
// =====================================

const TIMER_TECHNIQUES = {
    pomodoro: { focus: 25, short: 5 },
    "50-10": { focus: 50, short: 10 }
};

const timerTechniqueSelect = document.getElementById("timer-technique");
const timerDisplay = document.getElementById("timer-display");
const timerLabel = document.getElementById("timer-label");
const timerStartButton = document.getElementById("timer-start");
const timerResetButton = document.getElementById("timer-reset");
const timerMessage = document.getElementById("timer-message");
const sessionCountDisplay = document.getElementById("session-count");
const focusDurationLabel = document.getElementById("focus-duration-label");
const breakDurationLabel = document.getElementById("break-duration-label");
const timerModeButtons = document.querySelectorAll(".timer-mode-btn");

let timerTechnique = "pomodoro";
let timerMode = "focus";
let timerRemaining = 25 * 60;
let timerRunning = false;
let timerEndAt = null;
let timerInterval = null;
let focusSessions = 0;

function getTimerDurations() {
    return TIMER_TECHNIQUES[timerTechnique] || TIMER_TECHNIQUES.pomodoro;
}

function formatTimerTime(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
    return minutes + ":" + remainingSeconds;
}

function updateTimerDisplay() {
    timerDisplay.textContent = formatTimerTime(timerRemaining);

    timerLabel.textContent = timerMode === "focus"
        ? "TIME TO STUDY"
        : "TIME TO REST";

    timerStartButton.textContent = timerRunning
        ? "Pause"
        : (timerRemaining === getTimerDurations()[timerMode] * 60
            ? "Start"
            : "Resume");

    timerModeButtons.forEach(function(button) {
        button.classList.toggle("active", button.dataset.mode === timerMode);
    });

    focusDurationLabel.textContent = getTimerDurations().focus + " min";
    breakDurationLabel.textContent = getTimerDurations().short + " min";
    sessionCountDisplay.textContent = focusSessions;
}

function saveTimerState() {
    writeUserData("timer_state", {
        technique: timerTechnique,
        mode: timerMode,
        remaining: timerRemaining,
        running: timerRunning,
        endAt: timerEndAt
    });
}

function stopTimerInterval() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function saveFocusSessions() {
    writeUserData("focus_sessions", focusSessions);

    sessionCountDisplay.textContent = focusSessions;
    document.getElementById("focus-sessions").textContent = focusSessions;
}

function completeTimerMode() {
    stopTimerInterval();

    timerRunning = false;
    timerEndAt = null;

    if (timerMode === "focus") {
        focusSessions++;
        saveFocusSessions();

        timerMode = "short";
        timerRemaining = getTimerDurations().short * 60;

        timerMessage.textContent =
            "🎉 Study session complete! Time for a break.";
    } else {
        timerMode = "focus";
        timerRemaining = getTimerDurations().focus * 60;

        timerMessage.textContent =
            "☀️ Break complete! Ready for another study session?";
    }

    updateTimerDisplay();
    saveTimerState();
}

function tickTimer() {
    if (!timerRunning || timerEndAt === null) return;

    timerRemaining = Math.max(
        0,
        Math.ceil((timerEndAt - Date.now()) / 1000)
    );

    updateTimerDisplay();

    if (timerRemaining <= 0) {
        completeTimerMode();
    }
}

function startOrPauseTimer() {
    if (timerRunning) {
        timerRemaining = Math.max(
            0,
            Math.ceil((timerEndAt - Date.now()) / 1000)
        );

        timerRunning = false;
        timerEndAt = null;

        stopTimerInterval();

        timerMessage.textContent =
            "Timer paused. Resume when you are ready.";

        updateTimerDisplay();
        saveTimerState();

        return;
    }

    if (timerRemaining <= 0) {
        timerRemaining = getTimerDurations()[timerMode] * 60;
    }

    timerRunning = true;
    timerEndAt = Date.now() + timerRemaining * 1000;

    timerMessage.textContent = timerMode === "focus"
        ? "🏹 Stay focused. One task at a time!"
        : "☕ Relax and recharge.";

    updateTimerDisplay();
    saveTimerState();

    stopTimerInterval();
    timerInterval = setInterval(tickTimer, 250);
}

function resetTimer() {
    stopTimerInterval();

    timerRunning = false;
    timerEndAt = null;
    timerRemaining = getTimerDurations()[timerMode] * 60;

    timerMessage.textContent =
        "Timer reset. Start when you are ready.";

    updateTimerDisplay();
    saveTimerState();
}

function changeTimerMode(mode) {
    if (mode !== "focus" && mode !== "short") return;

    stopTimerInterval();

    timerRunning = false;
    timerEndAt = null;
    timerMode = mode;
    timerRemaining = getTimerDurations()[mode] * 60;

    timerMessage.textContent = mode === "focus"
        ? "Ready for a focused study session?"
        : "Take a moment to recharge.";

    updateTimerDisplay();
    saveTimerState();
}

function changeTimerTechnique() {
    const selected = timerTechniqueSelect.value;

    if (!TIMER_TECHNIQUES[selected]) return;

    stopTimerInterval();

    timerRunning = false;
    timerEndAt = null;
    timerTechnique = selected;
    timerMode = "focus";
    timerRemaining = getTimerDurations().focus * 60;

    writeUserData("timer_preferences", {
        technique: timerTechnique
    });

    timerMessage.textContent = selected === "50-10"
        ? "🔥 Deep Focus selected: 50 minutes study, 10 minutes break."
        : "🍅 Pomodoro selected: 25 minutes study, 5 minutes break.";

    updateTimerDisplay();
    saveTimerState();
}

function pauseTimerForLogout() {
    if (!currentUser || !timerRunning) return;

    timerRemaining = Math.max(
        0,
        Math.ceil((timerEndAt - Date.now()) / 1000)
    );

    timerRunning = false;
    timerEndAt = null;

    stopTimerInterval();
    saveTimerState();
}

timerTechniqueSelect.addEventListener("change", changeTimerTechnique);
timerStartButton.addEventListener("click", startOrPauseTimer);
timerResetButton.addEventListener("click", resetTimer);

timerModeButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        changeTimerMode(button.dataset.mode);
    });
});

function initializeTimerForUser() {
    stopTimerInterval();

    const preferences = readUserData(
        "timer_preferences",
        { technique: "pomodoro" }
    );

    timerTechnique = TIMER_TECHNIQUES[preferences.technique]
        ? preferences.technique
        : "pomodoro";

    timerTechniqueSelect.value = timerTechnique;

    const savedSessions = readUserData("focus_sessions", 0);

    focusSessions = Array.isArray(savedSessions)
        ? savedSessions.length
        : Math.max(0, Number(savedSessions) || 0);

    sessionCountDisplay.textContent = focusSessions;

    document.getElementById("focus-sessions").textContent =
        focusSessions;

    const savedState = readUserData("timer_state", null);

    timerMode = savedState &&
        (savedState.mode === "focus" || savedState.mode === "short")
        ? savedState.mode
        : "focus";

    const maximum = getTimerDurations()[timerMode] * 60;

    timerRemaining = savedState && Number.isFinite(savedState.remaining)
        ? Math.max(0, Math.min(maximum, savedState.remaining))
        : maximum;

    timerRunning = false;
    timerEndAt = null;

    if (savedState && savedState.running &&
        Number.isFinite(savedState.endAt)) {

        const secondsLeft = Math.ceil(
            (savedState.endAt - Date.now()) / 1000
        );

        if (secondsLeft > 0) {
            timerRemaining = Math.min(maximum, secondsLeft);
            timerRunning = true;
            timerEndAt = savedState.endAt;

            timerInterval = setInterval(tickTimer, 250);
        } else {
            timerRemaining = 0;
            timerRunning = true;
            timerEndAt = savedState.endAt;

            completeTimerMode();
            return;
        }
    }

    updateTimerDisplay();

    if (!timerRunning) {
        saveTimerState();
    }
}


// =====================================
// LOAD A STUDENT'S WORKSPACE
// =====================================

function loadUserWorkspace() {
    tasks = loadTasks();

    subjects = readUserData("subjects", null);

    if (!Array.isArray(subjects)) {
        subjects = [
            "Data Structures",
            "Java",
            "Mathematics",
            "DBMS"
        ];

        saveSubjects();
    }

    notes = readUserData("notes", []);

    if (!Array.isArray(notes)) {
        notes = [];
    }

    renderSubjects();
    renderSubjectOptions();
    renderTasks();
    renderNotes();

    initializeTimerForUser();

    showPage("dashboard");
}


// =====================================
// INITIAL SESSION CHECK
// =====================================

function restoreSession() {
    const savedUserId = localStorage.getItem(CURRENT_USER_KEY);

    if (!savedUserId) {
        authScreen.hidden = false;
        appContainer.hidden = true;
        showAuthPanel("register");
        return;
    }

    const savedUser = getUsers().find(function(user) {
        return user.id === savedUserId;
    });

    if (!savedUser) {
        localStorage.removeItem(CURRENT_USER_KEY);

        authScreen.hidden = false;
        appContainer.hidden = true;

        showAuthPanel("login");
        return;
    }

    startUserSession(savedUser);
}

restoreSession();