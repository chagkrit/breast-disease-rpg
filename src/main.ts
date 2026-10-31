// Stub entry point. The real game flow is wired in Task 9.
const ui = document.getElementById('ui');
if (ui) {
  const p = document.createElement('p');
  p.textContent = 'กำลังเตรียมห้องตรวจ…';
  p.style.padding = '1rem';
  ui.appendChild(p);
}
