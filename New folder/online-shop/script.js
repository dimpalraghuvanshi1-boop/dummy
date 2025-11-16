const products = [
    { id: 1, name: 'Dell Inspiron 15 Laptop', price: 899.99, image: 'https://via.placeholder.com/250x150?text=Dell+Laptop', category: 'Electronics', rating: 4.2, reviews: 150 },
    { id: 2, name: 'iPhone 13 Pro', price: 1099.99, image: 'https://via.placeholder.com/250x150?text=iPhone+13', category: 'Electronics', rating: 4.5, reviews: 320 },
    { id: 3, name: 'Sony WH-1000XM4 Headphones', price: 299.99, image: 'https://via.placeholder.com/250x150?text=Sony+Headphones', category: 'Electronics', rating: 4.7, reviews: 200 },
    { id: 4, name: 'Samsung Galaxy Tab S7', price: 599.99, image: 'https://via.placeholder.com/250x150?text=Samsung+Tablet', category: 'Electronics', rating: 4.3, reviews: 89 },
    { id: 5, name: 'Nike Air Max 270', price: 129.99, image: 'https://via.placeholder.com/250x150?text=Nike+Shoes', category: 'Fashion', rating: 4.1, reviews: 75 },
    { id: 6, name: 'Levi\'s 511 Slim Fit Jeans', price: 59.99, image: 'https://via.placeholder.com/250x150?text=Levis+Jeans', category: 'Fashion', rating: 4.0, reviews: 120 },
    { id: 7, name: 'KitchenAid Stand Mixer', price: 349.99, image: 'https://via.placeholder.com/250x150?text=KitchenAid+Mixer', category: 'Home & Kitchen', rating: 4.6, reviews: 95 },
    { id: 8, name: 'Dyson V8 Absolute Vacuum', price: 499.99, image: 'https://via.placeholder.com/250x150?text=Dyson+Vacuum', category: 'Home & Kitchen', rating: 4.4, reviews: 180 },
    { id: 9, name: 'The Great Gatsby Book', price: 12.99, image: 'https://via.placeholder.com/250x150?text=Gatsby+Book', category: 'Books', rating: 4.8, reviews: 250 },
    { id: 10, name: 'LEGO Creator 3-in-1', price: 79.99, image: 'https://via.placeholder.com/250x150?text=LEGO+Set', category: 'Toys & Games', rating: 4.5, reviews: 60 },
];

// Cart array with quantity support
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM elements
const productList = document.getElementById('product-list');
const cartSection = document.getElementById('cart-section');
const cartItems = document.getElementById('cart-items');
const totalPrice = document.getElementById('total-price');
const cartCount = document.getElementById('cart-count');
const viewCartBtn = document.getElementById('view-cart');
const checkoutBtn = document.getElementById('checkout');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const sortSelect = document.getElementById('sort-select');

// Initialize products with filters
function initProducts(filteredProducts = products) {
    productList.innerHTML = '';
    filteredProducts.forEach(product => {
        const productDiv = document.createElement('div');
        productDiv.className = 'product';
        productDiv.innerHTML = `
            <img src="${product.image}" alt="${product.name}" onclick="showProductDetail(${product.id})">
            <h3 onclick="showProductDetail(${product.id})">${product.name}</h3>
            <div class="rating">★ ${product.rating} (${product.reviews} reviews)</div>
            <p class="category">${product.category}</p>
            <p class="price">$${product.price.toFixed(2)}</p>
            <button onclick="addToCart(${product.id})">Add to Cart</button>
            <button onclick="addToWishlist(${product.id})">♥ Wishlist</button>
        `;
        productList.appendChild(productDiv);
    });
}

// Search and filter products
function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase();
    const categoryValue = categoryFilter.value;
    
    let filtered = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm) &&
        (categoryValue === '' || product.category === categoryValue)
    );
    
    // Sort products
    const sortValue = sortSelect.value;
    if (sortValue === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
    }
    
    initProducts(filtered);
}

// Add to cart with quantity
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCart();
    }
}

// Update cart display with quantity controls
function updateCart() {
    cartItems.innerHTML = '';
    let total = 0;
    let itemCount = 0;

    cart.forEach((item, index) => {
        const li = document.createElement('li');
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemCount += item.quantity;

        li.innerHTML = `
            <div class="cart-item-info">
                <span>${item.name}</span>
                <span>$${item.price.toFixed(2)}</span>
                <div class="quantity-controls">
                    <button onclick="changeQuantity(${index}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeQuantity(${index}, 1)">+</button>
                </div>
                <span>$${itemTotal.toFixed(2)}</span>
                <button onclick="removeFromCart(${index})">Remove</button>
            </div>
        `;
        cartItems.appendChild(li);
    });

    totalPrice.textContent = total.toFixed(2);
    cartCount.textContent = itemCount;
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Change quantity
function changeQuantity(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    updateCart();
}

// Remove from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCart();
}

// View cart toggle
viewCartBtn.addEventListener('click', () => {
    cartSection.style.display = cartSection.style.display === 'none' ? 'block' : 'none';
});

// Order history
let orderHistory = JSON.parse(localStorage.getItem('orderHistory')) || [];

// Checkout with order placement
checkoutBtn.addEventListener('click', () => {
    if (!currentUser) {
        alert('Please login to place an order!');
        document.getElementById('auth-modal').style.display = 'block';
        return;
    }

    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const order = {
        id: Date.now(),
        user: currentUser.email,
        items: [...cart],
        total: parseFloat(totalPrice.textContent),
        date: new Date().toLocaleString(),
        status: 'Processing'
    };

    orderHistory.push(order);
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));

    alert(`Thank you for your purchase! Order #${order.id} placed successfully. Total: $${totalPrice.textContent}`);
    cart = [];
    updateCart();
});

// View order history
function viewOrderHistory() {
    if (!currentUser) {
        alert('Please login to view order history!');
        document.getElementById('auth-modal').style.display = 'block';
        return;
    }

    const userOrders = orderHistory.filter(order => order.user === currentUser.email);

    if (userOrders.length === 0) {
        alert('No order history found!');
        return;
    }

    let historyText = 'Your Order History:\n\n';
    userOrders.forEach(order => {
        historyText += `Order #${order.id} - ${order.date} - $${order.total} - ${order.status}\n`;
        order.items.forEach(item => {
            historyText += `  ${item.quantity}x ${item.name}\n`;
        });
        historyText += '\n';
    });

    alert(historyText);
}

// Wishlist functionality
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

function addToWishlist(productId) {
    if (!currentUser) {
        alert('Please login to add items to wishlist!');
        document.getElementById('auth-modal').style.display = 'block';
        return;
    }

    const product = products.find(p => p.id === productId);
    if (product && !wishlist.find(p => p.id === productId)) {
        wishlist.push(product);
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        alert(`${product.name} added to wishlist!`);
    } else {
        alert('Already in wishlist!');
    }
}

// View wishlist
function viewWishlist() {
    if (!currentUser) {
        alert('Please login to view your wishlist!');
        document.getElementById('auth-modal').style.display = 'block';
        return;
    }

    if (wishlist.length === 0) {
        alert('Your wishlist is empty!');
        return;
    }

    let wishlistText = 'Your Wishlist:\n\n';
    wishlist.forEach((item, index) => {
        wishlistText += `${index + 1}. ${item.name} - $${item.price.toFixed(2)}\n`;
    });
    wishlistText += '\nWould you like to add all items to cart?';

    if (confirm(wishlistText)) {
        wishlist.forEach(item => addToCart(item.id));
        alert('All wishlist items added to cart!');
    }
}

// Filter by category from category cards
function filterByCategory(category) {
    categoryFilter.value = category;
    filterProducts();
}

// Event listeners for search and filters
searchInput.addEventListener('input', filterProducts);
categoryFilter.addEventListener('change', filterProducts);
sortSelect.addEventListener('change', filterProducts);

// User authentication
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// Login/Signup modal
document.getElementById('login-btn').addEventListener('click', () => {
    document.getElementById('auth-modal').style.display = 'block';
});

document.querySelector('.close-auth').addEventListener('click', () => {
    document.getElementById('auth-modal').style.display = 'none';
});

// Tab switching
document.getElementById('login-tab').addEventListener('click', () => {
    document.getElementById('login-tab').classList.add('active');
    document.getElementById('signup-tab').classList.remove('active');
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('signup-form').style.display = 'none';
});

document.getElementById('signup-tab').addEventListener('click', () => {
    document.getElementById('signup-tab').classList.add('active');
    document.getElementById('login-tab').classList.remove('active');
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('signup-form').style.display = 'block';
});

// Login functionality
document.getElementById('login-submit').addEventListener('click', () => {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        document.getElementById('auth-modal').style.display = 'none';
        document.getElementById('login-btn').textContent = `Hi, ${user.name}`;
        alert(`Welcome back, ${user.name}!`);
    } else {
        alert('Invalid email or password!');
    }
});

// Signup functionality
document.getElementById('signup-submit').addEventListener('click', () => {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.email === email)) {
        alert('Email already exists!');
        return;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    document.getElementById('auth-modal').style.display = 'none';
    document.getElementById('login-btn').textContent = `Hi, ${name}`;
    alert(`Welcome, ${name}! Your account has been created.`);
});

// Update login button on page load
if (currentUser) {
    document.getElementById('login-btn').textContent = `Hi, ${currentUser.name}`;
}

// Orders button
document.getElementById('orders-btn').addEventListener('click', viewOrderHistory);

// Wishlist button
document.getElementById('wishlist-btn').addEventListener('click', viewWishlist);

// Show product detail modal
function showProductDetail(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    document.getElementById('modal-image').src = product.image;
    document.getElementById('modal-image').alt = product.name;
    document.getElementById('modal-name').textContent = product.name;
    document.getElementById('modal-category').textContent = product.category;
    document.getElementById('modal-rating').innerHTML = `★ ${product.rating} (${product.reviews} reviews)`;
    document.getElementById('modal-price').textContent = `$${product.price.toFixed(2)}`;
    document.getElementById('modal-description').textContent = `This is a high-quality ${product.name} from ${product.category} category. Rated ${product.rating} stars by ${product.reviews} customers.`;

    // Setup modal buttons
    document.getElementById('modal-add-cart').onclick = () => {
        addToCart(productId);
        document.getElementById('product-modal').style.display = 'none';
    };

    document.getElementById('modal-add-wishlist').onclick = () => {
        addToWishlist(productId);
        document.getElementById('product-modal').style.display = 'none';
    };

    document.getElementById('product-modal').style.display = 'block';
}

// Close modal
document.querySelector('.close-modal').addEventListener('click', () => {
    document.getElementById('product-modal').style.display = 'none';
});

window.addEventListener('click', (event) => {
    const modal = document.getElementById('product-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
});

// Initialize
initProducts();

// Populate category filter
const categories = [...new Set(products.map(p => p.category))];
categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
});