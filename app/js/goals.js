/* ==========================================================
   Objetivos semanales y mensuales
   ========================================================== */
const Goals = (() => {

    function init() {
        document.getElementById('add-goal-month').addEventListener('click', () => openAdd('month'));
        document.getElementById('add-goal-week').addEventListener('click', () => openAdd('week'));
        render();
    }

    function render() {
        renderBox('goals-month', 'goalsMonth');
        renderBox('goals-week', 'goalsWeek');
    }

    function renderBox(containerId, key) {
        const data = Storage.get();
        const c = document.getElementById(containerId);
        c.innerHTML = '';
        const list = data[key] || [];
        if (list.length === 0) {
            c.innerHTML = '<p class="muted text-center">No tienes objetivos aquí todavía.</p>';
            return;
        }
        list.forEach(g => {
            const el = document.createElement('div');
            el.className = 'goal-item' + (g.done ? ' done' : '');
            el.innerHTML = `
                <div class="goal-check">${g.done ? '✓' : ''}</div>
                <div class="goal-text">${escapeHtml(g.text)}</div>
                <button class="goal-remove" aria-label="Eliminar">×</button>
            `;
            el.querySelector('.goal-check').addEventListener('click', () => toggle(key, g.id));
            el.querySelector('.goal-text').addEventListener('click', () => toggle(key, g.id));
            el.querySelector('.goal-remove').addEventListener('click', () => remove(key, g.id));
            c.appendChild(el);
        });
    }

    function openAdd(scope) {
        const label = scope === 'month' ? 'del mes' : 'de la semana';
        UI.openModal(`
            <h3>Nuevo objetivo ${label}</h3>
            <div class="form-field">
                <label for="g-text">Objetivo</label>
                <input type="text" id="g-text" placeholder="Ej. Ir al gym 3 veces" autofocus>
            </div>
            <button class="btn-primary" id="save-goal">Guardar</button>
        `);
        document.getElementById('save-goal').addEventListener('click', () => {
            const text = document.getElementById('g-text').value.trim();
            if (!text) return;
            const key = scope === 'month' ? 'goalsMonth' : 'goalsWeek';
            Storage.update(data => {
                data[key].push({ id: Storage.uid(), text, done: false });
            });
            UI.closeModal();
            render();
        });
    }

    function toggle(key, id) {
        Storage.update(data => {
            const g = data[key].find(x => x.id === id);
            if (g) g.done = !g.done;
        });
        render();
    }

    function remove(key, id) {
        Storage.update(data => {
            data[key] = data[key].filter(x => x.id !== id);
        });
        render();
    }

    function escapeHtml(s) {
        return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }

    return { init, render };
})();
