const API = 'http://localhost:8888/gestion-absences/backend/api/index.php';

function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token') || '';
}

async function loadAbsences(filters = {}) {
    let url = '/absences';
    const params = new URLSearchParams(filters);
    if (params.toString()) url += '?' + params;

    try {
        const r = await fetch(API + url, {
            headers: { 'Authorization': 'Bearer ' + getToken() }
        });
        const d = await r.json();
        const tbody = document.getElementById('absencesTbody');
        if (!tbody) return;

        if (!d || !d.success || !d.data.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:20px;color:#8892a4">Aucune absence enregistrée</td></tr>';
            return;
        }

        tbody.innerHTML = d.data.map(a => `
            <tr>
                <td><strong>${a.student_name}</strong></td>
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
    } catch(e) { console.error(e); }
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
    } catch(e) { console.error(e); }
}

function filterByDate(date) {
    loadAbsences({ date });
}