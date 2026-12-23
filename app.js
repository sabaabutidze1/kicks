let allSneakers = [];
let filteredSneakers = [];
const cartManager = createCartManager(0);

// 1. ასინქრონული ჩატვირთვა JSON ფაილიდან (async/await + try/catch)
async function loadSneakers() {
  try {
    const response = await fetch("data/sneakers.json");
    if (!response.ok) {
      throw new Error(`HTTP შეცდომა: ${response.status}`);
    }
    const rawData = await response.json();
    allSneakers = rawData.map((item) => new Sneaker(item));
    filteredSneakers = [...allSneakers];

    populateFilterOptions(allSneakers);
    renderCatalog(filteredSneakers);
  } catch (error) {
    console.error("მონაცემების ჩატვირთვის შეცდომა:", error);
    const grid = document.getElementById("product-grid");
    if (grid) {
      grid.innerHTML = `<div class="error-box">მონაცემების ჩატვირთვა ვერ მოხერხდა. გთხოვთ გაუშვათ პროექტი Live Server-ით.</div>`;
    }
  }
}

// 2. ფილტრების dropdown-ების შევსება
function populateFilterOptions(sneakers) {
  const brandSelect = document.getElementById("filter-brand");
  const colorSelect = document.getElementById("filter-color");
  if (!brandSelect || !colorSelect) return;

  const brands = [...new Set(sneakers.map((s) => s.brand))];
  const colors = [...new Set(sneakers.map((s) => s.color))];

  brands.forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b;
    opt.textContent = b;
    brandSelect.appendChild(opt);
  });

  colors.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    colorSelect.appendChild(opt);
  });
}

// 3. კატალოგის დინამიური რენდერი (DOM Manipulation)
function renderCatalog(sneakers) {
  const grid = document.getElementById("product-grid");
  const countEl = document.getElementById("results-count");
  if (!grid) return;

  if (countEl) {
    countEl.textContent = `ნაჩვენებია ${sneakers.length} მოდელი`;
  }

  if (sneakers.length === 0) {
    grid.innerHTML = `<div class="empty-state">არჩეული ფილტრებით მოდელები არ მოიძებნა.</div>`;
    return;
  }

  grid.innerHTML = sneakers
    .map(
      (s) => `
      <article class="product-card" data-id="${s.id}">
        <div class="product-img-wrap">
          <img src="${s.image}" alt="${s.name}" loading="lazy" />
          <span class="badge">${s.brand}</span>
        </div>
        <div class="product-info">
          <h3>${s.name}</h3>
          <p class="product-meta">${s.color} • ${s.category}</p>
          <div class="product-footer">
            <span class="price">${s.getFormattedPrice()}</span>
            <button class="btn-outline" onclick="openProductModal(${s.id})">დეტალები</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// 4. ფილტრაცია და სორტირება
function applyFiltersAndSort() {
  const brand = document.getElementById("filter-brand")?.value || "all";
  const color = document.getElementById("filter-color")?.value || "all";
  const size = document.getElementById("filter-size")?.value || "all";
  const maxPrice = Number(document.getElementById("filter-price")?.value || 500);
  const sortBy = document.getElementById("sort-price")?.value || "default";

  const priceValLabel = document.getElementById("price-value");
  if (priceValLabel) priceValLabel.textContent = `$${maxPrice}`;

  filteredSneakers = allSneakers.filter((s) => {
    const matchBrand = brand === "all" || s.brand === brand;
    const matchColor = color === "all" || s.color === color;
    const matchPrice = s.price <= maxPrice;
    const matchSize = size === "all" || s.isSizeAvailable(size);
    return matchBrand && matchColor && matchPrice && matchSize;
  });

  if (sortBy === "asc") {
    filteredSneakers.sort((a, b) => a.price - b.price);
  } else if (sortBy === "desc") {
    filteredSneakers.sort((a, b) => b.price - a.price);
  }

  renderCatalog(filteredSneakers);
}

// 5. მოდალური ფანჯრის გახსნა და ზომის მიხედვით მარაგის შემოწმება
function openProductModal(id) {
  const sneaker = allSneakers.find((s) => s.id === id);
  if (!sneaker) return;

  const modalBody = document.getElementById("modal-body");
  const sizes = Object.keys(sneaker.stock);

  modalBody.innerHTML = `
    <div class="modal-grid">
      <div class="modal-image">
        <img src="${sneaker.image}" alt="${sneaker.name}" />
      </div>
      <div class="modal-details">
        <span class="modal-brand">${sneaker.brand}</span>
        <h2>${sneaker.name}</h2>
        <p class="modal-price">${sneaker.getFormattedPrice()}</p>
        <p class="modal-desc">${sneaker.description}</p>

        <div class="size-selector">
          <label for="modal-size-select">აირჩიეთ ზომა:</label>
          <select id="modal-size-select" onchange="checkStockUI(${sneaker.id}, this.value)">
            ${sizes
              .map(
                (sz) =>
                  `<option value="${sz}">EU ${sz} ${sneaker.isSizeAvailable(sz) ? "" : "(ამოწურულია)"}</option>`
              )
              .join("")}
          </select>
          <p id="stock-status" class="stock-status"></p>
        </div>

        <button id="add-to-cart-btn" class="btn-primary" onclick="addToCart(${sneaker.id})">
          კალათაში დამატება
        </button>
      </div>
    </div>
  `;

  checkStockUI(sneaker.id, sizes[0]);
  showModalWithEffect();
}

function checkStockUI(sneakerId, size) {
  const sneaker = allSneakers.find((s) => s.id === sneakerId);
  const statusEl = document.getElementById("stock-status");
  const addBtn = document.getElementById("add-to-cart-btn");
  if (!sneaker || !statusEl || !addBtn) return;

  const qty = sneaker.getStockBySize(size);
  if (qty > 0) {
    statusEl.textContent = `მარაგშია: ${qty} წყვილი`;
    statusEl.className = "stock-status in-stock";
    addBtn.disabled = false;
  } else {
    statusEl.textContent = "არჩეული ზომა ამოწურულია";
    statusEl.className = "stock-status out-of-stock";
    addBtn.disabled = true;
  }
}

// 6. კალათაში დამატება
function addToCart(sneakerId) {
  const sneaker = allSneakers.find((s) => s.id === sneakerId);
  const sizeSelect = document.getElementById("modal-size-select");
  if (!sneaker || !sizeSelect) return;

  const selectedSize = sizeSelect.value;
  if (!sneaker.isSizeAvailable(selectedSize)) {
    showToast("ეს ზომა მარაგში აღარ არის", true);
    return;
  }

  const cart = getCartFromStorage();
  const existing = cart.find((item) => item.id === sneaker.id && item.size === selectedSize);

  if (existing) {
    if (existing.quantity < sneaker.getStockBySize(selectedSize)) {
      existing.quantity += 1;
    } else {
      showToast("მეტი რაოდენობა მარაგში არ არის", true);
      return;
    }
  } else {
    cart.push({
      id: sneaker.id,
      brand: sneaker.brand,
      name: sneaker.name,
      price: sneaker.price,
      image: sneaker.image,
      size: selectedSize,
      quantity: 1
    });
  }

  saveCartToStorage(cart);
  updateCartBadge();
  $("#product-modal").fadeOut(200);
  showToast(`${sneaker.name} (EU ${selectedSize}) დაემატა კალათაში`);
}

// 7. კალათის რაოდენობის განახლება Header-ში
function updateCartBadge() {
  const cart = getCartFromStorage();
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const badges = document.querySelectorAll(".cart-count");
  badges.forEach((b) => (b.textContent = totalQty));
}

// 8. კალათის გვერდის რენდერი (cart.html)
function renderCartPage() {
  const container = document.getElementById("cart-items-container");
  if (!container) return;

  const cart = getCartFromStorage();
  if (cart.length === 0) {
    container.innerHTML = `<div class="empty-state">თქვენი კალათა ცარიელია. <a href="index.html">გადადით კატალოგში</a></div>`;
    updateSummaryUI(cart);
    return;
  }

  container.innerHTML = cart
    .map(
      (item, index) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4>${item.brand} - ${item.name}</h4>
          <p>ზომა: EU ${item.size} | ფასი: $${item.price.toFixed(2)}</p>
        </div>
        <div class="cart-item-actions">
          <button class="qty-btn" onclick="changeCartQty(${index}, -1)">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" onclick="changeCartQty(${index}, 1)">+</button>
          <button class="remove-btn" onclick="removeCartItem(${index})">წაშლა</button>
        </div>
      </div>
    `
    )
    .join("");

  updateSummaryUI(cart);
}

function changeCartQty(index, delta) {
  const cart = getCartFromStorage();
  if (!cart[index]) return;
  cart[index].quantity += delta;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  saveCartToStorage(cart);
  renderCartPage();
  updateCartBadge();
}

function removeCartItem(index) {
  const cart = getCartFromStorage();
  cart.splice(index, 1);
  saveCartToStorage(cart);
  renderCartPage();
  updateCartBadge();
  showToast("პროდუქტი წაიშალა კალათიდან");
}

function updateSummaryUI(cart) {
  const subtotalEl = document.getElementById("summary-subtotal");
  const discountEl = document.getElementById("summary-discount");
  const totalEl = document.getElementById("summary-total");
  if (!subtotalEl || !totalEl) return;

  const { subtotal, discountAmount, finalTotal } = cartManager.calculateFinalTotal(cart);
  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  discountEl.textContent = `-$${discountAmount.toFixed(2)}`;
  totalEl.textContent = `$${finalTotal.toFixed(2)}`;
}

// 9. შეკვეთის ფორმის ვალიდაცია
function validateOrderForm(e) {
  e.preventDefault();
  const cart = getCartFromStorage();
  if (cart.length === 0) {
    showToast("კალათა ცარიელია! დაამატეთ პროდუქტი.", true);
    return;
  }

  const name = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();

  let isValid = true;
  document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));

  if (name.length < 3) {
    document.getElementById("err-name").textContent = "შეიყვანეთ სრული სახელი (მინ. 3 სიმბოლო)";
    isValid = false;
  }
  if (!/^[0-9+\s-]{9,15}$/.test(phone)) {
    document.getElementById("err-phone").textContent = "შეიყვანეთ სწორი ტელეფონის ნომერი";
    isValid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById("err-email").textContent = "შეიყვანეთ სწორი ელფოსტა";
    isValid = false;
  }
  if (address.length < 5) {
    document.getElementById("err-address").textContent = "შეიყვანეთ მიწოდების მისამართი";
    isValid = false;
  }

  if (isValid) {
    clearCartStorage();
    updateCartBadge();
    renderCartPage();
    document.getElementById("checkout-form").reset();
    showToast("შეკვეთა წარმატებით გაფორმდა! გმადლობთ.");
  }
}

// ინიციალიზაცია
document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();

  if (document.getElementById("product-grid")) {
    loadSneakers();
    ["filter-brand", "filter-color", "filter-size", "filter-price", "sort-price"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", applyFiltersAndSort);
    });
    const resetBtn = document.getElementById("reset-filters-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        document.getElementById("filter-brand").value = "all";
        document.getElementById("filter-color").value = "all";
        document.getElementById("filter-size").value = "all";
        document.getElementById("filter-price").value = 500;
        document.getElementById("sort-price").value = "default";
        applyFiltersAndSort();
      });
    }
  }

  if (document.getElementById("cart-items-container")) {
    renderCartPage();
    const promoBtn = document.getElementById("apply-promo-btn");
    if (promoBtn) {
      promoBtn.addEventListener("click", () => {
        const code = document.getElementById("promo-input").value;
        const result = cartManager.applyPromoCode(code);
        showToast(result.message, !result.success);
        updateSummaryUI(getCartFromStorage());
      });
    }
    const form = document.getElementById("checkout-form");
    if (form) form.addEventListener("submit", validateOrderForm);
  }
});
