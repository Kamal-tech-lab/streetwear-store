const products = [
  {
    id: 1,
    name: "Sweater",
    price: 279,
    img: "images/sweater-beige.jpeg",
  },
  { id: 2, name: "Jeans", price: 229, img: "images/jeans-light.jpeg" },
  { id: 3, name: "Jacket", price: 399, img: "images/jacket-black.jpeg" },
  { id: 4, name: "Shirt", price: 299, img: "images/shirt-dark.jpeg" },
  { id: 5, name: "Hoodie", price: 349, img: "images/hoodie-gray.jpeg" },
  { id: 6, name: "Pants", price: 249, img: "images/pants-black.jpeg" },
];

const rack = document.querySelector(".rack");

const panel = document.querySelector("#panel");
const closeBtn = document.querySelector("#close");
const nameEl = document.querySelector("#p-name");
const priceEl = document.querySelector("#p-price");
const sizesBox = document.querySelector("#sizes");
const addBtn = document.querySelector("#add");
const viewCart = document.querySelector("#view-cart");
const cartCount = document.querySelector("#cart-count");
const cartLink = document.querySelector("#cart-link");
const cartPanel = document.querySelector("#cart-panel");
const cartClose = document.querySelector("#cart-close");
const cartItems = document.querySelector("#cart-items");

let current = null;

let selectedSize = null;

let swingTimer = 0;

let lastScroll;
let cart = [];

function renderProducts() {
  rack.innerHTML = products
    .map(
      (p, i) => `
    <div class="item" data-id="${p.id}" style="--i:${i}">
    <img src="${p.img}" alt="${p.name}">
    <span class="name">${p.name}</span>
    <span class="price">${formatPrice(p.price)}</span>
    </div>
    `,
    )
    .join("");
}

function renderSizes() {
  sizesBox.innerHTML = ["M", "L", "XL", "XXL"]
    .map(
      (s) => `
    <button data-size="${s}">${s}</button>`,
    )
    .join("");
}

function openPanel(product) {
  current = product;
  selectedSize = null;
  resetSizes();
  resetAddBtn();
  nameEl.textContent = product.name;
  priceEl.textContent = `${formatPrice(product.price)}`;
  panel.classList.add("open");
}
function resetSizes() {
  sizesBox.querySelectorAll("button").forEach((b) => {
    b.classList.remove("active");
  });
}

function closepanel() {
  panel.classList.remove("open");
}
function selectSize(btn) {
  selectedSize = btn.dataset.size;
  sizesBox.querySelectorAll("button").forEach((d) => {
    d.classList.toggle("active", d === btn);
  });
}
function swingRack() {
  const delta = rack.scrollLeft - lastScroll;
  lastScroll = rack.scrollLeft;

  const tilt = Math.max(-12, Math.min(12, -delta * 0.5));
  rack.style.setProperty("--tilt", `${tilt}deg`);

  clearTimeout(swingTimer);
  swingTimer = setTimeout(() => {
    rack.style.setProperty("--tilt", "0deg");
  }, 100);
}

function addToCart() {
  if (!selectedSize) {
    alert("Choose A Size First");
    return;
  }
  cart.push({
    id: current.id,
    name: current.name,
    price: current.price,
    size: selectedSize,
  });
  saveCart();
  updateCartCount();
  showAdded();
}
function showAdded() {
  addBtn.textContent = "Added to cart";
  viewCart.classList.add("show");
}

function resetAddBtn() {
  addBtn.textContent = "Add to cart";
  viewCart.classList.remove("show");
}

function updateCartCount() {
  cartCount.textContent = cart.length;
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function loadCart() {
  const saved = localStorage.getItem("cart");
  cart = saved ? JSON.parse(saved) : [];
}

function openCart() {
  closepanel();
  renderCart();
  cartPanel.classList.add("open");
}

function closeCart() {
  cartPanel.classList.remove("open");
}

function renderCart() {
  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Cart is empti</p>";
    return;
  }
  const rows = cart
    .map(
      (item, i) => `
  <div class="cart-row">
  <span>${item.name}(${item.size})</span>
  <span>${formatPrice(item.price)}</span>
  <button class="remove" data-index="${i}">Delete</button>
  </div>
  `,
    )
    .join("");
  cartItems.innerHTML =
    rows +
    `<div class="cart-total"></span>Total</span><span>${formatPrice(getTotal())}</span>`;
}

function formatPrice(n) {
  return `$${n}`;
}
function getTotal() {
  return cart.reduce((sum, item) => sum + item.price, 0);
}
function removFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartCount();
  renderCart();
}

rack.addEventListener("click", (a) => {
  const item = a.target.closest(".item");
  if (!item) return;
  const product = products.find((p) => p.id === Number(item.dataset.id));
  openPanel(product);
});

sizesBox.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn) selectSize(btn);
});

closeBtn.addEventListener("click", closepanel);
rack.addEventListener("scroll", swingRack);

addBtn.addEventListener("click", addToCart);

cartLink.addEventListener("click", (e) => {
  e.preventDefault();
  openCart();
});
cartClose.addEventListener("click", closeCart);
viewCart.addEventListener("click", (e) => {
  e.preventDefault();
  openCart();
});
cartItems.addEventListener("click", (e) => {
  const btn = e.target.closest(".remove");
  if (btn) removFromCart(Number(btn.dataset.index));
});
loadCart();
updateCartCount();
renderProducts();
renderSizes();
