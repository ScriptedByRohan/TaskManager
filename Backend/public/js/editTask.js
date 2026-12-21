const editTaskForm = document.getElementById("editTaskForm");
const taskMessage = document.getElementById("taskMessage");
const taskId = window.location.pathname.split("/")[2];

const showMessage = (message, type = "error") => {
    taskMessage.textContent = message;
    taskMessage.className = `message-${type}`;
};

// Convert a date into local YYYY-MM-DD format.
const getLocalDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Load existing task data.
const loadTask = async () => {
    try {
        const response = await fetch(`/api/tasks/${taskId}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not load task.");
        }

        const task = result.task;
        const dueDate = new Date(task.dueAt);

        document.getElementById("title").value = task.title;
        document.getElementById("description").value = task.description || "";
        document.getElementById("priority").value = task.priority;
        document.getElementById("status").value = task.status;
        document.getElementById("dueDate").value = getLocalDate(dueDate);

        document.getElementById("dueTime").value =
            `${String(dueDate.getHours()).padStart(2, "0")}:${String(dueDate.getMinutes()).padStart(2, "0")}`;

    } catch (error) {
        showMessage(error.message);
        editTaskForm.querySelector("button").disabled = true;
    }
};

// Update task.
editTaskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = editTaskForm.querySelector('button[type="submit"]');

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();
    const priority = document.getElementById("priority").value;
    const status = document.getElementById("status").value;
    const date = document.getElementById("dueDate").value;
    const time = document.getElementById("dueTime").value;

    if (!date || !time) {
        showMessage("Please select a deadline.");
        return;
    }

    const dueAt = new Date(`${date}T${time}`);

    if (Number.isNaN(dueAt.getTime()) || dueAt <= new Date()) {
        showMessage("Please select a future deadline.");
        return;
    }

    button.disabled = true;
    button.textContent = "Saving...";
    taskMessage.textContent = "";

    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                description,
                priority,
                status,
                dueAt: dueAt.toISOString()
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Task update failed.");
        }

        showMessage("Task updated successfully.", "success");

        window.location.href = "/dashboard";

    } catch (error) {
        showMessage(error.message);
    } finally {
        button.disabled = false;
        button.textContent = "Save Changes";
    }
});

loadTask();