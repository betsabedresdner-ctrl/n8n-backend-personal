/* ==========================================================
   UI - helpers de modal, fechas y utilidades
   ========================================================== */
const UI = (() => {
    const modal = document.getElementById('modal');
    const modalContent = document.getElementById('modal-content');
    const modalClose = document.getElementById('modal-close');

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    function openModal(html) {
        modalContent.innerHTML = html;
        modal.classList.remove('hidden');
    }
    function closeModal() {
        modal.classList.add('hidden');
        modalContent.innerHTML = '';
    }

    function formatDate(dateStr) {
        const d = new Date(dateStr + 'T00:00:00');
        return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    function formatShort(dateStr) {
        const d = new Date(dateStr + 'T00:00:00');
        return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    }

    function monthName(d = new Date()) {
        return d.toLocaleDateString('es-ES', { month: 'long' });
    }

    function isSameDay(aStr, bStr) { return aStr === bStr; }

    function confirm(message) { return window.confirm(message); }

    function toast(msg) {
        const el = document.createElement('div');
        el.textContent = msg;
        el.style.cssText = 'position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#3d2b24;color:#fff;padding:12px 20px;border-radius:24px;font-weight:600;z-index:200;box-shadow:0 4px 12px rgba(0,0,0,0.2);animation:fadeIn .2s ease;';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1800);
    }

    return { openModal, closeModal, formatDate, formatShort, monthName, isSameDay, confirm, toast };
})();
