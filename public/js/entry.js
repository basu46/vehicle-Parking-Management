/**
 * POST /entry — register a new vehicle
 */
document.getElementById('formEntry').addEventListener('submit', async (e) => {
  e.preventDefault();
  const vehicle_number = document.getElementById('vehicle_number').value.trim();
  const vehicle_type = document.getElementById('vehicle_type').value;
  const slot_number = parseInt(document.getElementById('slot_number').value, 10);

  try {
    const json = await apiPost('/entry', {
      vehicle_number,
      vehicle_type,
      slot_number,
    });
    showAlert(json.message || 'Entry saved.', 'success');
    e.target.reset();
  } catch (err) {
    const type = err.status === 409 || err.status === 404 ? 'warning' : 'danger';
    showAlert(err.message, type);
  }
});
