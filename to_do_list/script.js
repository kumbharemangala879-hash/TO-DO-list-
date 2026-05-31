const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");
const addBtn = document.getElementById("addBtn");

const searchInput = document.getElementById("searchInput");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

const filterButtons = document.querySelectorAll(".filter-btn");
const stickerButtons = document.querySelectorAll(".sticker-btn");

const markAllBtn = document.getElementById("markAllBtn");
const clearDoneBtn = document.getElementById("clearDoneBtn");

const quoteText = document.getElementById("quoteText");
const newQuoteBtn = document.getElementById("newQuoteBtn");

const toast = document.getElementById("toast");

let tasks = JSON.parse(localStorage.getItem("glowTasks")) || [];
let currentFilter = "all";
let editingId = null;

const quotes = [
    "Push yourself, because no one else is going to do it for you.",
    "Success is the sum of small efforts repeated daily.",
    "Dream big. Start small. Act now.",
    "Discipline is choosing what you want most over what you want now.",
    "Your future is created by what you do today.",
    "Stay focused. Stay consistent. Stay winning.",
    "One task at a time, one step closer to your goal.",
    "You do not need to be perfect, just consistent."
];

function saveTasks() {
    localStorage.setItem("glowTasks", JSON.stringify(tasks));
}

function showToast(message) {
    toast.innerText = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 1800);
}

function showRandomQuote() {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    quoteText.innerText = quotes[randomIndex];
}

function updateStats() {
    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;
    const percentage = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

    totalCount.innerText = tasks.length;
    activeCount.innerText = active;
    completedCount.innerText = completed;

    progressFill.style.width = percentage + "%";
    progressText.innerText = percentage + "%";
}

function getFilteredTasks() {
    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = filteredTasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = filteredTasks.filter(task => task.completed);
    }

    const searchValue = searchInput.value.toLowerCase().trim();

    if (searchValue !== "") {
        filteredTasks = filteredTasks.filter(task =>
            task.text.toLowerCase().includes(searchValue)
        );
    }

    return filteredTasks;
}

function formatDate(dateValue) {
    if (!dateValue) {
        return "No due date";
    }

    const date = new Date(dateValue + "T00:00:00");
    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function getDueClass(task) {
    if (!task.dueDate || task.completed) {
        return "badge-date";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(task.dueDate + "T00:00:00");
    due.setHours(0, 0, 0, 0);

    if (due < today) {
        return "badge-overdue";
    }

    if (due.getTime() === today.getTime()) {
        return "badge-today";
    }

    return "badge-date";
}

function getDueText(task) {
    if (!task.dueDate) {
        return "📅 No due date";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const due = new Date(task.dueDate + "T00:00:00");
    due.setHours(0, 0, 0, 0);

    if (!task.completed && due < today) {
        return "⚠️ Overdue";
    }

    if (!task.completed && due.getTime() === today.getTime()) {
        return "⏰ Due Today";
    }

    return "📅 " + formatDate(task.dueDate);
}

function renderTasks() {
    taskList.innerHTML = "";

    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = `task-item priority-${task.priority}`;

        if (task.completed) {
            li.classList.add("completed");
        }

        const leftDiv = document.createElement("div");
        leftDiv.className = "task-left";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.addEventListener("change", () => toggleTask(task.id));

        const contentDiv = document.createElement("div");
        contentDiv.className = "task-content";

        const taskText = document.createElement("p");
        taskText.className = "task-text";
        taskText.innerText = task.text;

        const metaDiv = document.createElement("div");
        metaDiv.className = "task-meta";

        const priorityBadge = document.createElement("span");
        priorityBadge.className = `badge badge-${task.priority}`;
        priorityBadge.innerText = task.priority.toUpperCase();

        const dateBadge = document.createElement("span");
        dateBadge.className = `badge ${getDueClass(task)}`;
        dateBadge.innerText = getDueText(task);

        metaDiv.appendChild(priorityBadge);
        metaDiv.appendChild(dateBadge);

        contentDiv.appendChild(taskText);
        contentDiv.appendChild(metaDiv);

        leftDiv.appendChild(checkbox);
        leftDiv.appendChild(contentDiv);

        const actionDiv = document.createElement("div");
        actionDiv.className = "task-actions";

        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.innerText = "Edit";
        editBtn.addEventListener("click", () => editTask(task.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.innerText = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        actionDiv.appendChild(editBtn);
        actionDiv.appendChild(deleteBtn);

        li.appendChild(leftDiv);
        li.appendChild(actionDiv);

        taskList.appendChild(li);
    });

    updateStats();
}

function addTask() {
    const text = taskInput.value.trim();
    const priority = priorityInput.value;
    const dueDate = dueDateInput.value;

    if (text === "") {
        showToast("Please enter a task first!");
        return;
    }

    if (editingId !== null) {
        tasks = tasks.map(task => {
            if (task.id === editingId) {
                return {
                    ...task,
                    text: text,
                    priority: priority,
                    dueDate: dueDate
                };
            }

            return task;
        });

        editingId = null;
        addBtn.innerText = "Add";
        showToast("Task updated successfully!");
    } else {
        const newTask = {
            id: Date.now(),
            text: text,
            priority: priority,
            dueDate: dueDate,
            completed: false
        };

        tasks.push(newTask);
        showToast("New task added!");
    }

    taskInput.value = "";
    priorityInput.value = "medium";
    dueDateInput.value = "";

    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            const updatedTask = {
                ...task,
                completed: !task.completed
            };

            if (updatedTask.completed) {
                showToast("Great job! Task completed 🎉");
                showRandomQuote();
            }

            return updatedTask;
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) {
        return;
    }

    taskInput.value = task.text;
    priorityInput.value = task.priority;
    dueDateInput.value = task.dueDate;

    editingId = id;
    addBtn.innerText = "Update";

    taskInput.focus();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
    showToast("Task deleted!");
}

function markAllDone() {
    if (tasks.length === 0) {
        showToast("No tasks available!");
        return;
    }

    tasks = tasks.map(task => {
        return {
            ...task,
            completed: true
        };
    });

    saveTasks();
    renderTasks();
    showToast("All tasks completed! 🌟");
    showRandomQuote();
}

function clearCompleted() {
    const completedTasks = tasks.filter(task => task.completed);

    if (completedTasks.length === 0) {
        showToast("No completed tasks to clear!");
        return;
    }

    tasks = tasks.filter(task => !task.completed);

    saveTasks();
    renderTasks();
    showToast("Completed tasks cleared!");
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

searchInput.addEventListener("input", renderTasks);

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        currentFilter = button.dataset.filter;
        renderTasks();
    });
});

stickerButtons.forEach(button => {
    button.addEventListener("click", () => {
        taskInput.value += button.dataset.sticker + " ";
        taskInput.focus();
    });
});

newQuoteBtn.addEventListener("click", showRandomQuote);
markAllBtn.addEventListener("click", markAllDone);
clearDoneBtn.addEventListener("click", clearCompleted);

showRandomQuote();
renderTasks();