/**
 * BeforeUse Shared UI Helpers
 * Handles sidebar navigation, mobile drawer, toast notifications,
 * confirmation modals, and expiry status formatting.
 */

import { ApiService } from './api.js';

export const CATEGORY_GROUPS = [
  {
    label: 'Kitchen & Groceries',
    items: ['Dairy & Eggs', 'Produce', 'Meat & Seafood', 'Bakery', 'Pantry & Dry Goods', 'Beverages', 'Frozen']
  },
  {
    label: 'Personal Care & Health',
    items: ['Toiletries', 'Skincare & Cosmetics', 'Medicine & First Aid']
  },
  {
    label: 'Home & Cleaning',
    items: ['Cleaning Supplies', 'Laundry', 'Paper & Disposables']
  },
  {
    label: 'Other',
    items: ['Pet Supplies', 'Other']
  }
];

export const CATEGORIES = CATEGORY_GROUPS.flatMap((g) => g.items);

export function populateCategorySelect(selectEl, defaultLabel = '') {
  if (!selectEl) return;
  selectEl.innerHTML = '';
  if (defaultLabel) {
    const defOpt = document.createElement('option');
    defOpt.value = '';
    defOpt.textContent = defaultLabel;
    selectEl.appendChild(defOpt);
  }
  CATEGORY_GROUPS.forEach((group) => {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.label;
    group.items.forEach((cat) => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      optgroup.appendChild(opt);
    });
    selectEl.appendChild(optgroup);
  });
}

export function getDaysUntilExpiry(expiryDateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
}

export function getExpiryBadge(expiryDateStr) {
  const days = getDaysUntilExpiry(expiryDateStr);
  if (days < 0) {
    return `<span class="ub-badge ub-badge-danger"><i class="bi bi-exclamation-circle"></i> Expired (${Math.abs(days)}d ago)</span>`;
  }
  if (days === 0) {
    return `<span class="ub-badge ub-badge-danger"><i class="bi bi-clock"></i> Expires today</span>`;
  }
  if (days <= 7) {
    return `<span class="ub-badge ub-badge-warning"><i class="bi bi-clock"></i> ${days}d left</span>`;
  }
  if (days <= 30) {
    return `<span class="ub-badge ub-badge-neutral">${days}d left</span>`;
  }
  return `<span class="ub-badge ub-badge-success">Fresh</span>`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function showToast(message, type = 'success') {
  let container = document.getElementById('ubToastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'ubToastContainer';
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    container.style.zIndex = '1080';
    document.body.appendChild(container);
  }

  const icon = type === 'danger' ? 'bi-exclamation-triangle-fill text-danger' : 'bi-check-circle-fill text-success';
  const toastEl = document.createElement('div');
  toastEl.className = 'toast align-items-center bg-white border shadow-sm';
  toastEl.setAttribute('role', 'alert');
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body d-flex align-items-center gap-2">
        <i class="bi ${icon}"></i>
        <span>${escapeHtml(message)}</span>
      </div>
      <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;
  container.appendChild(toastEl);
  const toast = new window.bootstrap.Toast(toastEl, { delay: 3200 });
  toast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

export function confirmAction({ title = 'Confirm Action', message = 'Are you sure?', confirmText = 'Delete', confirmClass = 'btn-danger' }) {
  return new Promise((resolve) => {
    let modalEl = document.getElementById('ubConfirmModal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'ubConfirmModal';
      modalEl.className = 'modal fade';
      modalEl.tabIndex = -1;
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered modal-sm">
          <div class="modal-content">
            <div class="modal-header border-0 pb-0">
              <h5 class="modal-title fs-6 fw-semibold" id="ubConfirmTitle"></h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body text-muted small" id="ubConfirmMessage"></div>
            <div class="modal-footer border-0 pt-0">
              <button type="button" class="btn btn-light btn-sm" data-bs-dismiss="modal">Cancel</button>
              <button type="button" class="btn btn-sm" id="ubConfirmBtn"></button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);
    }

    modalEl.querySelector('#ubConfirmTitle').textContent = title;
    modalEl.querySelector('#ubConfirmMessage').textContent = message;
    const confirmBtn = modalEl.querySelector('#ubConfirmBtn');
    confirmBtn.textContent = confirmText;
    confirmBtn.className = `btn btn-sm ${confirmClass}`;

    const modal = new window.bootstrap.Modal(modalEl);
    let settled = false;

    const onConfirm = () => {
      settled = true;
      modal.hide();
      resolve(true);
    };

    const onHidden = () => {
      confirmBtn.removeEventListener('click', onConfirm);
      modalEl.removeEventListener('hidden.bs.modal', onHidden);
      if (!settled) resolve(false);
    };

    confirmBtn.addEventListener('click', onConfirm);
    modalEl.addEventListener('hidden.bs.modal', onHidden);
    modal.show();
  });
}

export function initAppShell(activePage) {
  const sidebar = document.getElementById('ubSidebar');
  const backdrop = document.getElementById('ubSidebarBackdrop');
  const toggleBtn = document.getElementById('ubSidebarToggle');

  if (toggleBtn && sidebar && backdrop) {
    const closeSidebar = () => {
      sidebar.classList.remove('show');
      backdrop.classList.remove('show');
    };
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('show');
      backdrop.classList.toggle('show');
    });
    backdrop.addEventListener('click', closeSidebar);
  }

  document.querySelectorAll('.ub-nav-link[data-page]').forEach((link) => {
    if (link.dataset.page === activePage) {
      link.classList.add('active');
    }
  });

  const user = JSON.parse(localStorage.getItem('ub_user_v1') || 'null');
  const avatarEl = document.getElementById('ubUserAvatar');
  const nameEl = document.getElementById('ubUserName');
  if (user && avatarEl && nameEl) {
    const initials = user.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    avatarEl.textContent = initials || 'UB';
    nameEl.textContent = user.name;
  }

  const sidebarLogoutBtn = document.getElementById('ubSidebarLogout');
  if (sidebarLogoutBtn) {
    sidebarLogoutBtn.addEventListener('click', () => {
      ApiService.logout();
      window.location.href = 'login.html';
    });
  }
}
