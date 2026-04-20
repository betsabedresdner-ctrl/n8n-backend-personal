/* ==========================================================
   Hábitos diarios + calendario mensual
   ========================================================== */
const Habits = (() => {
    let currentDate = new Date();

    function init() {
        document.getElementById('prev-day').addEventListener('click', () => { shift(-1); });
        document.getElementById('next-day').addEventListener('click', () => { shift(1); });
        document.getElementById('add-habit-btn').addEventListener('click', openAddHabit);
        render();
    }

    function shift(days) {
        const d = new Date(currentDate);
        d.setDate(d.getDate() + days);
        if (d > new Date()) return;
        currentDate = d;
        render();
    }

    function render() {
        renderDate();
        renderList();
        renderCalendar();
    }

    function renderDate() {
        const label = document.getElementById('current-date');
        const today = Storage.todayKey();
        const key = Storage.todayKey(currentDate);
        if (key === today) {
            label.textContent = 'Hoy, ' + currentDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
        } else {
            label.textContent = currentDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
        }
    }

    function renderList() {
        const data = Storage.get();
        const key = Storage.todayKey(currentDate);
        const log = data.habitsLog[key] || {};
        const container = document.getElementById('habits-list');
        container.innerHTML = '';

        data.habitsDefs.forEach(h => {
            const done = !!log[h.id];
            const row = document.createElement('div');
            row.className = 'habit-item' + (done ? ' done' : '');
            row.innerHTML = `
                <div class="habit-check">${done ? '✓' : ''}</div>
                <div class="habit-name"><span style="margin-right:8px">${h.icon || '•'}</span>${h.name}</div>
                <button class="habit-remove" aria-label="Eliminar">×</button>
            `;
            row.querySelector('.habit-check').addEventListener('click', () => toggle(h.id));
            row.querySelector('.habit-name').addEventListener('click', () => toggle(h.id));
            row.querySelector('.habit-remove').addEventListener('click', (e) => {
                e.stopPropagation();
                if (UI.confirm(`¿Eliminar el hábito "${h.name}"?`)) removeHabit(h.id);
            });
            container.appendChild(row);
        });

        if (data.habitsDefs.length === 0) {
            container.innerHTML = '<p class="muted text-center">No tienes hábitos todavía. Añade el primero 👇</p>';
        }
    }

    function toggle(habitId) {
        const key = Storage.todayKey(currentDate);
        Storage.update(data => {
            data.habitsLog[key] = data.habitsLog[key] || {};
            data.habitsLog[key][habitId] = !data.habitsLog[key][habitId];
        });
        render();
        if (window.App) App.updateHome();
    }

    function removeHabit(id) {
        Storage.update(data => {
            data.habitsDefs = data.habitsDefs.filter(h => h.id !== id);
        });
        render();
    }

    function openAddHabit() {
        UI.openModal(`
            <h3>Nuevo hábito</h3>
            <div class="form-field">
                <label for="hname">Nombre</label>
                <input type="text" id="hname" placeholder="Ej. Caminar 30 min" autofocus>
            </div>
            <div class="form-field">
                <label for="hicon">Ícono (opcional)</label>
                <input type="text" id="hicon" placeholder="Ej. 🚶 o 💪" maxlength="2">
            </div>
            <button class="btn-primary" id="save-habit">Guardar</button>
        `);
        document.getElementById('save-habit').addEventListener('click', () => {
            const name = document.getElementById('hname').value.trim();
            const icon = document.getElementById('hicon').value.trim() || '•';
            if (!name) return;
            Storage.update(data => {
                data.habitsDefs.push({ id: Storage.uid(), name, icon });
            });
            UI.closeModal();
            render();
        });
    }

    function renderCalendar() {
        const data = Storage.get();
        const container = document.getElementById('calendar');
        container.innerHTML = '';

        const now = currentDate;
        const year = now.getFullYear();
        const month = now.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const totalDays = lastDay.getDate();
        const startWeekday = (firstDay.getDay() + 6) % 7; // Lunes=0

        ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].forEach(d => {
            const el = document.createElement('div');
            el.className = 'cal-weekday';
            el.textContent = d;
            container.appendChild(el);
        });

        for (let i = 0; i < startWeekday; i++) {
            const e = document.createElement('div');
            e.className = 'cal-cell empty';
            container.appendChild(e);
        }

        const todayKey = Storage.todayKey();
        const totalHabits = data.habitsDefs.length || 1;

        for (let d = 1; d <= totalDays; d++) {
            const dt = new Date(year, month, d);
            const key = Storage.todayKey(dt);
            const log = data.habitsLog[key] || {};
            const doneCount = Object.values(log).filter(Boolean).length;
            const ratio = doneCount / totalHabits;

            const cell = document.createElement('div');
            cell.className = 'cal-cell';
            if (key === todayKey) cell.classList.add('today');
            if (ratio >= 1) cell.classList.add('full');
            else if (ratio > 0) cell.classList.add('partial');
            cell.textContent = d;
            cell.addEventListener('click', () => {
                if (dt > new Date()) return;
                currentDate = dt;
                render();
            });
            container.appendChild(cell);
        }
    }

    function monthCompletionPercent() {
        const data = Storage.get();
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();
        const today = now.getDate();
        const totalHabits = data.habitsDefs.length || 1;
        let sum = 0;
        for (let d = 1; d <= today; d++) {
            const key = Storage.todayKey(new Date(year, month, d));
            const log = data.habitsLog[key] || {};
            sum += Object.values(log).filter(Boolean).length;
        }
        const total = totalHabits * today;
        return total ? Math.round((sum / total) * 100) : 0;
    }

    function weekCompletionPercent() {
        const data = Storage.get();
        const now = new Date();
        const totalHabits = data.habitsDefs.length || 1;
        // Semana inicia lunes
        const dow = (now.getDay() + 6) % 7;
        let sum = 0, days = 0;
        for (let i = 0; i <= dow; i++) {
            const dt = new Date(now);
            dt.setDate(now.getDate() - (dow - i));
            const log = data.habitsLog[Storage.todayKey(dt)] || {};
            sum += Object.values(log).filter(Boolean).length;
            days++;
        }
        const total = totalHabits * days;
        return total ? Math.round((sum / total) * 100) : 0;
    }

    function currentStreak() {
        const data = Storage.get();
        const totalHabits = data.habitsDefs.length || 1;
        let streak = 0;
        const d = new Date();
        while (true) {
            const log = data.habitsLog[Storage.todayKey(d)] || {};
            const done = Object.values(log).filter(Boolean).length;
            if (done >= Math.max(1, Math.ceil(totalHabits / 2))) {
                streak++;
                d.setDate(d.getDate() - 1);
            } else break;
        }
        return streak;
    }

    return { init, render, monthCompletionPercent, weekCompletionPercent, currentStreak };
})();
