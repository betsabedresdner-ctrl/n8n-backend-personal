/* ==========================================================
   App - inicialización, navegación y dashboard
   ========================================================== */
const App = (() => {
    const QUOTES = [
        'Cada día cuenta. Tú puedes.',
        'No tiene que ser rápido, solo constante.',
        'Tu cuerpo es capaz de más de lo que crees.',
        'El progreso, por pequeño que sea, sigue siendo progreso.',
        'Hoy es un buen día para cuidarte.',
        'Las pequeñas decisiones crean grandes cambios.',
        'No te compares con otras, compárate con la de ayer.',
        'Fuerte por dentro y por fuera 💪',
        'Un paso más cerca de ti misma.',
        'La disciplina pesa gramos, el arrepentimiento kilos.'
    ];

    function init() {
        Storage.load();
        ensureProfile();
        setupNav();
        Habits.init();
        Progress.init();
        Routines.init();
        Goals.init();
        updateHome();
        registerSW();
    }

    function ensureProfile() {
        const data = Storage.get();
        if (!data.profile.name) {
            setTimeout(() => askName(), 400);
        } else {
            setGreeting(data.profile.name);
        }
    }

    function askName() {
        UI.openModal(`
            <h3>¡Bienvenida! 💛</h3>
            <p>Cuéntame cómo te llamas para personalizar tu app.</p>
            <div class="form-field">
                <label for="p-name">Tu nombre</label>
                <input type="text" id="p-name" placeholder="Ej. María" autofocus>
            </div>
            <button class="btn-primary" id="save-name">Empezar</button>
        `);
        document.getElementById('save-name').addEventListener('click', () => {
            const name = document.getElementById('p-name').value.trim() || 'amiga';
            Storage.update(d => { d.profile.name = name; });
            UI.closeModal();
            setGreeting(name);
            updateHome();
        });
    }

    function setGreeting(name) {
        const h = new Date().getHours();
        let saludo = 'Hola';
        if (h < 12) saludo = 'Buenos días';
        else if (h < 20) saludo = 'Buenas tardes';
        else saludo = 'Buenas noches';
        document.getElementById('greeting').textContent = `${saludo}, ${name}`;
    }

    function setupNav() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => goTo(btn.dataset.view));
        });
        document.querySelectorAll('.quick-card').forEach(c => {
            c.addEventListener('click', () => goTo(c.dataset.go));
        });

        document.getElementById('profile-btn').addEventListener('click', openProfile);
    }

    function goTo(view) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.getElementById('view-' + view).classList.add('active');
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (view === 'home') updateHome();
        if (view === 'habits') Habits.render();
        if (view === 'progress') Progress.render();
        if (view === 'routines') Routines.render();
        if (view === 'goals') Goals.render();
    }

    function updateHome() {
        const monthPct = Habits.monthCompletionPercent();
        const weekPct = Habits.weekCompletionPercent();
        const streak = Habits.currentStreak();

        document.getElementById('month-name').textContent = UI.monthName();
        document.getElementById('month-percent').textContent = monthPct;
        document.getElementById('week-percent').textContent = weekPct;
        document.getElementById('streak').textContent = streak;

        const ring = document.getElementById('month-ring');
        const total = 326.7;
        ring.style.strokeDashoffset = String(total * (1 - monthPct / 100));

        const quote = QUOTES[new Date().getDate() % QUOTES.length];
        document.getElementById('quote-card').textContent = quote;
    }

    function openProfile() {
        const data = Storage.get();
        UI.openModal(`
            <h3>Mi perfil</h3>
            <div class="form-field">
                <label for="pf-name">Nombre</label>
                <input type="text" id="pf-name" value="${(data.profile.name || '').replace(/"/g,'&quot;')}">
            </div>

            <h3 style="margin-top:22px">Tus datos</h3>
            <p class="muted" style="font-size:0.9rem">Se guardan solo en tu teléfono.</p>
            <div class="form-row">
                <div><strong>${data.measures.length}</strong> medidas</div>
                <div><strong>${data.photos.length}</strong> fotos</div>
            </div>
            <div class="form-row" style="margin-top:8px">
                <div><strong>${data.routines.length}</strong> rutinas</div>
                <div><strong>${Object.keys(data.habitsLog).length}</strong> días registrados</div>
            </div>

            <button class="btn-primary" id="save-profile" style="margin-top:18px">Guardar</button>
            <button class="btn-secondary" id="export-data">Exportar mis datos</button>
            <button class="btn-danger" id="reset-data" style="margin-top:12px;width:100%">Borrar todos mis datos</button>
        `);

        document.getElementById('save-profile').addEventListener('click', () => {
            const name = document.getElementById('pf-name').value.trim();
            Storage.update(d => { d.profile.name = name; });
            setGreeting(name || 'amiga');
            UI.closeModal();
        });

        document.getElementById('export-data').addEventListener('click', () => {
            const blob = new Blob([JSON.stringify(Storage.get(), null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `migym-${Storage.todayKey()}.json`;
            a.click();
            URL.revokeObjectURL(url);
        });

        document.getElementById('reset-data').addEventListener('click', () => {
            if (UI.confirm('¿Seguro que quieres borrar TODOS tus datos? Esto no se puede deshacer.')) {
                localStorage.removeItem('migym.v1');
                location.reload();
            }
        });
    }

    function registerSW() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('sw.js').catch(() => {});
            });
        }
    }

    return { init, updateHome, goTo };
})();

document.addEventListener('DOMContentLoaded', App.init);
