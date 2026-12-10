// products: مصفوفة المنتجات، كل منتج فيه id واسم وسعر
const products = [
  {
    id: 1,
    name: "Stars Blak",
    price: 800,
    img: "images/statsBlak.png",
    sizes: ["L", "XL"],
  },
  {
    id: 2,
    name: "Crewneck",
    price: 650,
    img: "images/Crewneck.png",
    sizes: ["M", "L", "XL", "XXL"],
  },
  {
    id: 3,
    name: "Stars Grey",
    price: 800,
    img: "images/stars.Grey.png",
    sizes: ["L", "XL"],
  },
  {
    id: 4,
    name: "Sten",
    price: 750,
    img: "images/sten.png",
    sizes: ["L", "XL"],
  },
];
const ORDER_PHONE = "201225379208";
const orderForm = document.querySelector("#order-form");
const govSelect = document.querySelector("#o-gov");

const governorates = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "الدقهلية",
  "الشرقية",
  "القليوبية",
  "كفر الشيخ",
  "الغربية",
  "المنوفية",
  "البحيرة",
  "الإسماعيلية",
  "بورسعيد",
  "السويس",
  "دمياط",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "الوادي الجديد",
  "مطروح",
  "شمال سيناء",
  "جنوب سيناء",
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

const buyBtn = document.querySelector("#buy");
const orderPanel = document.querySelector("#order-panel");
const orderClose = document.querySelector("#order-close");
const orderSummary = document.querySelector("#order-summary");

const qtyValue = document.querySelector("#qty-value");
const qtyMinus = document.querySelector("#qty-minus");
const qtyPlus = document.querySelector("#qty-plus");
// allSizes: كل المقاسات اللي بتظهر لأي منتج
const allSizes = ["M", "L", "XL", "XXL"];

// current: القطعة المفتوحة دلوقتي
let current = null;
//| selectedSize: المقاس المختار |
let selectedSize = null;
// swingTimer و lastScroll: بيساعدوا في تأثير ميل القطع وقت سحب الصف
let swingTimer = 0;
let lastScroll;
//cart: مصفوفة السلة
let cart = [];
let quantity = 1; // الكمية المختارة للقطعة المفتوحة
// renderProducts: بترسم كروت المنتجات جوه الـ rack من المصفوفة
function renderProducts() {
  rack.innerHTML = products
    .map(
      (p, i) => `
    <div class="item" data-id="${p.id}" style="--i:${i}">
    <img src="${p.img}" alt="${p.name}"
     loading="${i < 2 ? "eager" : "lazy"}"
     fetchpriority="${i === 0 ? "high" : "auto"}"
     decoding="async">
    <span class="name">${p.name}</span>
    <span class="price">${formatPrice(p.price)}</span>
    </div>
    `,
    )
    .join("");
}
// isSizeAvailable: بترجّع true لو المقاس موجود في قايمة مقاسات المنتج، و false لو ناقص
function isSizeAvailable(product, size) {
  return product.sizes.includes(size);
}

// renderSizes: بترسم أزرار كل المقاسات للمنتج المفتوح،
// والمقاس الناقص بيتعلّم بكلاس sold-out ويتعطّل (disabled)
function renderSizes(product) {
  sizesBox.innerHTML = allSizes
    .map((s) => {
      if (isSizeAvailable(product, s)) {
        return `<button data-size="${s}">${s}</button>`;
      }
      return `<button data-size="${s}" class="sold-out" disabled>${s}</button>`;
    })
    .join("");
}
// openPanel: بتفتح لوحة المنتج وتكتب فيها الاسم والسعر وتصفّر المقاس
function openPanel(product) {
  current = product;
  selectedSize = null;
  renderSizes(product);
  resetAddBtn();
  resetQty();
  nameEl.textContent = product.name;
  priceEl.textContent = `${formatPrice(product.price)}`;
  panel.classList.add("open");
}
// resetSizes: بتشيل التفعيل من كل أزرار المقاسات
function resetSizes() {
  sizesBox.querySelectorAll("button").forEach((b) => {
    b.classList.remove("active");
  });
}
// closepanel: بتقفل لوحة المنتج وترجّع القطع المخفية
function closepanel() {
  panel.classList.remove("open");
  clearFocus();
}
// selectSize: بتفعّل المقاس اللي العميل داس عليه وتشيله من الباقي
function selectSize(btn) {
  selectedSize = btn.dataset.size;
  sizesBox.querySelectorAll("button").forEach((d) => {
    d.classList.toggle("active", d === btn);
  });
}
// swingRack: بتميّل القطع حسب سرعة سحب الصف وترجّعها لما يقف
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
// addToCart: بتضيف القطعة والمقاس للسلة (لازم مقاس) وتحفظها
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
// showAdded: بتحوّل الزرار لـ "Added to cart" وتظهر لينك View cart

function showAdded() {
  addBtn.textContent = "Added to cart";
  viewCart.classList.add("show");
}
// resetAddBtn: بترجّع الزرار واللينك لشكلهم الأصلي
function resetAddBtn() {
  addBtn.textContent = "Add to cart";
  viewCart.classList.remove("show");
}
// updateCartCount: بتكتب عدد القطع في عدّاد النافبار
function updateCartCount() {
  cartCount.textContent = cart.length;
}
// / saveCart: بتحفظ السلة في localStorage كنص JSON
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}
// loadCart: بتقرا السلة من localStorage وقت فتح الصفحة
function loadCart() {
  const saved = localStorage.getItem("cart");
  cart = saved ? JSON.parse(saved) : [];
}
// openCart: بتقفل لوحة المنتج وترسم السلة وتفتح لوحتها
function openCart() {
  closepanel();
  renderCart();
  cartPanel.classList.add("open");
}
// closeCart: بتقفل لوحة السلة
function closeCart() {
  cartPanel.classList.remove("open");
}
// renderCart: بترسم سطور السلة (الاسم والمقاس والسعر وزرار الحذف) والإجمالي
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
    `<div class="cart-total"></span>Total</span><span>${formatPrice(getTotal())}</span></div>`;
}
// formatPrice: بتكتب السعر بالشكل اللي بيظهر للعميل (EGP والرقم)
function formatPrice(n) {
  return `EGP ${n}`;
}
// getTotal: بتجمع أسعار كل القطع في السلة
function getTotal() {
  return cart.reduce((sum, item) => sum + item.price, 0);
}
// removFromCart: بتحذف قطعة بترتيبها وتحدّث الحفظ والعدّاد والعرض
function removFromCart(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartCount();
  renderCart();
}
// focusItem: بتخفي القطع التانية وبتحرّك المختارة لنص الصف
function focusItem(item) {
  rack.classList.add("focus");
  rack.querySelectorAll(".item").forEach((el) => {
    el.classList.toggle("selected", el === item);
  });
  item.scrollIntoView({
    behavior: "smooth",
    inline: "center",
    block: "nearest",
  });
}
// clearFocus: بترجّع كل القطع لشكلها الطبيعي
function clearFocus() {
  rack.classList.remove("focus");
  rack.querySelectorAll(".item").forEach((el) => {
    el.classList.remove("selected");
  });
}
// openOrder: بتتأكد من المقاس وتكتب ملخص الطلب وتفتح
function openOrder() {
  if (!selectedSize) {
    alert("Choose a size first");
    return;
  }
  orderSummary.textContent = `${current.name} (${selectedSize}) × ${quantity} - ${formatPrice(getOrderTotal())}`;
  closepanel();
  orderPanel.classList.add("open");
}
// closeOrder: بتقفل لوحة الطلب
function closeOrder() {
  orderPanel.classList.remove("open");
}
// renderGovernorates: بتملا قايمة المحافظات في الفورم
function renderGovernorates() {
  govSelect.innerHTML =
    `<option value="">اختر المحافظة</option>` +
    governorates.map((g) => `<option value="${g}">${g}</option>`).join("");
}
// sendOrder: بتقرا بيانات الفورم وتفتح واتساب برسالة طلب جاهزة
function sendOrder(e) {
  e.preventDefault();

  const name = document.querySelector("#o-name").value;
  const phone = document.querySelector("#o-phone").value;
  const gov = govSelect.value;
  const city = document.querySelector("#o-city").value;
  const address = document.querySelector("#o-address").value;
  const phone2 = document.querySelector("#o-phone2").value;
  const notes = document.querySelector("#o-notes").value;

  const message = `طلب جديد
المنتج: ${current.name}
المقاس: ${selectedSize}
الكمية: ${quantity}
سعر القطعة: ${formatPrice(current.price)}
الإجمالي: ${formatPrice(getOrderTotal())}

الاسم: ${name}
الهاتف: ${phone}
المحافظة: ${gov}
المدينة: ${city}
العنوان: ${address}
هاتف بديل: ${phone2 || "-"}
ملاحظات: ${notes || "-"}`;

  const url = `https://wa.me/${ORDER_PHONE}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

const themeBtn = document.querySelector("#theme-toggle");
// applyTheme: بتفعّل الوضع الفاتح أو الغامق وتغيّر أيقونة الزرار
function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
}
// loadTheme: بتختار الوضع المحفوظ، أو وضع جهاز العميل لو مفيش
function loadTheme() {
  const saved = localStorage.getItem("theme");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (systemDark ? "dark" : "light"));
}

// showQty: بتكتب الكمية الحالية جوه الشريط
function showQty() {
  qtyValue.textContent = quantity;
}

// changeQty: بتزوّد أو تنقّص الكمية (delta = 1 أو -1)،
// ومبتنزلش عن 1 ولا بتزيد عن 10
function changeQty(delta) {
  quantity = Math.min(10, Math.max(1, quantity + delta));
  showQty();
}

// resetQty: بترجّع الكمية لـ 1 كل ما تفتح قطعة جديدة
function resetQty() {
  quantity = 1;
  showQty();
}

// getOrderTotal: بتحسب إجمالي الشراء المباشر (سعر القطعة × الكمية المختارة)
function getOrderTotal() {
  return current.price * quantity;
}

rack.addEventListener("click", (a) => {
  const item = a.target.closest(".item");
  if (!item) return;
  const product = products.find((p) => p.id === Number(item.dataset.id));
  focusItem(item);
  openPanel(product);
});

sizesBox.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  // لو الزرار متعطل (مقاس ناقص) منعمل حاجة
  if (btn && !btn.disabled) selectSize(btn);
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

buyBtn.addEventListener("click", openOrder);
orderClose.addEventListener("click", closeOrder);
orderForm.addEventListener("submit", sendOrder);
themeBtn.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem("theme", next);
  applyTheme(next);
});

qtyMinus.addEventListener("click", () => changeQty(-1));
qtyPlus.addEventListener("click", () => changeQty(1));

loadTheme();
loadCart();
updateCartCount();
renderProducts();

renderGovernorates();
