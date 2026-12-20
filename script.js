const products = document.querySelectorAll(".product");
const CART_KEY = "pariCartItems";
const USER_NAME_KEY = "pariUserName";
const USER_EMAIL_KEY = "pariUserEmail";
const USER_PASS_KEY = "pariUserPass";
const USER_LOGIN_KEY = "pariUserLoggedIn";
const ADDRESS_KEY = "pariSavedAddress";

const searchInput = document.getElementById("searchInput");
const searchButton = document.querySelector(".mic-btn");

if (isCatalogPage()) {
    document.body.classList.add("catalog-page");
    enhanceCatalogProducts();
    }

bindSimpleProductButtons();
renderCartPage();
renderWishlistPage();
renderAddressPage();
renderAccountPage();
initHomeSearch();
initAnimatedAccountPage();

function isCatalogPage() {
    return Boolean(
        document.querySelector(".products") &&
        document.querySelector(".back-home") &&
        !document.querySelector("#all-products")
    );
}

function enhanceCatalogProducts() {
    const catalogProducts = document.querySelectorAll(".catalog-page .product");

    catalogProducts.forEach((product) => {
        if (product.dataset.enhanced === "true") {
            return;
        }

        const title = product.querySelector("h3");
        const price = product.querySelector("p");

        if (!title || !price) {
            return;
        }

        product.dataset.enhanced = "true";
        price.classList.add("product-price");

        const actions = document.createElement("div");
        actions.className = "product-actions";

        const addToCartBtn = document.createElement("button");
        addToCartBtn.className = "product-btn product-btn-cart";
        addToCartBtn.type = "button";
        addToCartBtn.textContent = "Add to Cart";

        const buyNowBtn = document.createElement("button");
        buyNowBtn.className = "product-btn product-btn-buy";
        buyNowBtn.type = "button";
        buyNowBtn.textContent = "Buy Now";

        actions.appendChild(addToCartBtn);
        actions.appendChild(buyNowBtn);
        product.appendChild(actions);
    });
}



function initHomeSearch() {
    if (!searchInput) {
        return;
    }

    const productCards = Array.from(document.querySelectorAll(".home-product-card, .combo-card"));

    if (!productCards.length) {
        return;
    }

    const searchBarSection = document.querySelector(".top-search-bar");
    let feedback = document.getElementById("search-feedback");

    if (!feedback && searchBarSection) {
        feedback = document.createElement("p");
        feedback.id = "search-feedback";
        feedback.className = "search-feedback";
        searchBarSection.appendChild(feedback);
    }

    const runSearch = () => {
        const query = searchInput.value.trim().toLowerCase();
        let matchCount = 0;

        productCards.forEach((card) => {
            const searchableText = [
                card.querySelector("h3")?.textContent || "",
                card.querySelector("p")?.textContent || "",
                card.textContent || ""
            ].join(" ").toLowerCase();

            const isMatch = !query || searchableText.includes(query);
            card.style.display = isMatch ? "" : "none";

            if (isMatch) {
                matchCount += 1;
            }
        });

        document.querySelectorAll(".showcase-section").forEach((section) => {
            const visibleCards = Array.from(section.querySelectorAll(".home-product-card, .combo-card")).some((card) => {
                return card.style.display !== "none";
            });

            section.style.display = visibleCards ? "" : "none";
        });

        if (!feedback) {
            return;
        }

        if (!query) {
            feedback.textContent = "Search products by name like makeup, iphone, shoes, or skincare.";
            return;
        }

        if (matchCount > 0) {
            feedback.textContent = 'Showing ' + matchCount + ' result' + (matchCount === 1 ? '' : 's') + ' for "' + searchInput.value.trim() + '".';
        } else {
            feedback.textContent = 'No products found for "' + searchInput.value.trim() + '".';
        }
    };

    searchInput.addEventListener("input", runSearch);
    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            runSearch();
        }
    });

    if (searchButton) {
        searchButton.addEventListener("click", runSearch);
    }

    runSearch();
}



function bindSimpleProductButtons() {
    products.forEach((product) => {
        const buttons = product.querySelectorAll("button");

        buttons.forEach((button) => {
            if (button.dataset.bound === "true") {
                return;
            }

            const buttonText = button.textContent.trim().toLowerCase();

            if (buttonText === "add to cart") {
                button.addEventListener("click", () => {
                    addProductToCart(product);
                });
                button.dataset.bound = "true";
            }

            if (buttonText === "buy now") {
                button.addEventListener("click", () => {
                    addProductToCart(product);
                    window.location.href = "cart.html";
                });
                button.dataset.bound = "true";
            }
        });
    });
}

function getProductDetails(product) {
    const title = product.querySelector("h3")?.textContent?.trim();
    const priceText = product.querySelector("p")?.textContent?.trim();
    const image = product.querySelector("img")?.getAttribute("src") || "";

    if (!title || !priceText) {
        return null;
    }

    return { title, priceText, image };
}

function addProductToCart(product) {
    const details = getProductDetails(product);

    if (!details) {
        return;
    }

    addItemToCart(details);
}

function addItemToCart(details) {
    const items = getCartItems();
    const existingItem = items.find((item) => item.title === details.title);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        items.push({
            title: details.title,
            priceText: details.priceText,
            image: details.image,
            quantity: 1
        });
    }

    saveCartItems(items);
    alert(details.title + " added to cart");
}

function getCartItems() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function saveCartItems(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
}













function parsePrice(priceText) {
    return Number(priceText.replace(/[^0-9]/g, "") || 0);
}

function renderCartPage() {
    const cartItemsContainer = document.getElementById("cart-items");
    const summaryItems = document.getElementById("summary-items");
    const summarySubtotal = document.getElementById("summary-subtotal");
    const summaryTotal = document.getElementById("summary-total");
    const confirmOrderBtn = document.getElementById("confirm-order-btn");
    const orderConfirmedBtn = document.getElementById("order-confirmed-btn");
    const clearCartBtn = document.getElementById("clear-cart-btn");
    const cartStatus = document.getElementById("cart-status");

    if (!cartItemsContainer) {
        return;
    }

    const deliveryCharge = 99;
    const items = getCartItems();
    let subtotal = 0;
    let itemCount = 0;

    cartItemsContainer.innerHTML = "";

    if (!items.length) {
        cartItemsContainer.innerHTML = '<div class="cart-empty-state">Your cart is empty. Add products from the website and they will appear here.</div>';
    }

    items.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "cart-item-card";

        const image = document.createElement("img");
        image.className = "cart-item-image";
        image.src = item.image || "images/makeup.jpg";
        image.alt = item.title;

        const info = document.createElement("div");
        info.className = "cart-item-info";
        info.innerHTML =
            "<h3>" + item.title + "</h3>" +
            '<div class="cart-item-meta">Quantity: ' + item.quantity + "<br>Unit Price: " + item.priceText + "</div>";

        const actions = document.createElement("div");
        actions.className = "cart-item-actions";

        const totalPrice = parsePrice(item.priceText) * item.quantity;
        subtotal += totalPrice;
        itemCount += item.quantity;

        const price = document.createElement("div");
        price.className = "cart-item-price";
        price.textContent = "Rs " + totalPrice.toLocaleString("en-IN");

        const removeBtn = document.createElement("button");
        removeBtn.className = "cart-remove-btn";
        removeBtn.type = "button";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
            const updatedItems = getCartItems();
            updatedItems.splice(index, 1);
            saveCartItems(updatedItems);
            renderCartPage();
        });

        actions.appendChild(price);
        actions.appendChild(removeBtn);

        card.appendChild(image);
        card.appendChild(info);
        card.appendChild(actions);
        cartItemsContainer.appendChild(card);
    });

    const total = subtotal + (items.length ? deliveryCharge : 0);

    if (summaryItems) {
        summaryItems.textContent = String(itemCount);
    }

    if (summarySubtotal) {
        summarySubtotal.textContent = "Rs " + subtotal.toLocaleString("en-IN");
    }

    const deliveryElement = document.getElementById("summary-delivery");
    if (deliveryElement) {
        deliveryElement.textContent = items.length ? "Rs 99" : "Rs 0";
    }

    if (summaryTotal) {
        summaryTotal.textContent = "Rs " + total.toLocaleString("en-IN");
    }

    if (clearCartBtn) {
        clearCartBtn.onclick = () => {
            saveCartItems([]);
            if (cartStatus) {
                cartStatus.textContent = "Cart cleared.";
            }
            renderCartPage();
        };
    }

    if (confirmOrderBtn) {
        confirmOrderBtn.onclick = () => {
            if (!getCartItems().length) {
                if (cartStatus) {
                    cartStatus.textContent = "Add products first before confirming order.";
                }
                return;
            }

            if (cartStatus) {
                cartStatus.textContent = "Order placed successfully.";
            }
        };
    }

    if (orderConfirmedBtn) {
        orderConfirmedBtn.onclick = () => {
            if (!getCartItems().length) {
                if (cartStatus) {
                    cartStatus.textContent = "No active order in cart.";
                }
                return;
            }

            saveCartItems([]);
            renderCartPage();
            if (cartStatus) {
                cartStatus.textContent = "Order confirmed successfully.";
            }
        };
    }
}



function renderAddressPage() {
    const addressForm = document.getElementById("address-form");
    const addressStatus = document.getElementById("address-status");
    const savedAddressText = document.getElementById("saved-address-text");
    const itemsElement = document.getElementById("address-summary-items");
    const subtotalElement = document.getElementById("address-summary-subtotal");
    const deliveryElement = document.getElementById("address-summary-delivery");
    const totalElement = document.getElementById("address-summary-total");

    if (!addressForm) {
        return;
    }

    const updateSavedAddressView = () => {
        const savedAddress = getSavedAddress();

        if (!savedAddress || !savedAddress.fullName) {
            if (savedAddressText) {
                savedAddressText.textContent = "No address saved yet.";
            }
            return;
        }

        if (savedAddressText) {
            savedAddressText.innerHTML =
                savedAddress.fullName + "<br>" +
                savedAddress.phoneNumber + "<br>" +
                savedAddress.streetAddress + "<br>" +
                savedAddress.cityName + ", " + savedAddress.stateName + " - " + savedAddress.pinCode +
                (savedAddress.landmark ? "<br>Landmark: " + savedAddress.landmark : "");
        }

        const fieldMap = {
            fullName: "fullName",
            phoneNumber: "phoneNumber",
            streetAddress: "streetAddress",
            cityName: "cityName",
            stateName: "stateName",
            pinCode: "pinCode",
            landmark: "landmark"
        };

        Object.keys(fieldMap).forEach((key) => {
            const field = document.getElementById(fieldMap[key]);
            if (field) {
                field.value = savedAddress[key] || "";
            }
        });
    };

    const cartItems = getCartItems();
    const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cartItems.reduce((total, item) => total + parsePrice(item.priceText) * item.quantity, 0);
    const deliveryCharge = cartItems.length ? 99 : 0;
    const total = subtotal + deliveryCharge;

    if (itemsElement) {
        itemsElement.textContent = String(itemCount);
    }

    if (subtotalElement) {
        subtotalElement.textContent = "Rs " + subtotal.toLocaleString("en-IN");
    }

    if (deliveryElement) {
        deliveryElement.textContent = "Rs " + deliveryCharge.toLocaleString("en-IN");
    }

    if (totalElement) {
        totalElement.textContent = "Rs " + total.toLocaleString("en-IN");
    }

    addressForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const addressData = {
            fullName: document.getElementById("fullName")?.value.trim() || "",
            phoneNumber: document.getElementById("phoneNumber")?.value.trim() || "",
            streetAddress: document.getElementById("streetAddress")?.value.trim() || "",
            cityName: document.getElementById("cityName")?.value.trim() || "",
            stateName: document.getElementById("stateName")?.value.trim() || "",
            pinCode: document.getElementById("pinCode")?.value.trim() || "",
            landmark: document.getElementById("landmark")?.value.trim() || ""
        };

        if (!addressData.fullName || !addressData.phoneNumber || !addressData.streetAddress || !addressData.cityName || !addressData.stateName || !addressData.pinCode) {
            if (addressStatus) {
                addressStatus.textContent = "Please fill all important address fields.";
            }
            return;
        }

        saveAddress(addressData);
        updateSavedAddressView();

        if (addressStatus) {
            addressStatus.textContent = "Address saved successfully.";
        }
    });

    document.querySelectorAll(".delivery-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            document.querySelectorAll(".delivery-chip").forEach((item) => {
                item.classList.remove("active");
            });
            chip.classList.add("active");
        });
    });

    updateSavedAddressView();
}

function getSavedAddress() {
    try {
        return JSON.parse(localStorage.getItem(ADDRESS_KEY)) || null;
    } catch (error) {
        return null;
    }
}

function saveAddress(addressData) {
    localStorage.setItem(ADDRESS_KEY, JSON.stringify(addressData));
}

function renderAccountPage() {
    const accountShell = document.getElementById("simple-account-shell");
    const loginBtn = document.getElementById("login-submit-btn");
    const registerBtn = document.getElementById("register-submit-btn");
    const logoutBtn = document.getElementById("logout-btn");
    const profileCard = document.getElementById("profile-card");
    const formsWrap = document.getElementById("account-forms-wrap");
    const userName = document.getElementById("userName");
    const accountStatus = document.getElementById("account-status");

    if (!accountShell) {
        return;
    }

    const updateView = () => {
        const isLoggedIn = localStorage.getItem(USER_LOGIN_KEY) === "true";
        const savedName = localStorage.getItem(USER_NAME_KEY) || "User";

        if (profileCard) {
            profileCard.style.display = isLoggedIn ? "block" : "none";
        }

        if (formsWrap) {
            formsWrap.style.display = isLoggedIn ? "none" : "grid";
        }

        if (userName) {
            userName.textContent = "Hello, " + savedName;
        }
    };

    if (registerBtn) {
        registerBtn.onclick = () => {
            const name = document.getElementById("regName")?.value.trim();
            const email = document.getElementById("regEmail")?.value.trim();
            const pass = document.getElementById("regPass")?.value.trim();

            if (!name || !email || !pass) {
                if (accountStatus) {
                    accountStatus.textContent = "Please fill all registration fields.";
                }
                return;
            }

            localStorage.setItem(USER_NAME_KEY, name);
            localStorage.setItem(USER_EMAIL_KEY, email);
            localStorage.setItem(USER_PASS_KEY, pass);
            localStorage.setItem(USER_LOGIN_KEY, "true");

            if (accountStatus) {
                accountStatus.textContent = "Registered and logged in successfully.";
            }

            updateView();
        };
    }

    if (loginBtn) {
        loginBtn.onclick = () => {
            const email = document.getElementById("loginEmail")?.value.trim();
            const pass = document.getElementById("loginPass")?.value.trim();
            const savedEmail = localStorage.getItem(USER_EMAIL_KEY);
            const savedPass = localStorage.getItem(USER_PASS_KEY);

            if (email === savedEmail && pass === savedPass && savedEmail && savedPass) {
                localStorage.setItem(USER_LOGIN_KEY, "true");
                if (accountStatus) {
                    accountStatus.textContent = "Login successful.";
                }
                updateView();
            } else {
                if (accountStatus) {
                    accountStatus.textContent = "Invalid email or password.";
                }
            }
        };
    }

    if (logoutBtn) {
        logoutBtn.onclick = () => {
            localStorage.setItem(USER_LOGIN_KEY, "false");
            if (accountStatus) {
                accountStatus.textContent = "Logged out successfully.";
            }
            updateView();
        };
    }

    updateView();
}

function initAnimatedAccountPage() {
    const authCard = document.getElementById("authCard");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const authTabs = document.querySelectorAll(".auth-tab");
    const switchButtons = document.querySelectorAll("[data-switch-auth]");
    const logoutBtn = document.getElementById("logout-btn");
    const profile = document.getElementById("profile");
    const userName = document.getElementById("userName");
    const userEmail = document.getElementById("userEmail");
    const accountStatus = document.getElementById("account-status");

    if (!authCard || !loginForm || !registerForm) {
        return;
    }

    const setStatus = (message, type = "") => {
        if (!accountStatus) {
            return;
        }

        accountStatus.textContent = message;
        accountStatus.classList.remove("is-error", "is-success");

        if (type) {
            accountStatus.classList.add(type === "error" ? "is-error" : "is-success");
        }
    };

    const showForm = (view) => {
        const showLogin = view !== "register";

        loginForm.hidden = !showLogin;
        registerForm.hidden = showLogin;

        authTabs.forEach((tab) => {
            const isActive = tab.dataset.authView === view;
            tab.classList.toggle("is-active", isActive);
            tab.setAttribute("aria-selected", isActive ? "true" : "false");
        });

        setStatus("");
    };

    const updateView = () => {
        const isLoggedIn = localStorage.getItem(USER_LOGIN_KEY) === "true";
        const savedName = localStorage.getItem(USER_NAME_KEY) || "User";
        const savedEmail = localStorage.getItem(USER_EMAIL_KEY) || "";

        authCard.style.display = isLoggedIn ? "none" : "block";

        if (profile) {
            profile.style.display = isLoggedIn ? "block" : "none";
        }

        if (userName) {
            userName.textContent = "Hello, " + savedName;
        }
        if (userEmail) {
            userEmail.textContent = savedEmail;
        }
    };

    authTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            showForm(tab.dataset.authView || "login");
        });
    });

    switchButtons.forEach((button) => {
        button.addEventListener("click", () => {
            showForm(button.dataset.switchAuth || "login");
        });
    });

    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = document.getElementById("loginEmail")?.value.trim();
        const pass = document.getElementById("loginPass")?.value.trim();
        const savedEmail = localStorage.getItem(USER_EMAIL_KEY);
        const savedPass = localStorage.getItem(USER_PASS_KEY);

        if (!email || !pass) {
            setStatus("Please enter email and password.", "error");
            return;
        }

        if (email === savedEmail && pass === savedPass && savedEmail && savedPass) {
            localStorage.setItem(USER_LOGIN_KEY, "true");
            updateView();
        } else {
            setStatus("Invalid email or password.", "error");
        }
    });

    registerForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = document.getElementById("regName")?.value.trim();
        const email = document.getElementById("regEmail")?.value.trim();
        const pass = document.getElementById("regPass")?.value.trim();

        if (!name || !email || !pass) {
            setStatus("Please fill all registration fields.", "error");
            return;
        }

        localStorage.setItem(USER_NAME_KEY, name);
        localStorage.setItem(USER_EMAIL_KEY, email);
        localStorage.setItem(USER_PASS_KEY, pass);
        localStorage.setItem(USER_LOGIN_KEY, "true");
        updateView();
    });

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.setItem(USER_LOGIN_KEY, "false");
            showForm("login");
            updateView();
            setStatus("Logged out successfully.", "success");
        });
    }

    showForm("login");
    updateView();
}

// ===== AI CHATBOT (Claude AI) =====
function toggleAIChat() {
    const bot = document.getElementById("ai-chatbot");
    const btn = document.getElementById("chat-toggle-btn");
    const isOpen = bot.style.display === "flex";
    bot.style.display = isOpen ? "none" : "flex";
    btn.style.display = isOpen ? "block" : "none";
}

document.addEventListener("DOMContentLoaded", function () {
    const input = document.getElementById("ai-chat-input");
    if (input) {
        input.addEventListener("keydown", function (e) {
            if (e.key === "Enter") sendAIMessage();
        });
    }
});

async function sendAIMessage() {
    const input = document.getElementById("ai-chat-input");
    const body = document.getElementById("ai-chat-body");
    if (!input || !body) return;

    const userText = input.value.trim();
    if (!userText) return;

    // Show user message
    const userMsg = document.createElement("div");
    userMsg.className = "cmsg-user";
    userMsg.textContent = userText;
    body.appendChild(userMsg);
    input.value = "";
    body.scrollTop = body.scrollHeight;

    // Typing indicator
    const typingMsg = document.createElement("div");
    typingMsg.className = "cmsg-ai";
    typingMsg.id = "ai-typing";
    typingMsg.textContent = "⏳ Thinking...";
    body.appendChild(typingMsg);
    body.scrollTop = body.scrollHeight;

    try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "claude-sonnet-4-20250514",
                max_tokens: 1000,
                system: "You are a helpful shopping assistant for 'XYZ Store', an Indian e-commerce website. The store sells: Mobile phones, Makeup, Skincare, Men's fashion, Women's fashion, Kids items, Electronics, Home Decor, Shoes, and Stationery. All prices are in Indian Rupees (Rs). Give short, friendly, helpful replies in 1-2 sentences. Recommend specific categories when relevant.",
                messages: [{ role: "user", content: userText }]
            })
        });
        const data = await response.json();
        const aiReply = data.content[0].text;
        document.getElementById("ai-typing")?.remove();
        const aiMsg = document.createElement("div");
        aiMsg.className = "cmsg-ai";
        aiMsg.textContent = aiReply;
        body.appendChild(aiMsg);
    } catch (err) {
        document.getElementById("ai-typing")?.remove();
        // Simple fallback if API unavailable
        const t = userText.toLowerCase();
        let reply = "😊 Try browsing our categories — Mobile, Makeup, Skincare, Shoes, and more!";
        if (t.includes("shoe") || t.includes("sneaker")) reply = "👟 Check our Shoes section for great options!";
        else if (t.includes("mobile") || t.includes("phone")) reply = "📱 Visit our Mobile section for the latest phones!";
        else if (t.includes("makeup") || t.includes("lipstick")) reply = "💄 Our Makeup section has lipstick, foundation, and more!";
        else if (t.includes("skincare") || t.includes("face")) reply = "🧴 Check our Skincare section for face wash, moisturizer, and serums!";
        else if (t.includes("kids") || t.includes("child")) reply = "🧒 Our Kids section has clothes, toys, and books!";
        else if (t.includes("cheap") || t.includes("budget")) reply = "💰 Try Stationery or Skincare for budget-friendly picks!";
        const aiMsg = document.createElement("div");
        aiMsg.className = "cmsg-ai";
        aiMsg.textContent = reply;
        body.appendChild(aiMsg);
    }
    body.scrollTop = body.scrollHeight;
}


// ── Catalog page search ─────────────────────────────────────
function initCatalogSearch() {
    const input = document.getElementById("catalogSearchInput");
    const btn   = document.getElementById("catalogSearchBtn");
    const feedback = document.getElementById("catalog-search-feedback");

    if (!input) return;

    const cards = Array.from(document.querySelectorAll(".products .product"));
    if (!cards.length) return;

    const runSearch = () => {
        const query = input.value.trim().toLowerCase();
        let matchCount = 0;

        cards.forEach((card) => {
            const text = card.textContent.toLowerCase();
            const isMatch = !query || text.includes(query);
            card.style.display = isMatch ? "" : "none";
            if (isMatch) matchCount++;
        });

        if (!feedback) return;
        if (!query) {
            feedback.textContent = "";
            return;
        }
        if (matchCount > 0) {
            feedback.textContent = `Showing ${matchCount} result${matchCount === 1 ? "" : "s"} for "${input.value.trim()}"`;
        } else {
            feedback.textContent = `No products found for "${input.value.trim()}"`;
        }
    };

    input.addEventListener("input", runSearch);
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); runSearch(); }
    });
    if (btn) btn.addEventListener("click", runSearch);
}

initCatalogSearch();
