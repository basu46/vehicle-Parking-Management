/**
 * POST /exit — show duration and fee
 */
function renderExitResult(data) {
  const card = document.getElementById('resultCard');
  const list = document.getElementById('resultList');
  list.innerHTML = '';
  const rows = [
    ['Vehicle', data.vehicle_number],
    ['Type', data.vehicle_type],
    ['Slot', String(data.slot_number)],
    ['Entry', new Date(data.entry_time).toLocaleString()],
    ['Exit', new Date(data.exit_time).toLocaleString()],
    ['Billed hours', String(data.duration_hours_billed)],
    ['Fee', `₹${Number(data.fee).toFixed(2)}`],
  ];
  rows.forEach(([label, val]) => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between';
    li.innerHTML = `<span>${label}</span><strong>${val}</strong>`;
    list.appendChild(li);
  });
  card.classList.remove('d-none');
}

document.getElementById('formExit').addEventListener('submit', async (e) => {
  e.preventDefault();
  const vehicle_number = document.getElementById('vehicle_number').value.trim();
  document.getElementById('resultCard').classList.add('d-none');

  try {
    const json = await apiPost('/exit', { vehicle_number });
    showAlert(json.message || 'Exit recorded.', 'success');
    if (json.data) renderExitResult(json.data);
  } catch (err) {
    showAlert(err.message, err.status === 404 ? 'warning' : 'danger');
  }
});
