
/*
fetch farmer records and render them, allow edit/delete links
*/
document.addEventListener('DOMContentLoaded', ()=>{
  const recordsList = document.getElementById('recordsList');
  fetch('/api/my_records').then(r=>r.json()).then(rows=>{
    if(!rows || rows.length===0) { recordsList.innerHTML = '<div>No records yet.</div>'; return; }
    let html = '<table class="table"><thead><tr><th>Crop</th><th>Days</th><th>Soil</th><th>Temp</th><th>Moisture</th><th>NPK</th><th>Humidity</th><th>Image</th><th>Actions</th></tr></thead><tbody>';
    rows.forEach(r=>{
      html += `<tr>
        <td>${escapeHtml(r.crop_name||'')}</td>
        <td>${r.days_completed||0}</td>
        <td>${escapeHtml(r.soil_type||'')}</td>
        <td>${r.temperature||''}</td>
        <td>${r.moisture||''}</td>
        <td>${escapeHtml(r.npk||'')}</td>
        <td>${r.humidity||''}</td>
        <td>${r.image ? "<a target='_blank' href='/public/uploads/"+encodeURIComponent(r.image)+"'>view</a>" : '-'}</td>
        <td><a href='/edit_record?id=${r.id}'>Edit</a> | <a href='/delete_record?id=${r.id}' onclick='return confirm("Delete?")'>Delete</a></td>
      </tr>`;
    });
    html += '</tbody></table>';
    recordsList.innerHTML = html;
  }).catch(err=>{ recordsList.innerHTML = '<div>Error loading records</div>'; console.error(err); });

});

function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])); }
