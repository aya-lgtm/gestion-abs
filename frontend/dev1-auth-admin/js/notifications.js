const API = 'http://localhost:8888/gestion-absences/backend/api/index.php';

function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token') || '';
}

async function loadNotifications() {
    try {
        const r = await fetch(API + '/stats/alerts', {
            headers: { 'Authorization': 'Bearer ' + getToken() }
        });
        const d = await r.json();
        if (!d || !d.success) return;

        displayNotifications(d.data);

        const badge = document.getElementById('notifBadge');
        const bell  = document.getElementById('bellBadge');
        if (badge) badge.textContent = d.data.length;
        if (bell)  bell.textContent  = d.data.length;
    } catch(e) { console.error(e); }
}

function displayNotifications(alerts) {
    const container = document.getElementById('notifsList');
    if (!container) return;

    if (!alerts.length) {
        container.innerHTML = '<div style="text-align:center;padding:32px;color:#8892a4;font-size:12px">✅ Aucune notification</div>';
        return;
    }

    const icons  = { warning_1:'⚠️', warning_2:'🔴', failed:'❌', redoublant:'🚫' };
    const tags   = { warning_1:'Avert. 1', warning_2:'Avert. 2', failed:'Échec', redoublant:'Redoublant' };
    const colors = { warning_1:'#FF6B2B', warning_2:'#F72585', failed:'#9B5DE5', redoublant:'#8892a4' };
    const msgs   = {
        warning_1: '3ème absence → Note participation 00/20',
        warning_2: '6ème absence → Note moyenne 00/20',
        failed:    '40 absences → Perte des rachettages',
        redoublant:'72 absences → Déclaré redoublant',
    };

    container.innerHTML = alerts.map(a => `
        <div style="display:flex;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid #f4f6fd;border-left:3px solid ${colors[a.state]||'#E8EDF5'}">
            <span style="font-size:18px">${icons[a.state] || '📢'}</span>
            <div style="flex:1">
                <div style="font-size:11.5px;font-weight:600;margin-bottom:2px">${a.student_name} — ${a.subject_name}</div>
                <div style="font-size:10.5px;color:#8892a4">${msgs[a.state] || ''} • ${a.absence_count} absences</div>
            </div>
            <span style="font-size:9px;font-weight:700;padding:3px 9px;border-radius:12px;background:${colors[a.state]}22;color:${colors[a.state]}">${tags[a.state] || a.state}</span>
        </div>`).join('');
}

function markAllAsRead() {
    document.querySelectorAll('[style*="border-left"]').forEach(n => n.style.opacity = '0.4');
    const badge = document.getElementById('notifBadge');
    const bell  = document.getElementById('bellBadge');
    if (badge) badge.textContent = '0';
    if (bell)  bell.textContent  = '0';
}