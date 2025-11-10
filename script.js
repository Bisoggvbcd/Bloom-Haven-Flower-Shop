// Toggles (Login, Cart, Wishlist, Menu)
let loginForm = document.querySelector('.login-form-container');
let loginBtn = document.querySelector('#login-btn');
let closeLoginBtn = document.querySelector('#close-login-btn');
let cartItemsContainer = document.querySelector('.cart-items-container');
let cartBtn = document.querySelector('#cart-btn');
let closeCartBtn = document.querySelector('#close-cart');
let wishlistItemsContainer = document.querySelector('.wishlist-items-container');
let wishlistBtn = document.querySelector('#wishlist-btn');
let closeWishlistBtn = document.querySelector('#close-wishlist');
let menuBtn = document.querySelector('#menu-btn');
let navbar = document.querySelector('.navbar');

loginBtn.addEventListener('click', () => {
    loginForm.classList.add('active');
    cartItemsContainer.classList.remove('active');
    wishlistItemsContainer.classList.remove('active');
});

closeLoginBtn.addEventListener('click', () => {
    loginForm.classList.remove('active');
});

cartBtn.addEventListener('click', () => {
    cartItemsContainer.classList.add('active');
    loginForm.classList.remove('active');
    wishlistItemsContainer.classList.remove('active');
    updateCart(); // تحديث العربة عند الفتح
});

closeCartBtn.addEventListener('click', () => {
    cartItemsContainer.classList.remove('active');
});

wishlistBtn.addEventListener('click', () => {
    wishlistItemsContainer.classList.add('active');
    loginForm.classList.remove('active');
    cartItemsContainer.classList.remove('active');
    updateWishlist(); // تحديث القائمة عند الفتح
});

closeWishlistBtn.addEventListener('click', () => {
    wishlistItemsContainer.classList.remove('active');
});

menuBtn.addEventListener('click', () => {
    navbar.classList.toggle('active');
    menuBtn.classList.toggle('fa-times');
});

window.addEventListener('scroll', () => {
    navbar.classList.remove('active');
    menuBtn.classList.remove('fa-times');
    loginForm.classList.remove('active');
    cartItemsContainer.classList.remove('active');
    wishlistItemsContainer.classList.remove('active');
});

// Smooth Scrolling for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
        navbar.classList.remove('active');
        menuBtn.classList.remove('fa-times');
    });
});

// ===================================
// Cart & Wishlist Data Management
// ===================================

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

// --- Cart Functions ---

function updateCart() {
    let cartContainer = document.getElementById('cart-items');
    cartContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartContainer.innerHTML = '<p style="text-align: center; font-size: 1.6rem; color: #555; padding-top: 2rem;">Your cart is empty.</p>';
        document.getElementById('cart-total').textContent = '0.00';
        localStorage.setItem('cart', JSON.stringify(cart));
        return;
    }

    cart.forEach((item, index) => {
        let price = parseFloat(item.price);
        let quantity = parseInt(item.quantity);

        if (isNaN(price) || isNaN(quantity)) return;

        total += price * quantity;

        cartContainer.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="content">
                    <h3>${item.name}</h3>
                    <div class="price">$${price.toFixed(2)}</div>
                    <div class="quantity">
                        <button onclick="changeQuantity(${index}, -1)">-</button>
                        <span>${quantity}</span>
                        <button onclick="changeQuantity(${index}, 1)">+</button>
                    </div>
                </div>
                <span class="fas fa-times" onclick="removeFromCart(${index})"></span>
            </div>
        `;
    });
    
    document.getElementById('cart-total').textContent = total.toFixed(2);
    localStorage.setItem('cart', JSON.stringify(cart));
}

window.changeQuantity = function(index, amount) {
    if (cart[index]) {
        cart[index].quantity += amount;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        updateCart();
    }
}

window.removeFromCart = function(index) {
    cart.splice(index, 1);
    updateCart();
}

document.getElementById('clear-cart').addEventListener('click', () => {
    cart = [];
    updateCart();
    alert('Cart cleared!');
});


// --- Wishlist Functions ---

function updateWishlist() {
    let wishlistContainer = document.getElementById('wishlist-items');
    wishlistContainer.innerHTML = '';

    if (wishlist.length === 0) {
        wishlistContainer.innerHTML = '<p style="text-align: center; font-size: 1.6rem; color: #555; padding-top: 2rem;">Your wishlist is empty.</p>';
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        return;
    }

    wishlist.forEach((item, index) => {
        wishlistContainer.innerHTML += `
            <div class="wishlist-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="content">
                    <h3>${item.name}</h3>
                    <div class="price">$${parseFloat(item.price).toFixed(2)}</div>
                    <a href="#" class="btn add-to-cart-from-wishlist" data-index="${index}" style="margin-top: 1rem; padding: .5rem 1rem; font-size: 1.4rem;">Add to Cart</a>
                </div>
                <span class="fas fa-times" onclick="removeFromWishlist(${index})"></span>
            </div>
        `;
    });
    
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    
    // Attach event listeners for moving from wishlist to cart
    document.querySelectorAll('.add-to-cart-from-wishlist').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const index = parseInt(this.getAttribute('data-index'));
            addToCartFromWishlist(index);
        });
    });
}

window.removeFromWishlist = function(index) {
    wishlist.splice(index, 1);
    updateWishlist();
}

function addToCartFromWishlist(index) {
    const item = wishlist[index];
    
    let existingItem = cart.find(cartItem => cartItem.name === item.name);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            name: item.name,
            price: item.price,
            image: item.image,
            quantity: 1
        });
    }

    removeFromWishlist(index);
    updateCart();
    cartItemsContainer.classList.add('active'); 
    wishlistItemsContainer.classList.remove('active'); 
    alert(`${item.name} added to cart!`);
}

// --- Product Interaction ---

// Add to Cart from Products
document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', function(e) {
        e.preventDefault();
        
        const productBox = this.closest('.box');
        const name = productBox.getAttribute('data-name');
        const price = parseFloat(productBox.getAttribute('data-price'));
        const image = productBox.getAttribute('data-image'); 

        let existingItem = cart.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                image: image,
                quantity: 1
            });
        }
        
        updateCart();
        cartItemsContainer.classList.add('active');
        alert(`${name} added to cart!`);
    });
});

// Add to Wishlist from Products
document.querySelectorAll('.add-to-wishlist').forEach(button => {
    button.addEventListener('click', function(e) {
        e.preventDefault();
        
        const productBox = this.closest('.box');
        const name = productBox.getAttribute('data-name');
        const price = parseFloat(productBox.getAttribute('data-price'));
        const image = productBox.getAttribute('data-image'); 

        let existingItem = wishlist.find(item => item.name === name);

        if (!existingItem) {
            wishlist.push({
                name: name,
                price: price,
                image: image,
            });
            alert(`${name} added to your wishlist!`);
        } else {
            alert(`${name} is already in your wishlist!`);
        }
        
        updateWishlist();
        wishlistItemsContainer.classList.add('active'); 
    });
});

// View Details Demo
document.querySelectorAll('.view-details').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.preventDefault();
        let itemName = this.closest('.box').querySelector('h3').textContent;
        alert(`Viewing details for: ${itemName}`);
    });
});

// Initial load
document.addEventListener('DOMContentLoaded', () => {
    updateCart();
    updateWishlist();
    loadReviews();
});

// ===================================
// User Authentication (Dummy Logic)
// ===================================

document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (email === "test@user.com" && password === "123456") {
        alert('Login Successful!');
        document.getElementById('account-link').style.display = 'inline-block';
        loginForm.classList.remove('active');
        // Set user status (e.g., in session storage)
        sessionStorage.setItem('isLoggedIn', 'true');
    } else {
        alert('Invalid email or password.');
    }
});

// Check login status on load
if (sessionStorage.getItem('isLoggedIn') === 'true') {
    document.getElementById('account-link').style.display = 'inline-block';
}

// ===================================
// Reviews Functionality (Initial Reviews)
// ===================================

// ===================================
// Reviews Functionality (Initial & Dynamic) - FINAL CODE
// ===================================

// Initial reviews that will appear automatically when the site loads (in English)
const initialReviews = [
    { 
        name: "David Smith", 
        text: "The flower arrangements are breathtaking, and the quality is unmatched. My bouquet arrived on time and in perfect condition. Excellent customer service!", 
        rating: 5, 
        userImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80' 
    },
    { 
        name: "Sarah Johnson", 
        text: "The best flower shop around! I chose a bouquet for my sister, and the flowers were incredibly fresh and beautifully packaged. Highly recommend Bloom Haven.", 
        rating: 4.5, 
        userImage: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80' 
    },
    { 
        name: "Michael Chen", 
        text: "Fantastic experience from start to finish. The ordering process was smooth, and the flowers exceeded my expectations in terms of freshness and beauty.", 
        rating: 5, 
        userImage: 'https://images.unsplash.com/photo-1552058544-f2b7b25e4c9b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80' 
    }
];

// 1. Get dynamically added reviews from Local Storage
function getDynamicReviews() {
    try {
        const storedReviews = localStorage.getItem('dynamicReviews');
        return storedReviews ? JSON.parse(storedReviews) : [];
    } catch (e) {
        console.error("Could not parse dynamic reviews from localStorage", e);
        return [];
    }
}

// 2. Save new dynamic reviews to Local Storage
function saveDynamicReview(newReview) {
    const dynamicReviews = getDynamicReviews();
    dynamicReviews.unshift(newReview); // Add the new review to the start
    localStorage.setItem('dynamicReviews', JSON.stringify(dynamicReviews));
}

// 3. Function to generate star icons
function generateStars(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            html += '<i class="fas fa-star"></i>';
        } else if (i - 0.5 === rating) {
            html += '<i class="fas fa-star-half-alt"></i>';
        } else {
            html += '<i class="far fa-star"></i>';
        }
    }
    return html;
}

// 4. Function to load and display all reviews (Initial + Dynamic)
function loadReviews() {
    const reviewContainer = document.getElementById('review-container');
    if (!reviewContainer) return; 
    
    reviewContainer.innerHTML = '';
    
    // The reviews to display: Dynamic (newest) reviews first, then Initial reviews
    const allReviews = getDynamicReviews().concat(initialReviews);
    
    // Display all reviews
    allReviews.forEach(review => {
        const imageSrc = review.userImage || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png';
        
        reviewContainer.innerHTML += `
            <div class="box slide-in">
                <img src="${imageSrc}" alt="${review.name} Avatar">
                <h3>${review.name}</h3>
                <div class="stars">${generateStars(review.rating)}</div>
                <p>${review.text}</p>
            </div>
        `;
    });
}


// --- REVIEW FORM LOGIC ---

// Button to open the Add Review form
document.getElementById('add-review-btn')?.addEventListener('click', () => {
    document.getElementById('add-review-form').style.display = 'flex';
});

// Function to get the rating from the form stars
function getFormRating() {
    let rating = 0;
    // Count the active 'fas' stars in the form input
    document.querySelectorAll('#review-stars-input i.fas').forEach(s => {
        rating++;
    });
    return rating;
}

// Submit Review Button Logic
document.getElementById('submit-review')?.addEventListener('click', () => {
    let name = document.getElementById('review-name').value;
    let text = document.getElementById('review-text').value;
    let imageFile = document.getElementById('review-image-upload').files[0];
    let rating = getFormRating();
    
    const newReviewImage = imageFile ? URL.createObjectURL(imageFile) : 'https://cdn-icons-png.flaticon.com/512/3135/3135783.png'; 
    
    if (name && text && rating > 0) {
        const newReview = { name, text, rating, userImage: newReviewImage };
        
        saveDynamicReview(newReview); // Save and prepend new review
        
        loadReviews(); // Reload all reviews
        
        // Clear and hide the form
        document.getElementById('review-name').value = '';
        document.getElementById('review-text').value = '';
        document.getElementById('review-image-upload').value = '';
        document.getElementById('add-review-form').style.display = 'none';

        // Reset stars to 5 (default)
        document.querySelectorAll('#review-stars-input i').forEach((s) => {
             s.classList.add('fas');
             s.classList.remove('far');
        });
        alert('Thank you! Your review has been added successfully.');
    } else {
        alert('Please fill out the name, feedback, and select a rating.');
    }
});

// Interactive star rating in the form
document.querySelectorAll('#review-stars-input i').forEach((star, index) => {
    star.addEventListener('click', () => {
        document.querySelectorAll('#review-stars-input i').forEach((s, i) => {
            s.classList.toggle('fas', i <= index);
            s.classList.toggle('far', i > index);
        });
    });
});

// Ensure reviews are loaded when the page loads
window.addEventListener('load', loadReviews);

// (The rest of your script.js file content, like toggles and animations, remains below this block)
// (The rest of your script.js file content, like toggles and animations, remains below this block)

// ===================================
// Fade-in Animation on Scroll
// ===================================
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        } 
    });
}, { threshold: 0.1 }); // Trigger when 10% of element is visible

document.querySelectorAll('.fade-in, .slide-in').forEach(element => {
    observer.observe(element);
});

// Typewriter Effect for Home Title
const titleText = "Fresh Flowers Daily";
let i = 0;
const speed = 150; 
const typewriterElement = document.querySelector('.typewriter-text');

function typeWriter() {
    if (i < titleText.length) {
        typewriterElement.textContent += titleText.charAt(i);
        i++;
        setTimeout(typeWriter, speed);
    }
}
// Start typing after a short delay on load
setTimeout(typeWriter, 500);
