const API = 'http://localhost:8888/gestion-absences/backend/api/index.php';

function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token') || '';
}

async function apiFetch(route) {
    try {
        const r = await fetch(API + route, {
            headers: {
                'Authorization': 'Bearer ' + getToken(),
                'Content-Type': 'application/json'
            }
        });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
    } catch (e) {
        console.warn('apiFetch', route, e.message);
        return null;
    }
}

async function loadGeneralStats() {
    const d = await apiFetch('/stats/general');
    if (d && d.success) {
        const s = d.data;
        document.getElementById('vEt').textContent = s.total_students || 0;
        document.getElementById('vAb').textContent = s.total_absences || 0;
        document.getElementById('vRe').textContent = s.total_delays || 0;
        document.getElementById('vAl').textContent = s.total_alerts || 0;
        const badge = document.getElementById('bellBadge');
        if (badge) badge.textContent = s.total_alerts || 0;
    }
}

async function loadAlerts() {
    const d = await apiFetch('/stats/alerts');
    const list = document.getElementById('alertsList');
    if (!d || !d.success || !d.data.length) {
        if (list) list.innerHTML = '<div style="padding:16px;text-align:center;color:#8892a4;font-size:11px">✅ Aucune alerte pour le moment</div>';
        return;
    }
    const icons = { warning_1: '⚠️', warning_2: '🔴', failed: '❌', redoublant: '🚫' };
    const msgs = {
        warning_1: '3ème absence → Note participation 00/20',
        warning_2: '6ème absence → Note moyenne 00/20',
        failed: '40 absences → Perd les rattrapages',
        redoublant: '72 absences → Redoublant automatique'
    };
    if (list) list.innerHTML = d.data.slice(0, 6).map(a => `
        <div style="display:flex;align-items:flex-start;justify-content:space-between;padding:9px 16px;border-bottom:1px solid #f8f9ff;gap:8px">
            <div style="display:flex;align-items:flex-start;gap:8px;flex:1">
                <span style="font-size:14px">${icons[a.state] || '⚠️'}</span>
                <span style="font-size:10.5px;line-height:1.5">
                    <strong>${a.student_name}</strong> — ${a.subject_name}<br>
                    <span style="color:#8892a4;font-size:9.5px">${msgs[a.state] || ''}</span>
                </span>
            </div>
            <span style="font-size:9.5px;color:#8892a4;white-space:nowrap">${a.absence_count} abs.</span>
        </div>`).join('');
}

async function loadAbsences(filters = {}) {
    let url = '/absences';
    const params = new URLSearchParams(filters);
    if (params.toString()) url += '?' + params;
    const d = await apiFetch(url);
    const tbody = document.getElementById('absencesTbody');
    if (!tbody) return;
    if (!d || !d.success || !d.data.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:#8892a4;font-size:12px">Aucune absence enregistrée</td></tr>';
        return;
    }
    tbody.innerHTML = d.data.map(a => `
        <tr>
            <td><strong style="font-size:11px">${a.student_name}</strong></td>
            <td style="color:#8892a4">${a.subject_name}</td>
            <td style="color:#8892a4">${new Date(a.session_date).toLocaleDateString('fr-FR')}</td>
            <td>${a.is_absent
                ? '<span style="background:#FEE8F2;color:#F72585;padding:2px 8px;border-radius:10px;font-size:9px;font-weight:700">Absent</span>'
                : '<span style="background:#FFF0EA;color:#FF6B2B;padding:2px 8px;border-radius:10px;font-size:9px;font-weight:700">Retard ' + a.delay_minutes + 'min</span>'
            }</td>
            <td>${a.is_justified
                ? '<span style="background:#EDFBF1;color:#2DC653;padding:2px 8px;border-radius:10px;font-size:9px;font-weight:700">✓ Oui</span>'
                : '<span style="background:#f4f6fb;color:#8892a4;padding:2px 8px;border-radius:10px;font-size:9px;font-weight:700">Non</span>'
            }</td>
            <td>${!a.is_justified
                ? `<button onclick="justifyAbsence(${a.id})" style="font-size:10px;padding:3px 8px;background:#EDFBF1;color:#2DC653;border:none;border-radius:6px;cursor:pointer;font-weight:600">Justifier</button>`
                : '-'
            }</td>
        </tr>`).join('');
}

async function justifyAbsence(id) {
    const j = prompt('Entrez la justification :');
    if (!j) return;
    try {
        const r = await fetch(API + '/absences/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() },
            body: JSON.stringify({ justification: j })
        });
        const d = await r.json();
        if (d.success) { alert('Absence justifiée ✅'); loadAbsences(); }
    } catch (e) { console.error(e); }
}

async function loadStates() {
    const d = await apiFetch('/stats/alerts');
    const container = document.getElementById('statesContainer');
    const summary = document.getElementById('statesSummary');
    if (!d || !d.success || !d.data.length) {
        if (summary) summary.innerHTML = '';
        if (container) container.innerHTML = '<div style="text-align:center;padding:32px;color:#8892a4;font-size:12px">✅ Aucun étudiant en situation critique</div>';
        return;
    }
    const counts = { redoublant: 0, failed: 0, warning_2: 0, warning_1: 0 };
    d.data.forEach(s => { if (counts[s.state] !== undefined) counts[s.state]++; });
    if (summary) summary.innerHTML =
        [['#1a1a2e', 'Redoublants', counts.redoublant],
         ['#9B5DE5', 'Échec', counts.failed],
         ['#F72585', 'Avert. 2', counts.warning_2],
         ['#FF6B2B', 'Avert. 1', counts.warning_1]]
        .map(([c, l, n]) => `
            <div style="background:#fff;border:1px solid #E8EDF5;border-radius:10px;padding:12px;text-align:center">
                <div style="font-size:24px;font-weight:800;color:${c}">${n}</div>
                <div style="font-size:10px;color:#8892a4;margin-top:2px">${l}</div>
            </div>`).join('');

    const grouped = { redoublant: [], failed: [], warning_2: [], warning_1: [] };
    d.data.forEach(s => { if (grouped[s.state]) grouped[s.state].push(s); });
    const rules = {
        warning_1: '3ème absence → Note participation 00/20',
        warning_2: '6ème absence → Note moyenne 00/20',
        failed: '40 absences globales → Perd les rattrapages',
        redoublant: '72 absences globales → Redoublant automatique'
    };
    const lbls = { warning_1: '⚠️ Avertissement 1', warning_2: '🔴 Avertissement 2', failed: '❌ Échec', redoublant: '🚫 Redoublant' };
    if (container) container.innerHTML = Object.entries(grouped)
        .filter(([, v]) => v.length)
        .map(([state, students]) => `
            <div style="background:#FAFBFF;border:1px solid #E8EDF5;border-radius:10px;padding:14px;margin-bottom:10px">
                <div style="font-size:13px;font-weight:700;margin-bottom:4px">${lbls[state]} (${students.length})</div>
                <div style="font-size:10px;color:#8892a4;font-style:italic;margin-bottom:10px">${rules[state]}</div>
                <table style="width:100%;border-collapse:collapse;font-size:11.5px">
                    <thead><tr>
                        <th style="text-align:left;padding:7px 12px;font-weight:600;color:#8892a4;border-bottom:1px solid #E8EDF5;font-size:10px;text-transform:uppercase;background:#FAFBFF">Étudiant</th>
                        <th style="text-align:left;padding:7px 12px;font-weight:600;color:#8892a4;border-bottom:1px solid #E8EDF5;font-size:10px;text-transform:uppercase;background:#FAFBFF">Matière</th>
                        <th style="text-align:left;padding:7px 12px;font-weight:600;color:#8892a4;border-bottom:1px solid #E8EDF5;font-size:10px;text-transform:uppercase;background:#FAFBFF">Absences</th>
                        <th style="text-align:left;padding:7px 12px;font-weight:600;color:#8892a4;border-bottom:1px solid #E8EDF5;font-size:10px;text-transform:uppercase;background:#FAFBFF">Heures</th>
                    </tr></thead>
                    <tbody>${students.map(s => `
                        <tr>
                            <td style="padding:10px 12px;border-bottom:1px solid #f4f6fd"><strong>${s.student_name}</strong></td>
                            <td style="padding:10px 12px;border-bottom:1px solid #f4f6fd;color:#8892a4">${s.subject_name}</td>
                            <td style="padding:10px 12px;border-bottom:1px solid #f4f6fd">${s.absence_count}</td>
                            <td style="padding:10px 12px;border-bottom:1px solid #f4f6fd;color:#8892a4">${s.total_absence_hours}h</td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>`).join('');
}

async function searchStudent() {
    const id = document.getElementById('studentIdInput').value;
    if (!id) return;
    const d = await apiFetch('/stats/student/' + id);
    const c = document.getElementById('studentStatsContainer');
    if (!c) return;
    if (!d || !d.success) { c.innerHTML = '<div style="text-align:center;padding:32px;color:#8892a4;font-size:12px">Étudiant non trouvé.</div>'; return; }
    const s = d.data;
    c.innerHTML = `
        <div style="display:flex;gap:12px;margin-bottom:14px;flex-wrap:wrap">
            <div style="background:#EEF2FF;border-radius:8px;padding:10px 16px;text-align:center;flex:1">
                <div style="font-size:22px;font-weight:800;color:#4361EE">${s.total_absences}</div>
                <div style="font-size:10px;color:#8892a4">Absences totales</div>
            </div>
            <div style="background:${s.status === 'REDOUBLANT' ? '#FEE8F2' : '#EDFBF1'};border-radius:8px;padding:10px 16px;text-align:center;flex:1">
                <div style="font-size:14px;font-weight:800;color:${s.status === 'REDOUBLANT' ? '#F72585' : '#2DC653'}">${s.status}</div>
                <div style="font-size:10px;color:#8892a4">Statut global</div>
            </div>
            <div style="background:#FFF0EA;border-radius:8px;padding:10px 16px;text-align:center;flex:1">
                <div style="font-size:12px;font-weight:800;color:#FF6B2B">${s.rachettage}</div>
                <div style="font-size:10px;color:#8892a4">Rattrapages</div>
            </div>
        </div>
        ${s.by_subject.map(sub => `
            <div style="background:#FAFBFF;border:1px solid #E8EDF5;border-radius:10px;padding:14px;margin-bottom:10px">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
                    <div style="font-size:13px;font-weight:700;color:#1a1a2e">${sub.subject}</div>
                    <span style="font-size:9px;font-weight:700;padding:3px 8px;border-radius:8px;background:#EEF2FF;color:#4361EE">${sub.state}</span>
                </div>
                <div style="display:flex;gap:16px;font-size:11px;color:#8892a4">
                    <span>Absences : <strong style="color:#1a1a2e">${sub.absence_count}</strong></span>
                    <span>Heures : <strong style="color:#1a1a2e">${sub.total_absence_hours}h</strong></span>
                    ${sub.participation_note !== null ? `<span style="color:#F72585;font-weight:600">Note part. : ${sub.participation_note}/20</span>` : ''}
                </div>
            </div>`).join('')}`;
}

async function loadProgress() {
    const d = await apiFetch('/sessions');
    const c = document.getElementById('progressContainer');
    if (!c) return;
    if (!d || !d.success || !d.data.length) {
        c.innerHTML = '<div style="text-align:center;padding:32px;color:#8892a4;font-size:12px">Aucune séance enregistrée.</div>';
        return;
    }
    const bySub = {};
    d.data.forEach(s => {
        if (!bySub[s.subject_name]) bySub[s.subject_name] = { total: 0, done: 0 };
        bySub[s.subject_name].total++;
        if (s.is_call_done) bySub[s.subject_name].done++;
    });
    c.innerHTML = Object.entries(bySub).map(([sub, info]) => {
        const pct = info.total > 0 ? Math.round(info.done / info.total * 100) : 0;
        return `
            <div style="background:#FAFBFF;border:1px solid #E8EDF5;border-radius:10px;padding:14px;margin-bottom:10px">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                    <div style="font-size:12px;font-weight:700;color:#1a1a2e">${sub}</div>
                    <div style="font-size:14px;font-weight:800;color:#4361EE">${pct}%</div>
                </div>
                <div style="background:#EEF2FF;border-radius:4px;height:7px;overflow:hidden;margin-bottom:6px">
                    <div style="width:${pct}%;height:100%;border-radius:4px;background:linear-gradient(90deg,#4361EE,#9B5DE5)"></div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:10px;color:#8892a4">
                    <span>${info.done} séances effectuées</span>
                    <span>${info.total} séances totales</span>
                </div>
            </div>`;
    }).join('');
}

export { loadGeneralStats, loadAlerts, loadAbsences, justifyAbsence, loadStates, searchStudent, loadProgress };