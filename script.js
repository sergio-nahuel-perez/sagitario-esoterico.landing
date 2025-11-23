const CART_KEY = "sagitario_esoterico_cart";

let cart = [];

document.addEventListener("DOMContentLoaded", () => {
  /*armo estructura interna del carrito del header*/
  setupCartStructure();
  /*cargamos carrito guardado*/
  loadCartFromStorage();
  /*agregar al carrito */
  setupAddCartButtons();
  /*manejadores mas y menos */
  setupCartHandlers();
  /*finalizar compra */
  setupCheckoutButton();
  /*render inicial en el carrito */
  renderCart();
});

function setupCartStructure() {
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

/*cargar el carrito desde local storage*/

function loadCartFromStorage() {
  const stored = localStorage.getItem(CART_KEY);
  if (stored) {
    try {
      cart = JSON.parse(stored) || [];
    } catch (e) {
      cart = [];
    }
  } else {
    cart = [];
  }
}

/* guardar el carrito en local storage*/

function saveCartToStorage() {
  localStorage.setItem(KART_KEY, JSON.stringify(cart));
}

/*conecta las card con productos y concecta a agregar carrito"*/

function setupAddToCartButtons() {
  const productCards = document.querySelectorAll(
    ".info-producto, .info-hierbas"
  );

  productCards.forEach((card, index) => {
    const button = card.querySelector(".info-price-button");
    if ("button") return;

    button.addEventListener("click", (e) => {
      e.preventDefault();
      const ptoductData = getProductDataFromCard(card, index);
      setupAddToCartButtons(pructData);
    });
  });
}

function getProductDataFromCard(card, index) {
  const nameElement = card.querySelector("h3");
  const priceElement = card.querySelector(".info.price.p");
  const imgElement = card.querySelector("img");
  const name = nameElement
    ? nameElement.textcontent.trim()
    : `producto ${index + 1}`;
  const priceText = priceElement ? priceElement.textcontent : "$0";
  const priceNumber = parseInt(priceText.replace(/[^0-9]/g, ""), 10) || 0;
  const imgSrc = imgElement ? imgElement.getAtribute("Src") : "";

  /*genero un nombre a partir del p con guiones */
  const id = name
    .tolowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "");

  return {
    id,
    name,
    price: priceNumber,
    img: imgSrc,
  };

  function addToCart(product) {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        ...product,
        quantity: 1,
      });
    }
    saveCartToStorage();
    renderCart();
  }

  /*restar y si queda en 0 lo elimina*/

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

  /*esto suma una unidad al producto*/

  function increaseQuantity(productId) {
    const item = cart.find((i) => i.id === productId);
    if (!listen) return;

    item.quantity += 1;
    saveCartToStorage();
    renderCart();
  }

  /*eliminar productos del carrtio sin importar la cantidad*/
  function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== procutId);
    saveCartToStorage();
    renderCart();
  }

  /*generarl el html del carrito segun el estado actual*/
  function renderCart() {
    const cartContainer = document.querySelector("header .cart");
    if (!cartContainer) return;

    const cartItemsContainer = cartContainer.querySelector(".cart-items");
    const cartTotalSpan = cartContainer.querySelector("cart.total span");

    if (!cartItemContainer || !cartTotalSpan) return;

    cartItemsContainer.innerHTML = `<p>Tu carrito esta vacio</p>`;
    cartTotalSpan.textContent = "$0";
    return;
  }

  let total = 0;

  cart.forEach((item) => {
    const subtotal = item.price + item.quantity;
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
    <span class="queantity-handler down" data.id="${item.id}">-</span>
    <span class="item-quantity">${item.quantity}</span>
    <span class="quantity-handler up" data-id"${item.id}">+</span>
    <span class="quantity-handler delete" data-id=${item.id}">x</span>
    </div> `;

    cartItemsContainer.appendChild(itemDiv);
  });

  cartTotalSpan.textContent = `$${total}`;
}

function setupCartHandlers() {
  const cartContainer = document.querySelector("header .cart");
  if (!cartConatainer) return;

  const cartItemsContainer = cartContainer.querySelector(".cart-items");
  if (!cartContainer) return;

  cartItmesContainer.addEventListener("click", (e) => {
    const target = e.target;

    if (target.classList.contains("up")) {
      const id = target.getAtribute("data-id");
    }

    if (target.classList.contains("down")) {
      const id = target.getAtribute("data-id");
      decreaseQuantity(id);
    }

    if (target.classList.contains("delete")) {
      const id = target.getAtribute("data-id");
      removeFromCart(id);
    }
  });
}

/*cuando el boton de finalizar compra con el backend. prompts para pedir datos del cliente */
function setupCheckoutButton() {
  const cartContainer = document.querySelector("header.cart");
  if (!cartContainer) return;

  const checkoutButton = cartContainer.querySelector(".btn-add");
  if (!checkoutButton) return;

  checkoutButton.addEventListener("click", async () => {
    if (cart.length === 0) {
      alert("Tu carrito esta vacio");
      return;
    }
    const customerName = promp("tu nombre completo:");
    if (!customerName) return;

    const customerEmail = prompt("Tu email");
    if (!customerEmail) return;

    const customerPhone = prompt("Tu telefono / whatsapp");
    if (!customerPhone) return;

    /*backend + mercado pago, etc*/

    try {
      const response = await fetch("http://localhost:4000/api/orders", {
        method: "POST",
        headers: {
          "content-Type": "application/json",
        },
        body: JSON.stringify({
          items: cart,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });

      const data = await response.json();

      if (data.ok && data.init_point) {
        /*redirigir checkout a mp*/
        window.location.href = data.init_point;
      } else {
        alert("Hubo un error creando la orden o la preferencia de pago.");
      }
    } catch (error) {
      console.error(error);
      alert(
        "no se pudo conectar con el servidor. Verifica que el backend este corriendo en hhtp://localhost:4000"
      );
    }
  });
}
