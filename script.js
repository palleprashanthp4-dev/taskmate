
const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const taskModalElement = document.getElementById("taskModal");

const taskModal = new bootstrap.Modal(taskModalElement);

const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");

let tasks = [];
let currentFilter = "all";

// Load tasks from browser storage
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("taskmate_tasks");
        const parsedTasks = savedTasks ? JSON.parse(savedTasks) : [];

        tasks = Array.isArray(parsedTasks) ? parsedTasks : [];
    } catch (error) {
        tasks = [];
        console.error("Could not load tasks:", error);
    }
}

// Save tasks
function saveTasks() {
    try {
        localStorage.setItem("taskmate_tasks", JSON.stringify(tasks));
    } catch (error) {
        alert("Unable to save tasks in browser storage.");
        console.error(error);
    }
}

// Show current date
function showDate() {
    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });
}

// Create a task element safely
function createTaskElement(task) {
    const item = document.createElement("div");
    item.className = `task-item ${task.completed ? "completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task as completed");

    checkbox.addEventListener("change", () => {
        toggleTask(task.id);
    });

    const details = document.createElement("div");
    details.className = "task-details";

    const title = document.createElement("h4");
    title.className = "task-title";
    title.textContent = task.title;

    const description = document.createElement("p");
    description.className = "task-description";
    description.textContent = task.description || "No description";

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const category = document.createElement("span");
    category.className = "task-tag";
    category.textContent = task.category || "Personal";

    const priority = document.createElement("span");
    priority.className =
        "task-tag priority-" + (task.priority || "medium").toLowerCase();
    priority.textContent = (task.priority || "Medium") + " Priority";

    meta.append(category, priority);

    details.append(title, description, meta);

    if (task.dueDate) {
        const date = document.createElement("p");
        date.className = "task-date";
        date.textContent = "Due: " + task.dueDate;
        details.appendChild(date);
    }

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.innerHTML = '<i class="bi bi-trash"></i>';
    deleteButton.setAttribute("aria-label", "Delete task");

    deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
    });

    item.append(checkbox, details, deleteButton);

    return item;
}

// Display tasks
function displayTasks() {
    taskList.replaceChildren();

    const searchText = searchInput.value.toLowerCase().trim();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            (task.description || "").toLowerCase().includes(searchText);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "completed" && task.completed) ||
            (currentFilter === "pending" && !task.completed);

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("i");
        icon.className = "bi bi-clipboard-check";

        const heading = document.createElement("strong");
        heading.textContent = "No tasks found";

        const message = document.createElement("p");
        message.textContent = "Add a new task to get started.";

        empty.append(icon, heading, message);
        taskList.appendChild(empty);
    } else {
        filteredTasks.forEach(task => {
            taskList.appendChild(createTaskElement(task));
        });
    }

    updateStatistics();
}

// Add a task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();

    if (!title) {
        alert("Please enter a task title.");
        return;
    }

    const newTask = {
        id: crypto.randomUUID(),
        title: title,
        description: document.getElementById("taskDescription").value.trim(),
        category: document.getElementById("taskCategory").value,
        priority: document.getElementById("taskPriority").value,
        dueDate: document.getElementById("taskDate").value,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);

    saveTasks();
    displayTasks();

    taskForm.reset();
    taskModal.hide();
});

// Open modal
document.getElementById("openTaskModal").addEventListener("click", () => {
    taskForm.reset();
    taskModal.show();
});

// Complete or reopen task
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    displayTasks();
}

// Delete task
function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();
}

// Update statistics
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("progressText").textContent =
        percentage + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";
}

// Search
searchInput.addEventListener("input", displayTasks);

// Filter dropdown
filterSelect.addEventListener("change", function() {
    currentFilter = this.value;
    displayTasks();
});

// Sidebar navigation
document.querySelectorAll(".sidebar-nav .nav-link").forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        document.querySelectorAll(".sidebar-nav .nav-link")
            .forEach(nav => nav.classList.remove("active"));

        this.classList.add("active");

        currentFilter = this.dataset.filter;
        filterSelect.value = currentFilter;

        displayTasks();
    });
});

// Start application
showDate();
loadTasks();
displayTasks();
