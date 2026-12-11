
const tasksContainer = document.getElementById("tasksContainer");
const taskMessage = document.getElementById("taskMessage");

const searchInput = document.getElementById("searchTasks");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

let countdownInterval;

// Show messages
const showTaskMessage = (message, type = "error") => {
    taskMessage.textContent = message;
    taskMessage.className = `message-${type}`;
};

// Load dashboard statistics
const loadDashboardStats = async () => {
    try {
        const response = await fetch("/api/tasks/stats");
        if (!response.ok) throw new Error("Statistics failed");

        const result = await response.json();
        const stats = result.stats;

        document.getElementById("totalTasks").textContent = stats.total;
        document.getElementById("pendingTasks").textContent = stats.pending;
        document.getElementById("progressTasks").textContent = stats.inProgress;
        document.getElementById("completedTasks").textContent = stats.completed;
        document.getElementById("overdueTasks").textContent = stats.overdue;

    } catch (error) {
        console.error(error.message);
    }
};

// Format remaining time
const formatRemainingTime = (dueAt) => {
    const remaining = new Date(dueAt).getTime() - Date.now();

    if (remaining <= 0) return "Overdue";

    const totalSeconds = Math.floor(remaining / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) return `${days}d ${hours}h remaining`;
    if (hours > 0) return `${hours}h ${minutes}m remaining`;

    return `${minutes}m ${seconds}s remaining`;
};

// Create task card safely using DOM elements
const createTaskCard = (task) => {
    const card = document.createElement("article");
    card.className = "task-card";

    const heading = document.createElement("div");
    heading.className = "task-card-heading";

    const title = document.createElement("h3");
    title.textContent = task.title;

    const description = document.createElement("p");
    description.textContent = task.description || "No description provided.";

    const badges = document.createElement("div");
    badges.className = "task-badges";

    const priority = document.createElement("span");
    priority.className = `badge priority-${task.priority}`;
    priority.textContent = task.priority;

    const status = document.createElement("span");
    status.className = `badge status-${task.status}`;
    status.textContent = task.status.replace("-", " ");

    badges.append(priority, status);

    const deadline = document.createElement("p");
    deadline.className = "task-deadline";

    const date = new Date(task.dueAt);

    deadline.textContent = `Deadline: ${date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    })}`;

    const remaining = document.createElement("p");
    remaining.className = "task-remaining";
    remaining.dataset.dueAt = task.dueAt;
    remaining.textContent = formatRemainingTime(task.dueAt);

    if (remaining.textContent === "Overdue" && task.status !== "completed") {
        remaining.classList.add("overdue-text");
    }

    const actions = document.createElement("div");
    actions.className = "task-actions";

    if (task.status !== "completed") {
        const completeButton = document.createElement("button");
        completeButton.textContent = "Complete";
        completeButton.className = "complete-button";
        completeButton.addEventListener("click", () => completeTask(task._id));
        actions.appendChild(completeButton);
    }

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";
    deleteButton.addEventListener("click", () => deleteTask(task._id));

    actions.appendChild(deleteButton);

    heading.appendChild(title);

    card.append(
        heading,
        description,
        badges,
        deadline,
        remaining,
        actions
    );

    return card;
};

// Load tasks and filters
const loadTasks = async () => {
    try {
        tasksContainer.replaceChildren();

        const params = new URLSearchParams();

        if (searchInput.value.trim()) {
            params.set("search", searchInput.value.trim());
        }

        if (statusFilter.value) {
            params.set("status", statusFilter.value);
        }

        if (priorityFilter.value) {
            params.set("priority", priorityFilter.value);
        }

        const query = params.toString();

        const endpoint = query
            ? `/api/tasks/filter?${query}`
            : "/api/tasks";

        const response = await fetch(endpoint);

        if (!response.ok) {
            throw new Error("Unable to load tasks");
        }

        const result = await response.json();

        if (result.tasks.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "empty-message";
            emptyMessage.textContent = "No tasks found. Create your first task!";
            tasksContainer.appendChild(emptyMessage);
        } else {
            result.tasks.forEach(task => {
                tasksContainer.appendChild(createTaskCard(task));
            });
        }

        loadDashboardStats();

    } catch (error) {
        showTaskMessage(error.message);
    }
};

// Complete task
const completeTask = async (id) => {
    try {
        const response = await fetch(`/api/tasks/${id}/complete`, {
            method: "PATCH"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        showTaskMessage("Task completed successfully.", "success");
        loadTasks();

    } catch (error) {
        showTaskMessage(error.message);
    }
};

// Delete task
const deleteTask = async (id) => {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        const response = await fetch(`/api/tasks/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        showTaskMessage("Task deleted successfully.", "success");
        loadTasks();

    } catch (error) {
        showTaskMessage(error.message);
    }
};

// Live countdown
const startCountdown = () => {
    clearInterval(countdownInterval);

    countdownInterval = setInterval(() => {
        document.querySelectorAll(".task-remaining").forEach(element => {
            const value = formatRemainingTime(element.dataset.dueAt);

            element.textContent = value;
            element.classList.toggle("overdue-text", value === "Overdue");
        });
    }, 1000);
};

// Filter listeners
let searchTimeout;

searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(loadTasks, 400);
});

statusFilter.addEventListener("change", loadTasks);
priorityFilter.addEventListener("change", loadTasks);

// Initial load
loadTasks();
startCountdown();
