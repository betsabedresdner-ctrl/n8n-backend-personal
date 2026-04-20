/* ==========================================================
   Storage - guarda todo en el propio móvil/navegador
   localStorage para datos ligeros, IndexedDB para fotos
   ========================================================== */
const Storage = (() => {
    const KEY = 'migym.v1';

    const defaultData = () => ({
        profile: { name: '', createdAt: new Date().toISOString() },
        habitsDefs: [
            { id: 'gym',   name: 'Ir al gym',        icon: '🏋️' },
            { id: 'steps', name: 'Pasos diarios',    icon: '👟' },
            { id: 'sleep', name: 'Dormir más de 7h', icon: '😴' },
            { id: 'water', name: 'Beber agua',       icon: '💧' },
            { id: 'food',  name: 'Comer consciente', icon: '🥗' },
            { id: 'mov',   name: 'Movilidad',        icon: '🧘' }
        ],
        habitsLog: {},     // { 'YYYY-MM-DD': { habitId: true, ... } }
        measures: [],      // [{ id, date, weight, waist, hip, arm, thigh, notes }]
        photos: [],        // [{ id, date, dataUrl, note }]
        routines: [],      // [{ id, name, day, exercises:[{name,sets,reps,weight,rpe,time,notes}], sessions:[] }]
        goalsMonth: [],    // [{ id, text, done }]
        goalsWeek: []
    });

    let data = null;

    function load() {
        try {
            const raw = localStorage.getItem(KEY);
            data = raw ? { ...defaultData(), ...JSON.parse(raw) } : defaultData();
        } catch (e) {
            data = defaultData();
        }
        return data;
    }

    function save() {
        localStorage.setItem(KEY, JSON.stringify(data));
    }

    function get() { return data; }

    function update(fn) {
        fn(data);
        save();
    }

    function uid() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    function todayKey(d = new Date()) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }

    return { load, save, get, update, uid, todayKey };
})();
