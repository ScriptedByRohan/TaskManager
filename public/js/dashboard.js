const tasksContainer = document.getElementById("tasksContainer");
const taskMessage = document.getElementById("taskMessage");
const searchInput = document.getElementById("searchTasks");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
const sortFilter = document.getElementById("sortFilter");

let countdownInterval;
// Show messages
const showTaskMessage = (message, type = "error") => {//here type = "error is the default parameter"
    taskMessage.textContent = message; //textContent is used to change the element inside the text
    taskMessage.className = `message-${type}`;
};
// Load dashboard statistics

const loadDashboardStats = async () => { 
    try {
        const response = await fetch("/api/tasks/stats");//fetch sends an http requests , api/tasks/stats are the backend api endpoints 

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Statistics failed");
        }

        const stats = result.stats;

        document.getElementById("totalTasks").textContent = stats.total;
        document.getElementById("pendingTasks").textContent = stats.pending;
        document.getElementById("progressTasks").textContent = stats.inProgress;
        document.getElementById("completedTasks").textContent = stats.completed;
        document.getElementById("overdueTasks").textContent = stats.overdue;

    } catch (error) {
        console.error("Dashboard statistics error:", error);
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
// Format file size
const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`; 
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};


// Upload attachments
const uploadTaskAttachments = async (taskId, files, button) => {
    if (!files || files.length === 0) {
        showTaskMessage("Please select files first.");
        return;
    }

    if (files.length > 5) {
        showTaskMessage("You can upload a maximum of 5 files at once.");
        return;
    }

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    for (const file of files) {
        if (!allowedTypes.includes(file.type)) {
            showTaskMessage(`${file.name}: Unsupported file type.`);
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showTaskMessage(`${file.name}: Maximum file size is 5 MB.`);
            return;
        }
    }

    const formData = new FormData();

    Array.from(files).forEach(file => {
        formData.append("attachments", file);
    });     

    button.disabled = true;
    button.textContent = "Uploading...";
    try {
        const response = await fetch(`/api/tasks/${taskId}/attachments`, {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Upload failed.");
        }

        showTaskMessage("Attachments uploaded successfully.", "success");

        await loadTasks();

    } catch (error) {
        showTaskMessage(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "+ Attach Files";
    }
};


// Delete attachment
const deleteTaskAttachment = async (taskId, attachmentId) => {
    if (!confirm("Are you sure you want to delete this attachment?")) {
        return;
    }

    try {
        const response = await fetch(
            `/api/tasks/${taskId}/attachments/${attachmentId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Deletion failed.");
        }

        showTaskMessage("Attachment deleted successfully.", "success");

        await loadTasks();

    } catch (error) {
        showTaskMessage(error.message);
    }
};


// Create attachment section for each task

// Create attachment section for each task

const createAttachmentSection = (task) => {
    const section = document.createElement("section");
    section.className = "task-attachments";

    // Attachment heading
    const header = document.createElement("button");
    header.type = "button";
    header.className = "attachment-toggle";

    const heading = document.createElement("span");
    heading.textContent = `Attachments (${task.attachments?.length || 0})`;

    const arrow = document.createElement("span");
    arrow.className = "attachment-arrow";
    arrow.textContent = "⌄";

    header.append(heading, arrow);

    // Collapsible content
    const content = document.createElement("div");
    content.className = "attachment-content";
    content.hidden = true;

    const list = document.createElement("div");
    list.className = "attachment-list";

    if (!task.attachments || task.attachments.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No attachments yet.";
        empty.className = "no-attachments";
        list.appendChild(empty);
    } else {
        task.attachments.forEach(attachment => {
            const item = document.createElement("div");
            item.className = "attachment-item";

            const link = document.createElement("a");
            link.href = `/api/tasks/${task._id}/attachments/${attachment._id}`;
            link.textContent = attachment.originalName;
            link.title = attachment.originalName;

            const size = document.createElement("span");
            size.textContent = formatFileSize(attachment.size || 0);

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Remove";
            deleteButton.className = "attachment-delete";

            deleteButton.addEventListener("click", () => {
                deleteTaskAttachment(task._id, attachment._id);
            });

            item.append(link, size, deleteButton);
            list.appendChild(item);
        });
    }

    // Hidden file input
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.multiple = true;
    fileInput.accept = ".pdf,.jpg,.jpeg,.png,.webp";
    fileInput.hidden = true;

    // Attach button
    const attachButton = document.createElement("button");
    attachButton.type = "button";
    attachButton.textContent = "+ Attach Files";
    attachButton.className = "attachment-upload-button";

    attachButton.addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", () => {
        const files = Array.from(fileInput.files);

        if (files.length > 0) {
            uploadTaskAttachments(task._id, files, attachButton);
        }

        fileInput.value = "";
    });

    content.append(list, fileInput, attachButton);

    // Expand and collapse
    header.addEventListener("click", () => {
        content.hidden = !content.hidden;
        arrow.classList.toggle("open", !content.hidden);
    });

    section.append(header, content);

    return section;
};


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

        if (task.status === "completed") {
            remaining.textContent = "Completed";
            } else {
                remaining.dataset.dueAt = task.dueAt;
                remaining.textContent = formatRemainingTime(task.dueAt);

                if (remaining.textContent === "Overdue") {
                    remaining.classList.add("overdue-text");
                }
            }

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const attachmentsSection = createAttachmentSection(task);
    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.className = "edit-button";
    editButton.addEventListener("click", () => {
        window.location.href = `/tasks/${task._id}/edit`;
    });
    actions.appendChild(editButton);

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
    attachmentsSection,
    actions
);
    return card;
};
// Load tasks and filters
const loadTasks = async () => {
    try {
        tasksContainer.replaceChildren();
        
        const params = new URLSearchParams();
        params.set("sort", sortFilter.value);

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
        const endpoint = `/api/tasks/filter?${query}`;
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
        document.querySelectorAll(".task-remaining[data-due-at]").forEach(element => {    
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
sortFilter.addEventListener("change", loadTasks);

// Initial load
loadTasks();
startCountdown();