/**
 * GET /slots — fill summary + table
 */
async function loadSlots() {
  try {
    const json = await apiGet('/slots');
    if (!json.success || !json.data) {
      showAlert(json.message || 'Could not load slots', 'danger');
      return;
    }
    const d = json.data;
    document.getElementById('sumTotal').textContent = d.total_slots;
    document.getElementById('sumAvail').textContent = d.available_count;
    document.getElementById('sumOcc').textContent = d.occupied_count;

    const tbody = document.getElementById('slotTableBody');
    tbody.innerHTML = '';
    d.slots.forEach((s) => {
      const tr = document.createElement('tr');
      const badgeClass =
        s.status === 'available' ? 'badge-slot-available' : 'badge-slot-occupied';
      tr.innerHTML = `
        <td>${s.slot_number}</td>
        <td><span class="badge ${badgeClass}">${s.status}</span></td>
      `;
      tbody.appendChild(tr);
    });
  } catch (e) {
    showAlert(e.message || 'Network error', 'danger');
  }
}

document.getElementById('btnRefresh').addEventListener('click', loadSlots);
loadSlots();
