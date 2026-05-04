/**
 * Loads /dashboard and fills the stat cards
 */
async function loadDashboard() {
  try {
    const json = await apiGet('/dashboard');
    if (!json.success || !json.data) {
      showAlert(json.message || 'Could not load dashboard', 'danger');
      return;
    }
    const d = json.data;
    document.getElementById('statParked').textContent = d.total_vehicles_parked;
    document.getElementById('statAvailable').textContent = d.available_slots;
    document.getElementById('statTotalSlots').textContent = d.total_slots;
    document.getElementById('statEarnings').textContent = Number(d.total_earnings).toFixed(2);
  } catch (e) {
    showAlert(e.message || 'Network error — is the server running?', 'danger');
  }
}

document.getElementById('btnRefresh').addEventListener('click', loadDashboard);
loadDashboard();
