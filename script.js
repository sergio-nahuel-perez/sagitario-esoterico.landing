// ================================
// CONFIGURACIÓN BÁSICA
// ================================

// Clave para guardar el carrito en localStorage
const CART_KEY = "sagitario_esoterico_cart";

// 👉 CAMBIÁ ESTO POR TU MAIL
// Ejemplo: const EMAIL_TO = "tucorreo@gmail.com";
const EMAIL_TO = "gaia.nuevatierracristal@gmail.com";

// 👉 CAMBIÁ ESTO POR TU NÚMERO DE WHATSAPP EN FORMATO INTERNACIONAL SIN +
/*
   Ejemplos:
   - Argentina (CABA): 54911XXXXXXXX
   - Argentina (interior): 549+CODAREA+NUMERO
*/
const WHATSAPP_NUMBER = "+5491123949998";

// 👉 Opcional: si tenés un link de pago de Mercado Pago, ponelo acá
// Si lo dejás vacío, solo va a avisar que te vas a contactar por mail/WhatsApp.
const MERCADO_PAGO_LINK = ""; // ej: "https://mpago.la/xxxxx"

let cart = [];

// ================================
// INICIO
// ================================

document.addEventListener("DOMContentLoaded", () => {
  initializeCartUI();
  loadCartFromStorage();
  renderCart();
  setupAddToCartButtons();
  setupCartHandlers();
  setupCheckoutButton();
});

// ================================
// UI DEL CARRITO EN EL HEADER
// ================================

function initializeCartUI() {
  const headerCart = document.querySelector("header .cart");
  if (!headerCart) return;

  headerCart.innerHTML = `
    <h2>Tus productos</h2>
    <div class="cart-items"></div>
    <span class="divider"></span>
    <div class="cart-total">
      <p>Total:</p>
      <span>$0</span>
    </div>
    <button class="btn-add">Finalizar compra</button>
  `;
}

// ================================
// LOCAL STORAGE
// ================================

function loadCartFromStorage() {
  try {
    const stored = localStorage.getItem(CART_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        cart = parsed;
      }
    }
  } catch (e) {
    cart = [];
  }
}

function saveCartToStorage() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// ================================
// PRODUCTOS -> CARRITO
// ================================

function setupAddToCartButtons() {
  // Todas las cards de productos y hierbas
  const productCards = document.querySelectorAll(
    ".info-producto, .info-hierbas"
  );

  productCards.forEach((card, index) => {
    // Busca el botón dentro de .info-price
    const button = card.querySelector(
      ".info-price .button, .info-price button"
    );
    if (!button) return;

    button.addEventListener("click", (e) => {
      e.preventDefault();

      const productData = getProductDataFromCard(card, index);
      addToCart(productData);
    });
  });
}

function getProductDataFromCard(card, index) {
  const nameEl = card.querySelector("h3");
  const priceEl = card.querySelector(".info-price p");
  const imgEl = card.querySelector("img");

  const name = nameEl ? nameEl.textContent.trim() : `Producto ${index + 1}`;

  let priceText = priceEl ? priceEl.textContent : "0";
  // Saco $, puntos y cualquier cosa que no sea número
  priceText = priceText.replace(/\./g, "").replace(/[^0-9]/g, "");
  const price = parseInt(priceText, 10) || 0;

  const img = imgEl ? imgEl.getAttribute("src") : "";

  // ID a partir del nombre (slug)
  const id = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // saca acentos
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "");

  return { id, name, price, img };
}

function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCartToStorage();
  renderCart();
}

// ================================
// MANEJO DE CANTIDADES Y ELIMINAR
// ================================

function decreaseQuantity(productId) {
  const index = cart.findIndex((item) => item.id === productId);
  if (index === -1) return;

  if (cart[index].quantity > 1) {
    cart[index].quantity -= 1;
  } else {
    cart.splice(index, 1);
  }

  saveCartToStorage();
  renderCart();
}

function increaseQuantity(productId) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  item.quantity += 1;
  saveCartToStorage();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCartToStorage();
  renderCart();
}

// ================================
// RENDER DEL CARRITO
// ================================

function renderCart() {
  const cartContainer = document.querySelector("header .cart");
  if (!cartContainer) return;

  const cartItemsContainer = cartContainer.querySelector(".cart-items");
  const cartTotalSpan = cartContainer.querySelector(".cart-total span");

  if (!cartItemsContainer || !cartTotalSpan) return;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p>Tu carrito está vacío</p>`;
    cartTotalSpan.textContent = "$0";
    return;
  }

  cartItemsContainer.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;

    const itemDiv = document.createElement("div");
    itemDiv.classList.add("cart-item");

    itemDiv.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div class="item-info">
        <h3 class="item-title">${item.name}</h3>
        <p class="item-bid">Precio</p>
        <span class="item-price">$${item.price}</span>
      </div>
      <div class="item-handler">
        <span class="quantity-handler down" data-id="${item.id}">-</span>
        <span class="item-quantity">${item.quantity}</span>
        <span class="quantity-handler up" data-id="${item.id}">+</span>
        <span class="quantity-handler delete" data-id="${item.id}">x</span>
      </div>
    `;

    cartItemsContainer.appendChild(itemDiv);
  });

  cartTotalSpan.textContent = `$${total}`;
}

// ================================
// EVENTOS DENTRO DEL CARRITO (- / + / x)
// ================================

function setupCartHandlers() {
  const cartContainer = document.querySelector("header .cart");
  if (!cartContainer) return;

  const cartItemsContainer = cartContainer.querySelector(".cart-items");
  if (!cartItemsContainer) return;

  cartItemsContainer.addEventListener("click", (e) => {
    const target = e.target;

    if (target.classList.contains("up")) {
      const id = target.getAttribute("data-id");
      if (id) increaseQuantity(id);
    }

    if (target.classList.contains("down")) {
      const id = target.getAttribute("data-id");
      if (id) decreaseQuantity(id);
    }

    if (target.classList.contains("delete")) {
      const id = target.getAttribute("data-id");
      if (id) removeFromCart(id);
    }
  });
}

// ================================
// CHECKOUT: DATOS, MEDIO DE PAGO, MAIL, WHATSAPP
// ================================

function setupCheckoutButton() {
  const cartContainer = document.querySelector("header .cart");
  if (!cartContainer) return;

  const checkoutButton = cartContainer.querySelector(".btn-add");
  if (!checkoutButton) return;

  checkoutButton.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Tu carrito está vacío.");
      return;
    }

    // Datos del cliente
    const customerName = prompt("Tu nombre completo:");
    if (!customerName) return;

    const customerEmail = prompt("Tu email:");
    if (!customerEmail) return;

    const customerPhone = prompt("Tu teléfono / WhatsApp:");
    if (!customerPhone) return;

    const shippingAddress = prompt(
      "Dirección completa de envío (calle, número, piso, localidad, provincia):"
    );
    if (!shippingAddress) return;

    // Código postal
    let postalCode = prompt(
      "Código postal (CPA). Si no lo sabés, dejalo vacío y luego podés buscarlo."
    );

    if (!postalCode) {
      const wantLookup = confirm(
        "¿Querés abrir el buscador oficial de Código Postal Argentino para buscar tu CPA?"
      );
      if (wantLookup) {
        // Buscador oficial de CPA de Correo Argentino
        window.open(
          "https://www.correoargentino.com.ar/formularios/cpa",
          "_blank"
        );
      }
      postalCode = "No informado";
    }

    // Medio de pago
    const paymentOption = prompt(
      "¿Cómo querés pagar?\n" +
        "1) Tarjeta de débito/crédito\n" +
        "2) Mercado Pago\n" +
        "3) Efectivo (Rapipago / PagoFácil)\n\n" +
        "Escribí 1, 2 o 3."
    );

    let paymentMethod;
    switch (paymentOption) {
      case "1":
        paymentMethod = "Tarjeta de débito/crédito";
        break;
      case "2":
        paymentMethod = "Mercado Pago";
        break;
      case "3":
        paymentMethod = "Efectivo (Rapipago / PagoFácil)";
        break;
      default:
        alert("Opción de pago no válida.");
        return;
    }

    // Armamos el texto del pedido
    const orderText = buildOrderText({
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      postalCode,
      paymentMethod,
    });

    // Enviar mail y WhatsApp
    sendOrderByEmail(orderText);
    sendOrderByWhatsApp(orderText);

    // Opcional: redirigir a Mercado Pago si tenés link
    if (paymentMethod === "Mercado Pago" && MERCADO_PAGO_LINK) {
      const goToMp = confirm(
        "Te vamos a redirigir a Mercado Pago para realizar el pago. ¿Continuar?"
      );
      if (goToMp) {
        window.open(MERCADO_PAGO_LINK, "_blank");
      }
    } else {
      alert(
        "Tu pedido fue generado. Te vamos a contactar por mail o WhatsApp para coordinar el pago por:\n" +
          paymentMethod
      );
    }
  });
}

function buildOrderText({
  customerName,
  customerEmail,
  customerPhone,
  shippingAddress,
  postalCode,
  paymentMethod,
}) {
  let text = "Nuevo pedido desde Sagitario Esotérico\n\n";

  text += "Datos del cliente:\n";
  text += `Nombre: ${customerName}\n`;
  text += `Email: ${customerEmail}\n`;
  text += `Teléfono / WhatsApp: ${customerPhone}\n`;
  text += `Dirección: ${shippingAddress}\n`;
  text += `Código postal: ${postalCode}\n`;
  text += `Medio de pago: ${paymentMethod}\n\n`;

  text += "Productos:\n";

  let total = 0;
  cart.forEach((item) => {
    const subtotal = item.price * item.quantity;
    total += subtotal;
    text += `- ${item.name} x ${item.quantity} = $${subtotal}\n`;
  });

  text += `\nTotal: $${total}\n`;

  return text;
}

// ================================
// ENVÍO POR EMAIL Y WHATSAPP
// ================================

function sendOrderByEmail(orderText) {
  if (!EMAIL_TO) return;

  const subject = "Nuevo pedido desde Sagitario Esotérico";
  const mailtoLink = `mailto:${EMAIL_TO}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(orderText)}`;

  // Abre el cliente de correo del usuario con todo cargado
  window.location.href = mailtoLink;
}

function sendOrderByWhatsApp(orderText) {
  if (!WHATSAPP_NUMBER) return;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    orderText
  )}`;
  // Abre WhatsApp Web o la app de WhatsApp
  window.open(url, "_blank");
}

/*hay que arreglar lo del mail, que el cliente cuando finalice la compra y realice el pago, el pedido se envie a un mail que yo detalle en el js y al numero de whatsapp que detalle en el mismo. que los dtaos de envio se habra una pagina donde dejar sus datos con los mosmios estilos que tiene el html y el css y que cuando finalice la compra el comprador, elcarrito vuelva a estar en cero. y que tambien cuando el cliente finalice la compra le llegue un mail desde el cual se recibe la compra a el mail del cliente confirmando la compra pagada y detallada de lo que compra (esto va en chat gpt cuando funcione) */
