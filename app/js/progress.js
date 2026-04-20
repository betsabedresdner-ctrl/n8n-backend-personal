/* ==========================================================
   Progreso - medidas corporales y fotos
   ========================================================== */
const Progress = (() => {
    const MEASURE_FIELDS = [
        { id: 'weight', label: 'Peso',    unit: 'kg' },
        { id: 'waist',  label: 'Cintura', unit: 'cm' },
        { id: 'hip',    label: 'Cadera',  unit: 'cm' },
        { id: 'arm',    label: 'Brazo',   unit: 'cm' },
        { id: 'thigh',  label: 'Muslo',   unit: 'cm' }
    ];

    function init() {
        document.querySelectorAll('#view-progress .tab').forEach(tab => {
            tab.addEventListener('click', () => switchTab(tab.dataset.tab));
        });
        document.getElementById('add-measure-btn').addEventListener('click', openAddMeasure);
        document.getElementById('photo-input').addEventListener('change', handlePhoto);
        render();
    }

    function switchTab(name) {
        document.querySelectorAll('#view-progress .tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
        document.querySelectorAll('#view-progress .tab-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === name));
    }

    function render() {
        renderMeasures();
        renderPhotos();
    }

    /* ---------- MEDIDAS ---------- */
    function renderMeasures() {
        const data = Storage.get();
        const list = document.getElementById('measures-list');
        const chart = document.getElementById('measures-chart');
        list.innerHTML = '';

        const sorted = [...data.measures].sort((a, b) => b.date.localeCompare(a.date));

        if (sorted.length === 0) {
            list.innerHTML = '<p class="muted text-center">Aún no has registrado medidas. Añade tu primera 💪</p>';
            chart.innerHTML = '<p class="chart-empty">Aquí verás tu evolución cuando tengas al menos 2 registros.</p>';
            return;
        }

        renderChart(chart, sorted);

        sorted.forEach(m => {
            const parts = MEASURE_FIELDS
                .filter(f => m[f.id] != null && m[f.id] !== '')
                .map(f => `<span>${f.label} <small>${m[f.id]}${f.unit}</small></span>`)
                .join('');
            const el = document.createElement('div');
            el.className = 'measure-item';
            el.innerHTML = `
                <div>
                    <div class="measure-date">${UI.formatDate(m.date)}</div>
                    <div class="measure-data">${parts || '<span class="muted">Sin datos</span>'}</div>
                    ${m.notes ? `<div class="muted" style="margin-top:6px;font-size:0.9rem">${m.notes}</div>` : ''}
                </div>
                <button class="btn-danger" data-id="${m.id}">Borrar</button>
            `;
            el.querySelector('.btn-danger').addEventListener('click', () => {
                if (UI.confirm('¿Eliminar esta medida?')) remove(m.id);
            });
            list.appendChild(el);
        });
    }

    function renderChart(container, measures) {
        const points = measures
            .filter(m => m.weight != null && m.weight !== '')
            .sort((a, b) => a.date.localeCompare(b.date))
            .map(m => ({ date: m.date, value: Number(m.weight) }));

        if (points.length < 2) {
            container.innerHTML = '<p class="chart-empty">Registra al menos 2 pesos para ver tu gráfica.</p>';
            return;
        }

        const W = 320, H = 140, P = 20;
        const vals = points.map(p => p.value);
        const minV = Math.min(...vals), maxV = Math.max(...vals);
        const range = (maxV - minV) || 1;

        const xs = points.map((_, i) => P + (i * (W - P * 2)) / (points.length - 1));
        const ys = points.map(p => H - P - ((p.value - minV) / range) * (H - P * 2));

        const linePath = xs.map((x, i) => `${i ? 'L' : 'M'}${x},${ys[i]}`).join(' ');
        const areaPath = `${linePath} L${xs[xs.length-1]},${H-P} L${xs[0]},${H-P} Z`;

        const dots = xs.map((x, i) => `<circle class="dot" cx="${x}" cy="${ys[i]}" r="4"/>`).join('');

        container.innerHTML = `
            <p class="muted" style="margin:0 0 8px;font-size:0.9rem">Peso (kg) — min ${minV} / max ${maxV}</p>
            <svg class="sparkline" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
                <path class="area" d="${areaPath}"/>
                <path class="line" d="${linePath}"/>
                ${dots}
            </svg>
            <p class="muted" style="margin:4px 0 0;font-size:0.8rem;text-align:right">
                ${UI.formatShort(points[0].date)} → ${UI.formatShort(points[points.length-1].date)}
            </p>
        `;
    }

    function openAddMeasure() {
        const today = Storage.todayKey();
        UI.openModal(`
            <h3>Nueva medida</h3>
            <div class="form-field">
                <label for="m-date">Fecha</label>
                <input type="date" id="m-date" value="${today}">
            </div>
            <div class="form-row">
                <div class="form-field">
                    <label for="m-weight">Peso (kg)</label>
                    <input type="number" step="0.1" id="m-weight" inputmode="decimal">
                </div>
                <div class="form-field">
                    <label for="m-waist">Cintura (cm)</label>
                    <input type="number" step="0.1" id="m-waist" inputmode="decimal">
                </div>
            </div>
            <div class="form-row">
                <div class="form-field">
                    <label for="m-hip">Cadera (cm)</label>
                    <input type="number" step="0.1" id="m-hip" inputmode="decimal">
                </div>
                <div class="form-field">
                    <label for="m-arm">Brazo (cm)</label>
                    <input type="number" step="0.1" id="m-arm" inputmode="decimal">
                </div>
            </div>
            <div class="form-field">
                <label for="m-thigh">Muslo (cm)</label>
                <input type="number" step="0.1" id="m-thigh" inputmode="decimal">
            </div>
            <div class="form-field">
                <label for="m-notes">Notas (opcional)</label>
                <textarea id="m-notes" rows="2" placeholder="Cómo te sientes, detalles..."></textarea>
            </div>
            <button class="btn-primary" id="save-measure">Guardar</button>
        `);
        document.getElementById('save-measure').addEventListener('click', () => {
            const g = (id) => {
                const v = document.getElementById(id).value.trim();
                return v === '' ? null : Number(v);
            };
            const m = {
                id: Storage.uid(),
                date: document.getElementById('m-date').value || today,
                weight: g('m-weight'),
                waist: g('m-waist'),
                hip: g('m-hip'),
                arm: g('m-arm'),
                thigh: g('m-thigh'),
                notes: document.getElementById('m-notes').value.trim()
            };
            Storage.update(data => { data.measures.push(m); });
            UI.closeModal();
            UI.toast('Medida guardada ✓');
            render();
        });
    }

    function remove(id) {
        Storage.update(data => {
            data.measures = data.measures.filter(m => m.id !== id);
        });
        render();
    }

    /* ---------- FOTOS ---------- */
    function handlePhoto(e) {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            compressImage(reader.result, 900, 0.75).then(dataUrl => {
                Storage.update(data => {
                    data.photos.push({
                        id: Storage.uid(),
                        date: Storage.todayKey(),
                        dataUrl
                    });
                });
                UI.toast('Foto guardada ✓');
                renderPhotos();
            });
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    }

    function compressImage(src, maxSize, quality) {
        return new Promise(resolve => {
            const img = new Image();
            img.onload = () => {
                const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
                const w = Math.round(img.width * ratio);
                const h = Math.round(img.height * ratio);
                const canvas = document.createElement('canvas');
                canvas.width = w; canvas.height = h;
                canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = src;
        });
    }

    function renderPhotos() {
        const data = Storage.get();
        const grid = document.getElementById('photos-grid');
        grid.innerHTML = '';
        const sorted = [...data.photos].sort((a, b) => b.date.localeCompare(a.date));
        if (sorted.length === 0) {
            grid.innerHTML = '<p class="muted text-center" style="grid-column:1/-1">Aún no has añadido fotos 📸</p>';
            return;
        }
        sorted.forEach(p => {
            const card = document.createElement('div');
            card.className = 'photo-card';
            card.innerHTML = `
                <img src="${p.dataUrl}" alt="foto progreso" loading="lazy">
                <button class="photo-delete" aria-label="Eliminar">×</button>
                <div class="photo-date">${UI.formatShort(p.date)}</div>
            `;
            card.querySelector('img').addEventListener('click', () => openPhotoFull(p));
            card.querySelector('.photo-delete').addEventListener('click', (e) => {
                e.stopPropagation();
                if (UI.confirm('¿Eliminar esta foto?')) removePhoto(p.id);
            });
            grid.appendChild(card);
        });
    }

    function openPhotoFull(p) {
        UI.openModal(`
            <h3>${UI.formatDate(p.date)}</h3>
            <img src="${p.dataUrl}" style="width:100%;border-radius:16px;margin-top:8px">
        `);
    }

    function removePhoto(id) {
        Storage.update(data => {
            data.photos = data.photos.filter(p => p.id !== id);
        });
        renderPhotos();
    }

    return { init, render };
})();
