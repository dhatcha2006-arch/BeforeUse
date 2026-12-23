/**
 * BeforeUse API Service Layer
 * Structured for future Flask REST API integration (/api/v1/*).
 * Currently uses localStorage-backed realistic sample data when USE_MOCK_API is true.
 */

const API_CONFIG = {
  BASE_URL: '/api/v1',
  USE_MOCK_API: true
};

const STORAGE_KEYS = {
  USER: 'ub_user_v1',
  TOKEN: 'ub_token_v1',
  PRODUCTS: 'ub_products_v1',
  SHOPPING: 'ub_shopping_v1'
};

function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function getDefaultProducts() {
  return [
    {
      id: 1,
      name: 'Organic Whole Milk',
      category: 'Dairy & Eggs',
      purchaseDate: offsetDate(-6),
      expiryDate: offsetDate(2),
      quantity: 1,
      unit: 'Litre',
      minStock: 2,
      notes: 'Keep on middle fridge shelf'
    },
    {
      id: 2,
      name: 'Greek Yogurt (Plain)',
      category: 'Dairy & Eggs',
      purchaseDate: offsetDate(-10),
      expiryDate: offsetDate(-1),
      quantity: 1,
      unit: 'Tub',
      minStock: 1,
      notes: 'Check before using'
    },
    {
      id: 3,
      name: 'Whole Wheat Bread',
      category: 'Bakery',
      purchaseDate: offsetDate(-3),
      expiryDate: offsetDate(4),
      quantity: 1,
      unit: 'Loaf',
      minStock: 1,
      notes: 'Sandwich bread'
    },
    {
      id: 4,
      name: 'Dishwashing Liquid',
      category: 'Cleaning Supplies',
      purchaseDate: offsetDate(-30),
      expiryDate: offsetDate(365),
      quantity: 1,
      unit: 'Bottle',
      minStock: 2,
      notes: 'Lemon scent, under kitchen sink'
    },
    {
      id: 5,
      name: 'Baby Spinach',
      category: 'Produce',
      purchaseDate: offsetDate(-4),
      expiryDate: offsetDate(3),
      quantity: 200,
      unit: 'g',
      minStock: 250,
      notes: 'For smoothies and salads'
    },
    {
      id: 6,
      name: 'Basmati Rice',
      category: 'Pantry',
      purchaseDate: offsetDate(-45),
      expiryDate: offsetDate(240),
      quantity: 3,
      unit: 'kg',
      minStock: 1,
      notes: 'Airtight container'
    },
    {
      id: 7,
      name: 'Hand Soap Refill',
      category: 'Toiletries',
      purchaseDate: offsetDate(-20),
      expiryDate: offsetDate(180),
      quantity: 1,
      unit: 'Bottle',
      minStock: 2,
      notes: 'Bathroom cabinet'
    },
    {
      id: 8,
      name: 'Free-Range Eggs',
      category: 'Dairy & Eggs',
      purchaseDate: offsetDate(-5),
      expiryDate: offsetDate(12),
      quantity: 12,
      unit: 'pcs',
      minStock: 6,
      notes: ''
    },
    {
      id: 9,
      name: 'Canned Chickpeas',
      category: 'Pantry',
      purchaseDate: offsetDate(-60),
      expiryDate: offsetDate(22),
      quantity: 4,
      unit: 'Cans',
      minStock: 2,
      notes: 'Pantry top shelf'
    }
  ];
}

function getDefaultShoppingList() {
  return [
    { id: 101, name: 'Organic Whole Milk', quantity: '2 Litres', category: 'Dairy & Eggs', purchased: false },
    { id: 102, name: 'Dishwashing Liquid', quantity: '1 Bottle', category: 'Cleaning Supplies', purchased: false },
    { id: 103, name: 'Hand Soap Refill', quantity: '1 Bottle', category: 'Toiletries', purchased: false },
    { id: 104, name: 'Olive Oil', quantity: '1 Litre', category: 'Pantry', purchased: true }
  ];
}

function getDefaultUser() {
  return {
    id: 1,
    name: 'Karthik Subramanian',
    email: 'karthik.s@gmail.com',
    householdName: 'Subramanian Home',
    expiryAlertDays: 7,
    emailNotifications: true
  };
}

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(getDefaultProducts()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SHOPPING)) {
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(getDefaultShoppingList()));
  }
  if (!localStorage.getItem(STORAGE_KEYS.USER)) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(getDefaultUser()));
  }
}

initStorage();

async function request(endpoint, options = {}) {
  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || `HTTP ${response.status}`);
  }
  return response.json();
}

function delay(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const ApiService = {
  // Authentication
  async login(email, password) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
    }
    await delay(250);
    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)) || getDefaultUser();
    user.email = email;
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.TOKEN, 'mock-jwt-token');
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify([]));
    return { user, token: 'mock-jwt-token' };
  },

  async register(payload) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
    await delay(250);
    const user = {
      id: Date.now(),
      name: payload.name,
      email: payload.email,
      householdName: payload.householdName || `${payload.name.split(' ')[0]}'s Household`,
      expiryAlertDays: 7,
      emailNotifications: true
    };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.TOKEN, 'mock-jwt-token');
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify([]));
    return { user, token: 'mock-jwt-token' };
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  },

  // Dashboard
  async getDashboardStats() {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/dashboard/stats');
    }
    await delay();
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let expiringSoon = 0;
    let expired = 0;
    let lowStock = 0;

    products.forEach((p) => {
      const exp = new Date(p.expiryDate);
      exp.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) expired++;
      else if (diffDays <= 7) expiringSoon++;
      if (Number(p.quantity) <= Number(p.minStock)) lowStock++;
    });

    return {
      totalProducts: products.length,
      expiringSoon,
      expired,
      lowStock
    };
  },

  // Products
  async getProducts() {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/products');
    }
    await delay();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
  },

  async getProductById(id) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request(`/products/${id}`);
    }
    await delay(120);
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    return products.find((p) => String(p.id) === String(id)) || null;
  },

  async createProduct(productData) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/products', {
        method: 'POST',
        body: JSON.stringify(productData)
      });
    }
    await delay(200);
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    const newProduct = { ...productData, id: Date.now() };
    products.unshift(newProduct);
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    return newProduct;
  },

  async updateProduct(id, productData) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(productData)
      });
    }
    await delay(200);
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    const idx = products.findIndex((p) => String(p.id) === String(id));
    if (idx === -1) throw new Error('Product not found');
    products[idx] = { ...products[idx], ...productData, id: products[idx].id };
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    return products[idx];
  },

  async deleteProduct(id) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request(`/products/${id}`, { method: 'DELETE' });
    }
    await delay(180);
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    const filtered = products.filter((p) => String(p.id) !== String(id));
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(filtered));
    return { deleted: true };
  },

  // Alerts
  async getAlerts() {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/alerts');
    }
    await delay();
    const products = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expired = [];
    const within7Days = [];
    const within30Days = [];
    const lowStock = [];

    products.forEach((p) => {
      const exp = new Date(p.expiryDate);
      exp.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));

      if (diffDays < 0) expired.push({ ...p, diffDays });
      else if (diffDays <= 7) within7Days.push({ ...p, diffDays });
      else if (diffDays <= 30) within30Days.push({ ...p, diffDays });

      if (Number(p.quantity) <= Number(p.minStock)) {
        lowStock.push({ ...p, diffDays });
      }
    });

    return { expired, within7Days, within30Days, lowStock };
  },

  // Shopping List
  async getShoppingList() {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/shopping-list');
    }
    await delay();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING)) || [];
  },

  async addShoppingItem(item) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/shopping-list', {
        method: 'POST',
        body: JSON.stringify(item)
      });
    }
    await delay(150);
    const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING)) || [];
    const newItem = { ...item, id: Date.now(), purchased: false };
    list.unshift(newItem);
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(list));
    return newItem;
  },

  async toggleShoppingItem(id) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request(`/shopping-list/${id}/toggle`, { method: 'PATCH' });
    }
    await delay(100);
    const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING)) || [];
    const idx = list.findIndex((i) => String(i.id) === String(id));
    if (idx !== -1) {
      list[idx].purchased = !list[idx].purchased;
      localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(list));
    }
    return list[idx];
  },

  async deleteShoppingItem(id) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request(`/shopping-list/${id}`, { method: 'DELETE' });
    }
    await delay(120);
    const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.SHOPPING)) || [];
    const filtered = list.filter((i) => String(i.id) !== String(id));
    localStorage.setItem(STORAGE_KEYS.SHOPPING, JSON.stringify(filtered));
    return { deleted: true };
  },

  // User Profile
  async getProfile() {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/profile');
    }
    await delay(120);
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)) || getDefaultUser();
  },

  async updateProfile(profileData) {
    if (!API_CONFIG.USE_MOCK_API) {
      return request('/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData)
      });
    }
    await delay(200);
    const current = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER)) || getDefaultUser();
    const updated = { ...current, ...profileData };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
    return updated;
  }
};
