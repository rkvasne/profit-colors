const yearEl = document.getElementById('currentYear');
if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
}

const pathEl = document.getElementById('requestedPath');
const chipEl = document.getElementById('pathChip');
if (pathEl && chipEl && window.location && window.location.pathname) {
    const path = window.location.pathname;
    if (path && path !== '/404.html' && !path.endsWith('/404.html')) {
        pathEl.textContent = path;
        chipEl.hidden = false;
    }
}
