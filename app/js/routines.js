/* ==========================================================
   Rutinas de entrenamiento
   ========================================================== */
const Routines = (() => {

    function init() {
        document.getElementById('add-routine-btn').addEventListener('click', () => openRoutineForm());
        render();
    }

    function render() {
        const data = Storage.get();
        const list = document.getElementById('routines-list');
        list.innerHTML = '';

        if (data.routines.length === 0) {
            list.innerHTML = '<p class="muted text-center">Aún no tienes rutinas. Crea tu primer entrenamiento 🏋️</p>';
            return;
        }

        data.routines.forEach(r => {
            const card = document.createElement('div');
            card.className = 'routine-card';
            card.innerHTML = `
                <div class="routine-header">
                    <div>
                        <div class="routine-name">${escapeHtml(r.name)}</div>
                        <div class="routine-day">${r.day || ''}</div>
                    </div>
                    <button class="btn-ghost" data-action="edit">✎</button>
                </div>
                <div class="exercises-list"></div>
                <div class="routine-actions">
                    <button class="btn-primary" data-action="log" style="margin:0">Registrar sesión</button>
                    <button class="btn-danger" data-action="delete">Borrar</button>
                </div>
            `;

            const exList = card.querySelector('.exercises-list');
            if (r.exercises.length === 0) {
                exList.innerHTML = '<p class="muted">Sin ejercicios. Pulsa ✎ para añadir.</p>';
            } else {
                r.exercises.forEach(ex => {
                    const row = document.createElement('div');
                    row.className = 'exercise-row';
                    row.innerHTML = `
                        <span class="ex-name">${escapeHtml(ex.name)}</span>
                        <span class="ex-meta">${ex.sets || '-'}×${ex.reps || '-'}</span>
                        <span class="ex-meta">${ex.weight ? ex.weight + 'kg' : ''}</span>
                        <span class="ex-meta">${ex.rpe ? 'RPE ' + ex.rpe : ''}</span>
                    `;
                    exList.appendChild(row);
                });
            }

            card.querySelector('[data-action="edit"]').addEventListener('click', () => openRoutineForm(r.id));
            card.querySelector('[data-action="log"]').addEventListener('click', () => openSessionLog(r.id));
            card.querySelector('[data-action="delete"]').addEventListener('click', () => {
                if (UI.confirm(`¿Eliminar la rutina "${r.name}"?`)) remove(r.id);
            });
            list.appendChild(card);
        });
    }

    function openRoutineForm(id) {
        const data = Storage.get();
        const existing = id ? data.routines.find(r => r.id === id) : null;
        const r = existing || { id: Storage.uid(), name: '', day: '', exercises: [], sessions: [] };

        let exercises = JSON.parse(JSON.stringify(r.exercises));

        const renderModal = () => {
            UI.openModal(`
                <h3>${existing ? 'Editar rutina' : 'Nueva rutina'}</h3>
                <div class="form-field">
                    <label for="r-name">Nombre</label>
                    <input type="text" id="r-name" value="${escapeAttr(r.name)}" placeholder="Ej. Entreno 1 - Pierna">
                </div>
                <div class="form-field">
                    <label for="r-day">Día (opcional)</label>
                    <select id="r-day">
                        <option value="">—</option>
                        ${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo']
                            .map(d => `<option ${r.day === d ? 'selected' : ''}>${d}</option>`).join('')}
                    </select>
                </div>

                <h3 style="margin-top:20px">Ejercicios</h3>
                <div id="ex-builder"></div>
                <button class="btn-secondary" id="add-ex-btn">+ Añadir ejercicio</button>

                <button class="btn-primary" id="save-routine" style="margin-top:18px">Guardar rutina</button>
            `);

            const builder = document.getElementById('ex-builder');

            const drawExercises = () => {
                builder.innerHTML = '';
                exercises.forEach((ex, idx) => {
                    const box = document.createElement('div');
                    box.className = 'exercise-row';
                    box.style.cssText = 'grid-template-columns:1fr;gap:8px;padding:12px;margin-bottom:8px;background:var(--cream)';
                    box.innerHTML = `
                        <input type="text" placeholder="Nombre del ejercicio" data-k="name" value="${escapeAttr(ex.name)}">
                        <div class="form-row">
                            <input type="number" placeholder="Series" data-k="sets" value="${ex.sets || ''}" inputmode="numeric">
                            <input type="text" placeholder="Reps (ej. 8-12)" data-k="reps" value="${escapeAttr(ex.reps || '')}">
                        </div>
                        <div class="form-row">
                            <input type="number" step="0.5" placeholder="Peso kg" data-k="weight" value="${ex.weight || ''}" inputmode="decimal">
                            <input type="text" placeholder="RPE (ej. 7-8)" data-k="rpe" value="${escapeAttr(ex.rpe || '')}">
                        </div>
                        <input type="text" placeholder="Notas / técnica" data-k="notes" value="${escapeAttr(ex.notes || '')}">
                        <button class="btn-danger" data-remove style="text-align:left;padding:4px 0">Eliminar ejercicio</button>
                    `;
                    box.querySelectorAll('input').forEach(inp => {
                        inp.addEventListener('input', (e) => {
                            exercises[idx][e.target.dataset.k] = e.target.value;
                        });
                    });
                    box.querySelector('[data-remove]').addEventListener('click', () => {
                        exercises.splice(idx, 1);
                        drawExercises();
                    });
                    builder.appendChild(box);
                });
            };
            drawExercises();

            document.getElementById('add-ex-btn').addEventListener('click', () => {
                exercises.push({ name: '', sets: '', reps: '', weight: '', rpe: '', notes: '' });
                drawExercises();
            });

            document.getElementById('save-routine').addEventListener('click', () => {
                const name = document.getElementById('r-name').value.trim();
                if (!name) { UI.toast('Ponle un nombre'); return; }
                const day = document.getElementById('r-day').value;
                const clean = exercises.filter(e => e.name.trim()).map(e => ({
                    name: e.name.trim(),
                    sets: e.sets,
                    reps: e.reps,
                    weight: e.weight,
                    rpe: e.rpe,
                    notes: e.notes
                }));
                Storage.update(data => {
                    const idx = data.routines.findIndex(x => x.id === r.id);
                    const saved = { ...r, name, day, exercises: clean };
                    if (idx >= 0) data.routines[idx] = saved;
                    else data.routines.push(saved);
                });
                UI.closeModal();
                UI.toast('Rutina guardada ✓');
                render();
            });
        };
        renderModal();
    }

    function openSessionLog(id) {
        const data = Storage.get();
        const r = data.routines.find(x => x.id === id);
        if (!r) return;

        UI.openModal(`
            <h3>Registrar sesión</h3>
            <p class="muted">${r.name} — ${Storage.todayKey()}</p>
            <div id="log-ex"></div>
            <div class="form-field">
                <label for="log-feel">¿Cómo te sentiste?</label>
                <textarea id="log-feel" rows="2" placeholder="Fuerte, cansada, motivada..."></textarea>
            </div>
            <button class="btn-primary" id="save-session">Guardar sesión</button>
        `);

        const exBox = document.getElementById('log-ex');
        r.exercises.forEach((ex, idx) => {
            const row = document.createElement('div');
            row.className = 'session-log';
            row.innerHTML = `
                <div style="font-weight:600;margin-bottom:6px">${escapeHtml(ex.name)}</div>
                <div class="log-row">
                    <span class="muted">Peso:</span>
                    <input type="number" step="0.5" placeholder="${ex.weight || 'kg'}" data-idx="${idx}" data-k="weight">
                    <span class="muted">Reps:</span>
                    <input type="text" placeholder="${ex.reps || ''}" data-idx="${idx}" data-k="reps">
                </div>
            `;
            exBox.appendChild(row);
        });

        document.getElementById('save-session').addEventListener('click', () => {
            const logs = r.exercises.map((_, idx) => ({
                weight: exBox.querySelector(`input[data-idx="${idx}"][data-k="weight"]`).value,
                reps:   exBox.querySelector(`input[data-idx="${idx}"][data-k="reps"]`).value
            }));
            const feel = document.getElementById('log-feel').value.trim();
            Storage.update(data => {
                const routine = data.routines.find(x => x.id === id);
                routine.sessions = routine.sessions || [];
                routine.sessions.push({
                    id: Storage.uid(),
                    date: Storage.todayKey(),
                    logs,
                    feel
                });
                // También marca el hábito "gym" del día
                const today = Storage.todayKey();
                data.habitsLog[today] = data.habitsLog[today] || {};
                if (data.habitsDefs.some(h => h.id === 'gym')) {
                    data.habitsLog[today].gym = true;
                }
            });
            UI.closeModal();
            UI.toast('¡Sesión registrada! 💪');
            render();
            if (window.Habits) Habits.render();
            if (window.App) App.updateHome();
        });
    }

    function remove(id) {
        Storage.update(data => {
            data.routines = data.routines.filter(r => r.id !== id);
        });
        render();
    }

    function escapeHtml(s) {
        return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }
    function escapeAttr(s) { return escapeHtml(s); }

    return { init, render };
})();
