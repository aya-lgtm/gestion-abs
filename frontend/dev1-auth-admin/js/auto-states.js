const API = 'http://localhost:8888/gestion-absences/backend/api/index.php';

function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token') || '';
}

async function loadAllStates() {
    try {
        const r = await fetch(API + '/stats/alerts', {
            headers: { 'Authorization': 'Bearer ' + getToken() }
        });
        const d = await r.json();
        if (!d || !d.success) return;

        displaySummary(d.data);
        displayStates(d.data);
    } catch(e) { console.error(e); }
}

function displaySummary(data) {
    const summary = document.getElementById('statesSummary');
    if (!summary) return;

    const counts = { redoublant:0, failed:0, warning_2:0, warning_1:0 };
    data.forEach(s => { if (counts[s.state] !== undefined) counts[s.state]++; });

    summary.innerHTML = [
        ['#1a1a2e', 'Redoublants', counts.redoublant],
        ['#9B5DE5', 'Échec',       counts.failed],
        ['#F72585', 'Avert. 2',    counts.warning_2],
        ['#FF6B2B', 'Avert. 1',    counts.warning_1]
    ].map(([c,l,n]) => `
        <div style="background:#fff;border:1px solid #E8EDF5;border-radius:10px;padding:12px;text-align:center">
            <div style="font-size:24px;font-weight:800;color:${c}">${n}</div>
            <div style="font-size:10px;color:#8892a4;margin-top:2px">${l}</div>
        </div>`).join('');
}

function displayStates(data) {
    const container = document.getElementById('statesContainer');
    if (!container) return;

    if (!data.length) {
        container.innerHTML = '<div style="text-align:center;padding:32px;color:#8892a4;font-size:12px">✅ Aucun étudiant en situation critique</div>';
        return;
    }

    const grouped = { redoublant:[], failed:[], warning_2:[], warning_1:[] };
    data.forEach(s => { if (grouped[s.state]) grouped[s.state].push(s); });

    const rules = {
        warning_1: '3ème absence → Note participation 00/20',
        warning_2: '6ème absence → Note moyenne 00/20',
        failed:    '40 absences globales → Perd les rattrapages',
        redoublant:'72 absences globales → Redoublant automatique'
    };
    const lbls = {
        warning_1:'⚠️ Avertissement 1', warning_2:'🔴 Avertissement 2',
        failed:'❌ Échec', redoublant:'🚫 Redoublant'
    };

    container.innerHTML = Object.entries(grouped)
        .filter(([,v]) => v.length)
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