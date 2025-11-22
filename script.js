const timerElement = document.getElementById('timer');
const wantInput = document.getElementById('wantInput');
const addBtn = document.getElementById('addBtn');
const wantsList = document.getElementById('wantsList');

const API_URL = 'http://localhost:3000/wants';

/**
 * Function to calculate the time remaining until the next midnight (00:00:00).
 */
function updateTimer() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diff = midnight - now;
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);
    const h = hours.toString().padStart(2, '0');
    const m = minutes.toString().padStart(2, '0');
    const s = seconds.toString().padStart(2, '0');
    timerElement.textContent = `${h}:${m}:${s}`;
}

updateTimer();
setInterval(updateTimer, 1000);

/**
 * Fetch all wants from the server and render them.
 */
async function fetchWants() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        if (data.message === 'success') {
            wantsList.innerHTML = ''; // Clear existing list
            data.data.forEach(want => renderWant(want));
        }
    } catch (error) {
        console.error('Error fetching wants:', error);
    }
}

/**
 * Render a single want item to the DOM.
 * @param {Object} want - The want object from the database.
 */
function renderWant(want) {
    const li = document.createElement('li');
    if (want.completed) {
        li.classList.add('completed');
    }

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!want.completed;
    checkbox.addEventListener('change', async function () {
        const newCompletedState = checkbox.checked;
        // Optimistic UI update
        if (newCompletedState) {
            li.classList.add('completed');
        } else {
            li.classList.remove('completed');
        }

        try {
            await fetch(`${API_URL}/${want.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ completed: newCompletedState })
            });
        } catch (error) {
            console.error('Error updating want:', error);
            // Revert UI if error
            checkbox.checked = !newCompletedState;
            if (newCompletedState) {
                li.classList.remove('completed');
            } else {
                li.classList.add('completed');
            }
        }
    });

    // Text
    const span = document.createElement('span');
    span.textContent = want.text;

    // Delete Button
    const deleteBtn = document.createElement('button');
    deleteBtn.innerHTML = '&times;';
    deleteBtn.className = 'delete-btn';
    deleteBtn.title = 'Delete want';
    deleteBtn.addEventListener('click', async function () {
        try {
            await fetch(`${API_URL}/${want.id}`, {
                method: 'DELETE'
            });
            li.remove();
        } catch (error) {
            console.error('Error deleting want:', error);
        }
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    wantsList.appendChild(li);
}

/**
 * Add a new want to the server and DOM.
 */
async function addWant() {
    const text = wantInput.value.trim();
    if (text === "") return;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: text })
        });
        const data = await response.json();
        if (data.message === 'success') {
            renderWant(data.data);
            wantInput.value = "";
            wantInput.focus();
        }
    } catch (error) {
        console.error('Error adding want:', error);
    }
}

addBtn.addEventListener('click', addWant);

wantInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        addWant();
    }
});

// Initial fetch
fetchWants();
