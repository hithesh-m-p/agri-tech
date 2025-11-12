
/*
profile.js - live camera preview + capture, and form submit handling to include captured image if any
*/
document.addEventListener('DOMContentLoaded', ()=> {
  const openBtn = document.getElementById('openCamera');
  const closeBtn = document.getElementById('closeCamera');
  const captureBtn = document.getElementById('capturePhoto');
  const video = document.getElementById('video');
  const canvas = document.getElementById('canvas');
  const cameraArea = document.getElementById('cameraArea');
  const photoFile = document.getElementById('photoFile');
  const profileForm = document.getElementById('profileForm');
  let stream;
  let capturedBlob = null;

  openBtn.addEventListener('click', async ()=> {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      video.srcObject = stream;
      cameraArea.style.display = '';
      openBtn.style.display = 'none';
      captureBtn.style.display = '';
      closeBtn.style.display = '';
    } catch (e) {
      alert('Could not open camera: ' + e.message);
    }
  });

  captureBtn.addEventListener('click', ()=> {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(blob => {
      capturedBlob = blob;
      // show preview
      const url = URL.createObjectURL(blob);
      document.getElementById('profilePhoto').src = url;
      // stop camera
      if(stream){
        stream.getTracks().forEach(t=>t.stop());
        stream = null;
      }
      video.srcObject = null;
      cameraArea.style.display = 'none';
      openBtn.style.display = '';
      captureBtn.style.display = 'none';
      closeBtn.style.display = 'none';
    }, 'image/jpeg', 0.95);
  });

  closeBtn.addEventListener('click', ()=> {
    if(stream) stream.getTracks().forEach(t=>t.stop());
    video.srcObject = null;
    cameraArea.style.display = 'none';
    openBtn.style.display = '';
    captureBtn.style.display = 'none';
    closeBtn.style.display = 'none';
  });

  profileForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const form = new FormData();
    form.append('name', document.getElementById('nameField').value);
    form.append('dob', document.getElementById('dobField').value);
    form.append('mobile', document.getElementById('mobileField').value);
    form.append('address', document.getElementById('addressField').value);
    // if capturedBlob exists, append it, else append file input if chosen
    if(capturedBlob){
      form.append('photo', capturedBlob, 'capture.jpg');
    } else if(photoFile.files && photoFile.files[0]){
      form.append('photo', photoFile.files[0]);
    }
    // send via fetch
    const res = await fetch('/upload_profile', { method: 'POST', body: form });
    if(res.ok){
      window.location.href = '/profile';
    } else {
      alert('Error saving profile');
    }
  });

  // fetch current user info to populate fields
  fetch('/api/me').then(r=>r.json()).then(user=>{
    if(user){
      document.getElementById('profilePhoto').src = user.photo ? '/public/uploads/' + user.photo : '/public/uploads/default-avatar.png';
      document.getElementById('profileName').innerText = user.name || 'User';
      document.getElementById('sidePhoto')?.setAttribute('src', user.photo ? '/public/uploads/' + user.photo : '/public/uploads/default-avatar.png');
      document.getElementById('sideName')?.innerText = user.name || 'You';
      document.getElementById('nameField').value = user.name || '';
      document.getElementById('dobField').value = user.dob || '';
      document.getElementById('mobileField').value = user.mobile || '';
      document.getElementById('addressField').value = user.address || '';
    }
  }).catch(()=>{});
});
