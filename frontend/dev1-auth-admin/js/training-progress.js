const API = 'http://localhost:8888/gestion-absences/backend/api/index.php';

function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token') || '';
}

async function loadTrainingProgress() {
    try {
        const r = await fetch(API + '/sessions', {
            headers: { 'Authorization': 'Bearer ' + getToken() }
        });
        const d = await r.json();
        const container = document.getElementById('progressContainer');
        if (!container) return;

        if (!d || !d.success || !d.data.length) {
            container.innerHTML = '<div style="text-align:center;padding:32px;color:#8892a4;font-size:12px">Aucune séance enregistrée.</div>';
            return;
        }

        const bySub = {};
        d.data.forEach(s => {
            if (!bySub[s.subject_name]) bySub[s.subject_name] = { total:0, done:0 };
            bySub[s.subject_name].total++;
            if (s.is_call_done) bySub[s.subject_name].done++;
        });

        const colors = ['#4361EE','#FF6B2B','#2DC653','#9B5DE5','#F72585','#00B4D8'];

        container.innerHTML = Object.entries(bySub).map(([sub, info], i) => {
            const pct = info.total > 0 ? Math.round(info.done / info.total * 100) : 0;
            return `
                <div style="background:#FAFBFF;border:1px solid #E8EDF5;border-radius:10px;padding:14px;margin-bottom:10px">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                        <div style="font-size:12px;font-weight:700;color:#1a1a2e">${sub}</div>
                        <div style="font-size:14px;font-weight:800;color:${colors[i % colors.length]}">${pct}%</div>
                    </div>
                    <div style="background:#EEF2FF;border-radius:4px;height:7px;overflow:hidden;margin-bottom:6px">
                        <div style="width:${pct}%;height:100%;border-radius:4px;background:${colors[i % colors.length]}"></div>
                    </div>
                    <div style="display:flex;justify-content:space-between;font-size:10px;color:#8892a4">
                        <span>${info.done} séances effectuées</span>
                        <span>${info.total} séances totales</span>
                    </div>
                </div>`;
        }).join('');
    } catch(e) { console.error(e); }
}