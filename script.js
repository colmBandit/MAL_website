function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
  const navEl = document.getElementById('nav-' + name);
  if (navEl) navEl.classList.add('active');
  document.getElementById('navLinks').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

function submitForm() {
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();
  if (!email || !message) {
    alert('Please fill in your email and project details.');
    return;
  }
  document.getElementById('formBody').style.display = 'none';
  document.getElementById('formSuccess').style.display = 'block';
}