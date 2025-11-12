
/*
fetch records and messages for member dashboard; enable client-side filtering
*/
document.addEventListener('DOMContentLoaded', ()=>{
  const recordsBody = document.getElementById('recordsBody');
  const messagesArea = document.getElementById('messagesArea');
  const filterCrop = document.getElementById('filterCrop');
  const filterVillage = document.getElementById('filterVillage');
  const filterTaluk = document.getElementById('filterTaluk');
  let allRows = [];

  fetch('/api/all_records').then(r=>r.json()).then(rows=>{
    allRows = rows;
    renderRows(rows);
  });

  fetch('/api/my_messages').then(r=>r.json()).then(msgs=>{
    if(!msgs.length) messagesArea.innerHTML = '<div>No messages</div>';
    else {
      messagesArea.innerHTML = msgs.map(m=>`<div style="padding:8px;border-bottom:1px solid #eef"><strong>${m.from_name}</strong><div style="margin-top:6px">${escapeHtml(m.message)}</div><div style="font-size:12px;color:#777">${m.created_at}</div></div>`).join('');
    }
  });

  [filterCrop,filterVillage,filterTaluk].forEach(el=>el?.addEventListener('input', applyFilter));

  function applyFilter(){
    const c = (filterCrop.value||'').toLowerCase();
    const v = (filterVillage.value||'').toLowerCase();
    const t = (filterTaluk.value||'').toLowerCase();
    const filtered = allRows.filter(r => (r.crop_name||'').toLowerCase().includes(c) && (r.village||'').toLowerCase().includes(v) && (r.taluk||'').toLowerCase().includes(t));
    renderRows(filtered);
  }

  function renderRows(rows){
    if(!rows.length) { recordsBody.innerHTML = '<tr><td colspan="12">No records</td></tr>'; return; }
    recordsBody.innerHTML = rows.map(r=>`<tr data-crop="${escapeHtml(r.crop_name)}" data-village="${escapeHtml(r.village)}" data-taluk="${escapeHtml(r.taluk)}">
      <td>${escapeHtml(r.farmer_name)}</td>
      <td>${escapeHtml(r.crop_name)}</td>
      <td>${escapeHtml(r.village)}</td>
      <td>${escapeHtml(r.taluk)}</td>
      <td>${r.days_completed||0}</td>
      <td>${escapeHtml(r.soil_type||'')}</td>
      <td>${r.temperature||''}</td>
      <td>${r.moisture||''}</td>
      <td>${escapeHtml(r.npk||'')}</td>
      <td>${r.humidity||''}</td>
      <td>${r.image ? "<a target='_blank' href='/public/uploads/"+encodeURIComponent(r.image)+"'>view</a>" : '-'}</td>
      <td>
        <form style="display:inline-block" action="/send_message" method="post">
          <input type="hidden" name="to_user" value="${r.user_id}">
          <input name="message" placeholder="Feedback..." style="width:140px" required>
          <button class="btn" type="submit">Send</button>
        </form>
      </td>
    </tr>`).join('');
  }

});

function escapeHtml(s){ return String(s).replace(/[&<>"]/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c])); }
