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
        console.warn('apiFetch absences', route, e.message);
        return null;
    }
}

// Charger toutes les absences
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
            <td style="color:#8892a4;font-size:11px">${a.subject_name}</td>
            <td style="color:#8892a4;font-size:11px">${new Date(a.session_date).toLocaleDateString('fr-FR')}</td>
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

// Justifier une absence
async function justifyAbsence(id) {
    const justification = prompt('Entrez la justification :');
    if (!justification) return;

    try {
        const r = await fetch(API + '/absences/' + id, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + getToken()
            },
            body: JSON.stringify({ justification })
        });
        const d = await r.json();
        if (d.success) {
            alert('Absence justifiée ✅');
            loadAbsences();
        }
    } catch (e) {
        console.error('Erreur justification:', e);
    }
}

// Filtrer par date
function filterByDate() {
    const date = document.getElementById('filterDate').value;
    if (date) loadAbsences({ date });
    else loadAbsences();
}

// Filtrer par étudiant
function filterByStudent(studentId) {
    if (studentId) loadAbsences({ student_id: studentId });
    else loadAbsences();
}

export { loadAbsences, justifyAbsence, filterByDate, filterByStudent };