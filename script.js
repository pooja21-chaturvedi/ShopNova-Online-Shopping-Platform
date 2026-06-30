// =========================
// SHOPNOVA FULL SCRIPT (UPDATED)
// =========================

// CART DATA
let cart = JSON.parse(localStorage.getItem("shopnova_cart")) || [];
let orders = JSON.parse(localStorage.getItem("shopnova_orders")) || [];
let currentProduct = null;
window.buyNowMode = false;
let pendingOrderData = null;

// =========================
// PAGE NAVIGATION
// =========================
function showSection(sectionId) {
    let sections = document.querySelectorAll(".section");
    sections.forEach(sec => sec.classList.remove("active"));
    document.getElementById(sectionId).classList.add("active");

    if (sectionId === "orders") renderOrders();
}

// =========================
// FILTER PRODUCTS
// =========================
function filterProducts(category) {
    let products = document.querySelectorAll(".product-card");
    products.forEach(product => {
        if (category === "all") {
            product.style.display = "block";
        } else {
            product.style.display = product.classList.contains(category) ? "block" : "none";
        }
    });
}

// =========================
// OPEN PRODUCT MODAL
// =========================
function openProduct(title, price, image, description, size) {
    currentProduct = { title, price, image, description, size };

    document.getElementById("productModal").style.display = "flex";
    document.getElementById("modalTitle").innerText = title;
    document.getElementById("modalPrice").innerText = price;
    document.getElementById("modalImage").src = image;
    document.getElementById("modalDescription").innerText = description;

    let sizeSelect = document.getElementById("productSize");
    sizeSelect.innerHTML = "";

    if (size === "shoes") {
        sizeSelect.innerHTML = `<option>6</option><option>7</option><option>8</option><option>9</option><option>10</option>`;
    } else if (size === "cloth") {
        sizeSelect.innerHTML = `<option>S</option><option>M</option><option>L</option><option>XL</option>`;
    } else {
        sizeSelect.innerHTML = `<option>Free Size</option>`;
    }
}

// =========================
// CLOSE PRODUCT MODAL
// =========================
function closeProduct() {
    document.getElementById("productModal").style.display = "none";
}

// =========================
// ADD TO CART
// =========================
function addCurrentProductToCart() {
    if (!currentProduct) return;

    let existing = cart.find(item => item.title === currentProduct.title);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...currentProduct, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    closeProduct();
}

// Add to cart from orders page
function addOrderProductToCart(title, price, image, description, size) {
    openProduct(title, price, image, description, size);
}

// Buy now from orders page
function buyNowFromOrder(title, price, image, description, size) {
    currentProduct = { title, price, image, description, size };
    showSection("checkout");

    document.getElementById("checkoutProducts").innerHTML = `
        <p>${title} x 1 = &#8377;${price}</p>
    `;
    document.getElementById("checkoutTotal").innerText = price;
    window.buyNowMode = true;

    // reset payment selection to COD
    document.querySelectorAll('input[name="payment"]').forEach(r => {
        r.checked = r.value === "Cash On Delivery";
    });
}

// =========================
// BUY NOW (DIRECT CHECKOUT PAGE)
// =========================
function buyNow() {
    if (!currentProduct) return;

    showSection("checkout");

    document.getElementById("checkoutProducts").innerHTML = `
        <p>${currentProduct.title} x 1 = &#8377;${currentProduct.price}</p>
    `;
    document.getElementById("checkoutTotal").innerText = currentProduct.price;
    window.buyNowMode = true;

    document.querySelectorAll('input[name="payment"]').forEach(r => {
        r.checked = r.value === "Cash On Delivery";
    });

    closeProduct();
}

// =========================
// SAVE CART
// =========================
function saveCart() {
    localStorage.setItem("shopnova_cart", JSON.stringify(cart));
}

// =========================
// UPDATE CART UI
// =========================
function updateCartUI() {
    document.getElementById("cartCount").innerText =
        cart.reduce((sum, item) => sum + item.quantity, 0);
    renderCart();
    updateCartTotal();
}

// =========================
// RENDER CART
// =========================
function renderCart() {
    let container = document.getElementById("cartItems");

    if (cart.length === 0) {
        container.innerHTML = `<p class="empty-cart">No products added yet.</p>`;
        return;
    }

    container.innerHTML = "";
    cart.forEach((item, index) => {
        container.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}" width="60">
                <div>
                    <h4>${item.title}</h4>
                    <p>&#8377;${item.price}</p>
                    <p>Qty: ${item.quantity}</p>
                </div>
                <button onclick="removeItem(${index})">Remove</button>
            </div>
        `;
    });
}

// =========================
// REMOVE ITEM
// =========================
function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
}

// =========================
// CART TOTAL
// =========================
function updateCartTotal() {
    let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById("cartTotal").innerText = total;
}

// =========================
// OPEN CHECKOUT (CART FLOW)
// =========================
function openCheckout() {
    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    showSection("checkout");

    let checkoutProducts = document.getElementById("checkoutProducts");
    checkoutProducts.innerHTML = "";

    cart.forEach(item => {
        checkoutProducts.innerHTML += `
            <p>${item.title} x ${item.quantity} = &#8377;${item.price * item.quantity}</p>
        `;
    });

    let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    document.getElementById("checkoutTotal").innerText = total;

    window.buyNowMode = false;

    document.querySelectorAll('input[name="payment"]').forEach(r => {
        r.checked = r.value === "Cash On Delivery";
    });
}

// =========================
// HANDLE PAYMENT CHANGE
// =========================
function handlePaymentChange(value) {
    // nothing extra needed, selection tracked on placeOrder
}

// =========================
// FORMAT CARD NUMBER (card only)
// =========================
function formatCardNumber(input) {
    let v = input.value.replace(/\D/g, '').substring(0, 16);
    input.value = v.replace(/(.{4})/g, '$1 ').trim();
}

// =========================
// DELETE ORDER
// =========================
function deleteOrder(orderId) {
    if (!confirm("Remove this order from history?")) return;
    orders = orders.filter(o => o.id !== orderId);
    localStorage.setItem("shopnova_orders", JSON.stringify(orders));
    renderOrders();
}

// =========================
// PLACE ORDER
// =========================
function placeOrder() {
    let name = document.getElementById("customerName").value;
    let phone = document.getElementById("customerPhone").value;
    let address = document.getElementById("customerAddress").value;

    if (!name || !phone || !address) {
        alert("Please fill all details!");
        return;
    }

    let selectedPayment = document.querySelector('input[name="payment"]:checked');
    if (!selectedPayment) {
        alert("Please select a payment method!");
        return;
    }

    let paymentMethod = selectedPayment.value;
    let total = document.getElementById("checkoutTotal").innerText;

    // Collect ordered items for history
    let orderedItems = [];
    if (window.buyNowMode && currentProduct) {
        orderedItems = [{ ...currentProduct, quantity: 1 }];
    } else {
        orderedItems = [...cart];
    }

    pendingOrderData = { name, phone, address, paymentMethod, total, orderedItems };

    if (paymentMethod === "Cash On Delivery") {
        finalizeOrder();
    } else {
        // Show payment details page
        document.getElementById("paymentDetailsTitle").innerText = `Pay via ${paymentMethod}`;
        document.getElementById("paymentMethodBadge").innerText = paymentMethod;
        document.getElementById("pdTotal").innerText = total;
        document.getElementById("pdAccountName").value = "";
        document.getElementById("pdAccountNumber").value = "";
        document.getElementById("pdExtra").value = "";

        // Adjust placeholder based on method
        let numInput = document.getElementById("pdAccountNumber");
        let extraInput = document.getElementById("pdExtra");
        if (paymentMethod === "Card") {
            numInput.placeholder = "Card Number (16 digits)";
            numInput.maxLength = 19;
            numInput.oninput = function() { formatCardNumber(this); };
            extraInput.placeholder = "Card Expiry (MM/YY)";
            extraInput.style.display = "block";
        } else {
            numInput.placeholder = "UPI ID ";
            numInput.maxLength = 100;
            numInput.oninput = null; // allow all characters freely
            extraInput.placeholder = "Registered Bank Name";
            extraInput.style.display = "block";
        }

        showSection("paymentDetails");
    }
}

// =========================
// CONFIRM PAYMENT (FROM PAYMENT DETAILS PAGE)
// =========================
function confirmPayment() {
    let acName = document.getElementById("pdAccountName").value.trim();
    let acNumber = document.getElementById("pdAccountNumber").value.trim();
    let extra = document.getElementById("pdExtra").value.trim();

    if (!acName || !acNumber) {
        alert("Please fill all payment details!");
        return;
    }

    finalizeOrder();
}

// =========================
// FINALIZE ORDER (SAVE + SUCCESS)
// =========================
function finalizeOrder() {
    if (!pendingOrderData) return;

    // Save to order history
    let orderEntry = {
        id: Date.now(),
        date: new Date().toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }),
        items: pendingOrderData.orderedItems,
        total: pendingOrderData.total,
        payment: pendingOrderData.paymentMethod,
        name: pendingOrderData.name
    };

    orders.unshift(orderEntry);
    localStorage.setItem("shopnova_orders", JSON.stringify(orders));

    // Clear cart if cart checkout
    if (!window.buyNowMode) {
        cart = [];
        saveCart();
        updateCartUI();
    }

    window.buyNowMode = false;
    currentProduct = null;
    pendingOrderData = null;

    // Clear checkout form
    document.getElementById("customerName").value = "";
    document.getElementById("customerPhone").value = "";
    document.getElementById("customerAddress").value = "";

    showSection("success");
}

// =========================
// RENDER ORDERS PAGE
// =========================
function renderOrders() {
    let container = document.getElementById("ordersList");

    if (orders.length === 0) {
        container.innerHTML = `<p class="empty-cart">No orders placed yet.</p>`;
        return;
    }

    container.innerHTML = "";

    orders.forEach(order => {
        let itemsHTML = order.items.map(item => `
            <div class="order-item">
                <img src="${item.image}" alt="${item.title}">
                <div class="order-item-info">
                    <h4>${item.title}</h4>
                    <p>&#8377;${item.price} &times; ${item.quantity}</p>
                </div>
                <div class="order-item-actions">
                    <button class="cart-btn small-btn" onclick="addOrderProductToCart('${item.title}', ${item.price}, '${item.image}', '${item.description}', '${item.size}')">
                        + Cart
                    </button>
                    <button class="buy-btn small-btn" onclick="buyNowFromOrder('${item.title}', ${item.price}, '${item.image}', '${item.description}', '${item.size}')">
                        Buy Now
                    </button>
                </div>
            </div>
        `).join("");

        container.innerHTML += `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-id">Order #${order.id}</span>
                    <span class="order-date">${order.date}</span>
                    <span class="order-payment">${order.payment}</span>
                    <span class="order-total">&#8377;${order.total}</span>
                    <button class="delete-order-btn" onclick="deleteOrder(${order.id})" title="Delete Order">🗑 Delete</button>
                </div>
                <div class="order-items">
                    ${itemsHTML}
                </div>
            </div>
        `;
    });
}

// =========================
// CONTINUE SHOPPING
// =========================
function continueShopping() {
    currentProduct = null;
    window.buyNowMode = false;
    showSection("home");
}

// =========================
// FAQ TOGGLE
// =========================
function toggleFaq(id) {
    let el = document.getElementById(id);
    el.style.display = (el.style.display === "block") ? "none" : "block";
}

// =========================
// OUTSIDE CLICK CLOSE MODALS
// =========================
window.onclick = function(event) {
    let productModal = document.getElementById("productModal");
    if (event.target === productModal) {
        productModal.style.display = "none";
    }
};

// =========================
// INITIAL LOAD
// =========================
window.onload = function () {
    updateCartUI();
    filterProducts("all");
};
