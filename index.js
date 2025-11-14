let mainCartOffcanvas = null;
let initialProductCount = 0;
let appliedDiscount = 0; 

function updateNavbarCartBadge() {
    const cart = getCart();
    const badge = document.getElementById('cart-item-count-badge');
    
    if (!badge) return; 

    let totalItems = 0;
    cart.forEach(item => {
        totalItems += item.qty;
    });

    if (totalItems > 0) {
        badge.textContent = totalItems;
        badge.classList.remove('d-none');
    } else {
        badge.textContent = '0';
        badge.classList.add('d-none');
    }
}


function getCart() {
    const cart = localStorage.getItem('styleloft_cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('styleloft_cart', JSON.stringify(cart));
}

function addToCart(event) {
    const button = event.currentTarget;
    const card = button.closest('.product-card');
    
    if (!card) return;
    
    const itemData = card.dataset;
    const newItem = {
        id: itemData.productId,
        name: itemData.productName,
        price: parseFloat(itemData.productPrice),
        qty: 1, 
        image: itemData.productImage
    };
    
    let cart = getCart();
    const existingItemIndex = cart.findIndex(item => item.id === newItem.id);
    
    if (existingItemIndex > -1) {
        cart[existingItemIndex].qty += 1;
    } else {
        cart.push(newItem);
    }
    
    saveCart(cart);
    updateNavbarCartBadge(); 
    renderOffcanvasCart();   
    
    if (mainCartOffcanvas) {
        setTimeout(() => {
            mainCartOffcanvas.show();
        }, 10); 
    }
}

function renderOffcanvasCart() {
    const cart = getCart();
    const itemsContainer = document.getElementById('offcanvas-cart-items');
    
    if (!itemsContainer) return; 

    const summaryContainer = document.getElementById('offcanvas-cart-summary');
    const emptyMessage = document.getElementById('empty-cart-message');
    const subtotalElement = document.getElementById('cart-subtotal');
    let subtotal = 0;

    itemsContainer.innerHTML = ''; 
    
    if (cart.length === 0) {
        if (emptyMessage) emptyMessage.classList.remove('d-none');
        if (summaryContainer) summaryContainer.classList.add('d-none');
    } else {
        if (emptyMessage) emptyMessage.classList.add('d-none');
        if (summaryContainer) summaryContainer.classList.remove('d-none');
        
        cart.forEach(item => {
            subtotal += item.price * item.qty;
            const itemHTML = `
                <div class="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom">
                    <div class="d-flex align-items-center" style="flex: 1; min-width: 0;"> 
                        <img src="${item.image}" alt="${item.name}" class="me-3 rounded" style="width: 60px; height: 60px; object-fit: cover;">
                        <div class="flex-grow-1" style="min-width: 0;">
                            <p class="m-0 fw-semibold small text-truncate">${item.name}</p>
                            <p class="m-0 text-muted small">฿${item.price.toLocaleString()} x ${item.qty}</p>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-outline-danger remove-from-cart-btn" data-item-id="${item.id}" style="border: none; margin-left: 10px;">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
            `;
            itemsContainer.innerHTML += itemHTML;
        });
        
        if (subtotalElement) subtotalElement.textContent = `฿${subtotal.toLocaleString()}`;

        itemsContainer.querySelectorAll('.remove-from-cart-btn')
            .forEach(button => button.addEventListener('click', removeFromCart));
    }
}

function removeFromCart(event) {
    const button = event.currentTarget;
    const itemId = button.dataset.itemId;
    
    if (!itemId) return;

    let cart = getCart();
    cart = cart.filter(item => item.id !== itemId);
    
    saveCart(cart);
    updateNavbarCartBadge();
    renderOffcanvasCart();
    renderCheckoutSummary(); 
}


function getWishlist() {
    const list = localStorage.getItem('styleloft_wishlist');
    return list ? JSON.parse(list) : [];
}

function saveWishlist(list) {
    localStorage.setItem('styleloft_wishlist', JSON.stringify(list));
}

function toggleWishlist(event) {
    event.preventDefault(); 
    const button = event.currentTarget;
    const icon = button.querySelector('i');
    const card = button.closest('.product-card');
    if (!card) return;

    const productId = card.dataset.productId;
    let wishlist = getWishlist();

    if (wishlist.includes(productId)) {
        // เอาออก
        wishlist = wishlist.filter(id => id !== productId);
        icon.classList.remove('bi-heart-fill');
        icon.classList.add('bi-heart');
    } else {
        // เพิ่ม
        wishlist.push(productId);
        icon.classList.remove('bi-heart');
        icon.classList.add('bi-heart-fill');
    }
    
    saveWishlist(wishlist);
}

function updateWishlistIcons() {
    const wishlist = getWishlist();
    document.querySelectorAll('.product-card').forEach(card => {
        const productId = card.dataset.productId;
        const icon = card.querySelector('.wishlist-icon i');
        if (icon && wishlist.includes(productId)) {
            icon.classList.remove('bi-heart');
            icon.classList.add('bi-heart-fill');
        }
    });
}


function applyCoupon() {
    const couponInput = document.getElementById('coupon');
    if (!couponInput) return;
    
    const code = couponInput.value.trim().toUpperCase();
    
    if (code === "SALE10") {
        appliedDiscount = 100;
        alert('ใช้คูปองลด 100 บาทสำเร็จ!');
    } else if (code === "PIM") {
         appliedDiscount = 50; 
         alert('ใช้คูปองลด 50 บาทสำเร็จ!');
    }
    else {
        appliedDiscount = 0;
        alert('รหัสคูปองไม่ถูกต้อง');
    }
    
    renderCheckoutSummary();
}

function renderCheckoutSummary() {
    const cart = getCart();
    const itemsContainer = document.querySelector('.cart-items-dynamic-container'); 
    const countEl = document.getElementById('summary-item-count');
    const subtotalEl = document.getElementById('summary-subtotal');
    const shippingEl = document.getElementById('summary-shipping');
    const discountEl = document.getElementById('summary-discount');
    const totalEl = document.getElementById('summary-total');

    if (!itemsContainer) return; 

    itemsContainer.innerHTML = ''; 
    let subtotal = 0;
    let totalItems = 0;

    if (cart.length === 0) {
        itemsContainer.innerHTML = '<p class="text-muted">ไม่มีสินค้าในตะกร้า</p>';
    } else {
        cart.forEach(item => {
            const itemSubtotal = item.price * item.qty;
            subtotal += itemSubtotal;
            totalItems += item.qty;

            const itemHTML = `
                <div class="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom">
                    <div class="d-flex align-items-center" style="min-width: 0;">
                        <img src="${item.image}" alt="${item.name}" class="me-3 rounded" style="width: 60px; height: 60px; object-fit: cover;">
                        <div style="min-width: 0;">
                            <p class="m-0 fw-semibold small text-truncate">${item.name}</p>
                            <p class="m-0 text-muted small">฿${item.price.toLocaleString()} x ${item.qty}</p>
                        </div>
                    </div>
                    <p class="m-0 small fw-semibold" style="margin-left: 10px;">฿${itemSubtotal.toLocaleString()}</p> 
                </div>
            `;
            itemsContainer.innerHTML += itemHTML;
        });
    }

    const shippingCost = (subtotal > 0) ? 47 : 0;
    const discountCost = (subtotal > appliedDiscount) ? appliedDiscount : 0; 
    const totalCost = (subtotal + shippingCost - discountCost > 0) ? (subtotal + shippingCost - discountCost) : 0;

    countEl.textContent = totalItems;
    subtotalEl.textContent = `฿${subtotal.toLocaleString()}`;
    shippingEl.textContent = `฿${shippingCost.toLocaleString()}`;
    discountEl.textContent = `-฿${discountCost.toLocaleString()}`;
    totalEl.textContent = `฿${totalCost.toLocaleString()}`;
    
    if (subtotal === 0) {
        appliedDiscount = 0;
    }
}

function liveSearch() {
    const searchTerm = document.getElementById('liveSearchInput').value.toLowerCase();
    const productContainers = document.querySelectorAll('.product-listing-grid .col-md-3');
    const countElement = document.getElementById('product-list-count');

    if (productContainers.length === 0) return;

    let visibleCount = 0; 

    productContainers.forEach(container => {
        const cardTitleElement = container.querySelector('.card-title');
        
        if (cardTitleElement) {
            const productName = cardTitleElement.textContent.toLowerCase();
            
            if (productName.includes(searchTerm)) {
                container.style.display = 'block';
                visibleCount++; 
            } else {
                container.style.display = 'none';
            }
        } else {
            container.style.display = 'none';
        }
    });

    if (countElement) {
        if (searchTerm === "") {
            countElement.textContent = initialProductCount;
        } else {
            countElement.textContent = visibleCount;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    
    const offcanvasElement = document.getElementById('offcanvasCart');
    if (offcanvasElement) {
        mainCartOffcanvas = new bootstrap.Offcanvas(offcanvasElement);
    }

    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', addToCart);
    });

    const searchInput = document.getElementById('liveSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', liveSearch);
    }

    const countElement = document.getElementById('product-list-count');
    if (countElement) {
        initialProductCount = parseInt(countElement.textContent, 10);
    }
    
    const couponButton = document.getElementById('coupon-apply-btn');
    if (couponButton) {
        couponButton.addEventListener('click', applyCoupon);
    }

    document.querySelectorAll('.wishlist-icon').forEach(button => {
        button.addEventListener('click', toggleWishlist);
    });
    
    // 7. วาดหน้าจอครั้งแรก
    renderOffcanvasCart();
    renderCheckoutSummary();
    updateNavbarCartBadge();
    updateWishlistIcons(); 
});

window.addEventListener('pageshow', function(event) {
    if (event.persisted) {
        appliedDiscount = 0; 
        renderOffcanvasCart();
        renderCheckoutSummary();
        updateNavbarCartBadge();
        updateWishlistIcons();
    }
});
    const shippingRadios = document.querySelectorAll('input[name="shippingMethod"]');
    shippingRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            document.querySelectorAll('label.shipping-option').forEach(label => {
                label.classList.remove('active');
            });
            
            const selectedLabel = document.querySelector(`label[for="${radio.id}"]`);
            if (selectedLabel) {
                selectedLabel.classList.add('active');
            }
        });
    });