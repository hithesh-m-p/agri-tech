
document.addEventListener('DOMContentLoaded', function(){
  const signForms = document.querySelectorAll('.validate-signup');
  signForms.forEach(form=>{
    form.addEventListener('submit', function(e){
      const mobile = form.querySelector('input[name="mobile"]');
      const pwd = form.querySelector('input[name="password"]');
      if (mobile && !/^\d{6,15}$/.test(mobile.value.trim())) {
        alert('Please enter a valid mobile number (6-15 digits).');
        e.preventDefault();
        return false;
      }
      if (pwd && pwd.value.length < 6) {
        alert('Password should be at least 6 characters.');
        e.preventDefault();
        return false;
      }
    })
  });
});
