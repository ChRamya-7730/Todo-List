const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const toast = document.getElementById('toast');
const confettiCanvas = document.getElementById('confetti');
const toggleThemeBtn = document.getElementById('toggleTheme');
const ctx = confettiCanvas.getContext('2d');

// === Confetti Setup ===
function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

function launchConfetti() {
  const particles = [];
  const duration = 1500;
  const end = Date.now() + duration;

  for (let i = 0; i < 150; i++) {
    particles.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      size: Math.random() * 8 + 2,
      speed: Math.random() * 4 + 2,
      angle: Math.random() * Math.PI * 2,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      tilt: Math.random() * 15,
      tiltSpeed: (Math.random() * 0.1) + 0.05,
    });
  }

  function update() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles.forEach(p => {
      p.y += p.speed;
      p.x += Math.sin(p.angle) * 2;
      p.tilt += p.tiltSpeed;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.tilt * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(0, 0, p.size, p.size / 2);
      ctx.restore();
    });
  }

  function animate() {
    update();
    if (Date.now() < end) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  animate();
}

// === Task Logic ===
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

function updateTaskCount() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  taskCount.textContent = `${total} Task(s), ${completed} Completed`;
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    if (task.status === 'completed') li.classList.add('completed');

    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = task.text;

    const btnContainer = document.createElement('div');
    btnContainer.className = 'status-buttons';

    const btnInProgress = document.createElement('button');
    btnInProgress.textContent = 'In Progress';
    btnInProgress.className = 'inprogress';

    const btnCompleted = document.createElement('button');
    btnCompleted.textContent = 'Completed';
    btnCompleted.className = 'completed';

    const btnEdit = document.createElement('button');
    btnEdit.textContent = 'Edit';
    btnEdit.className = 'edit-btn';

    const btnDelete = document.createElement('button');
    btnDelete.textContent = 'Delete';
    btnDelete.className = 'delete-btn';

    btnContainer.append(btnInProgress, btnCompleted, btnEdit, btnDelete);
    li.append(taskText, btnContainer);
    taskList.appendChild(li);

    // Event Listeners
    btnInProgress.onclick = () => {
      task.status = 'inprogress';
      saveTasks();
      renderTasks();
    };

    btnCompleted.onclick = () => {
      task.status = 'completed';
      saveTasks();
      renderTasks();
      showToast('🎉 Task Completed!');
      launchConfetti();
    };

    btnEdit.onclick = () => {
      const newText = prompt('Edit your task:', task.text);
      if (newText) {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
      }
    };

    btnDelete.onclick = () => {
      tasks = tasks.filter(t => t !== task);
      saveTasks();
      renderTasks();
    };
  });

  updateTaskCount();
}

// === Add Task ===
addTaskBtn.onclick = () => {
  const text = taskInput.value.trim();
  if (!text) return alert('Please enter a task!');
  tasks.push({ text, status: 'inprogress' });
  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
};

taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTaskBtn.click();
});

clearAllBtn.onclick = () => {
  if (tasks.length === 0) return alert('No tasks to clear.');
  if (confirm('Are you sure you want to clear all tasks?')) {
    tasks = [];
    saveTasks();
    renderTasks();
  }
};

// === Theme Toggle ===
toggleThemeBtn.onclick = () => {
  document.body.classList.toggle('light-mode');
  const mode = document.body.classList.contains('light-mode') ? 'light' : 'dark';
  localStorage.setItem('theme', mode);
};

// === Load Theme on Start ===
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
  document.body.classList.add('light-mode');
}

// === Init ===
renderTasks();
