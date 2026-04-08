const PRODUCTS = {
  apple: { name: "Apple", emoji: "🍏", price: 0.99 },
  banana: { name: "Banana", emoji: "🍌", price: 0.79 },
  lemon: { name: "Lemon", emoji: "🍋", price: 0.69 },
  pineapple: { name: "Pineapple", emoji: "🍍", price: 4.99 },
};

function getBasket() {
  try {
    const basket = localStorage.getItem("basket");
    if (!basket) return [];
    const parsed = JSON.parse(basket);
    if (!Array.isArray(parsed)) return [];

    // Normalize old-format basket (array of ids) to objects { id, qty }
    const normalized = parsed.map((entry) => {
      if (typeof entry === "string") return { id: entry, qty: 1 };
      if (entry && typeof entry === "object") {
        // Ensure shape
        const id = entry.id || entry.product || entry.name;
        const qty = Number(entry.qty) || Number(entry.quantity) || 1;
        return { id, qty };
      }
      return null;
    }).filter(Boolean);

    return normalized;
  } catch (error) {
    console.warn("Error parsing basket from localStorage:", error);
    return [];
  }
}

function addToBasket(product) {
  // Accept either a string id, or an object { id, qty }
  const basket = getBasket();
  let entry = null;
  if (typeof product === "string") {
    entry = { id: product, qty: 1 };
  } else if (product && typeof product === "object") {
    entry = { id: product.id || product.product, qty: Number(product.qty) || 1 };
  }
  if (!entry || !entry.id) return;
  basket.push(entry);
  localStorage.setItem("basket", JSON.stringify(basket));
}

function clearBasket() {
  localStorage.removeItem("basket");
}

function renderBasket() {
  const basket = getBasket();
  const basketList = document.getElementById("basketList");
  const cartButtonsRow = document.querySelector(".cart-buttons-row");
  if (!basketList) return;
  basketList.innerHTML = "";
  if (basket.length === 0) {
    basketList.innerHTML = "<li>No products in basket.</li>";
    if (cartButtonsRow) cartButtonsRow.style.display = "none";
    return;
  }

  // Aggregate quantities by product id
  const agg = {};
  basket.forEach((entry) => {
    const id = entry.id;
    const qty = Number(entry.qty) || 1;
    if (!agg[id]) agg[id] = 0;
    agg[id] += qty;
  });

  let total = 0;
  Object.keys(agg).forEach((id) => {
    const qty = agg[id];
    const item = PRODUCTS[id];
    if (item) {
      const line = document.createElement("li");
      const lineTotal = (item.price || 0) * qty;
      total += lineTotal;
      line.innerHTML = `<span class='basket-emoji'>${item.emoji}</span> <span>${item.name}</span> — <strong>${qty}</strong> × €${(item.price||0).toFixed(2)} = €${lineTotal.toFixed(2)}</span>`;
      basketList.appendChild(line);
    }
  });

  const totalLi = document.createElement("li");
  totalLi.innerHTML = `<strong>Total: €${total.toFixed(2)}</strong>`;
  basketList.appendChild(totalLi);

  if (cartButtonsRow) cartButtonsRow.style.display = "flex";
}

function renderBasketIndicator() {
  const basket = getBasket();
  let indicator = document.querySelector(".basket-indicator");
  if (!indicator) {
    const basketLink = document.querySelector(".basket-link");
    if (!basketLink) return;
    indicator = document.createElement("span");
    indicator.className = "basket-indicator";
    basketLink.appendChild(indicator);
  }

  const totalCount = basket.reduce((sum, it) => sum + (Number(it.qty) || 1), 0);

  if (totalCount > 0) {
    indicator.textContent = totalCount;
    indicator.style.display = "flex";
  } else {
    indicator.style.display = "none";
  }
}

// Call this on page load and after basket changes
if (document.readyState !== "loading") {
  renderBasketIndicator();
} else {
  document.addEventListener("DOMContentLoaded", renderBasketIndicator);
}

// Patch basket functions to update indicator
const origAddToBasket = window.addToBasket;
window.addToBasket = function (product) {
  origAddToBasket(product);
  renderBasketIndicator();
};
const origClearBasket = window.clearBasket;
window.clearBasket = function () {
  origClearBasket();
  renderBasketIndicator();
};
