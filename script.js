// ======== Selectors ========
const container = document.getElementById("product-container");
const cartCount = document.getElementById("cart-count");

// ======== Cart data ========
let cart = JSON.parse(localStorage.getItem("cartData")) || [];
updateCartCount();

// ======== Fetch all products ========
const API = "http://localhost:5000/api/products";

fetch(API)
  .then(res => res.json())
  .then(data => {
    container.innerHTML = "";

    if (!data || data.length === 0) {
      container.innerHTML = "<p>No products found 😢</p>";
      return;
    }

    // ======== Generate Product Cards ========
    data.forEach(p => {
      const imageUrl = p.image
        ? p.image
        : "https://via.placeholder.com/300x200?text=No+Image";

      const card = document.createElement("div");
      card.classList.add("card");

      card.innerHTML = `
        <img src="${imageUrl}" alt="${p.name}" class="product-img" onclick="goToProduct('${p._id}')" />
        <h3 onclick="goToProduct('${p._id}')">${p.name}</h3>
        <p class="price">₹${p.price}</p>
        <p>${p.description}</p>
        <div class="btn-group">
          <button class="add-btn">Add to Cart 🛒</button>
          <button class="buy-btn">Buy Now ⚡</button>
        </div>
      `;

      // ======== Add to Cart ========
      const addBtn = card.querySelector(".add-btn");
      addBtn.addEventListener("click", () => addToCart(p));

      // ======== Buy Now (Fixed Version) ========
      const buyBtn = card.querySelector(".buy-btn");
      buyBtn.addEventListener("click", () => {
        const buyItem = {
          _id: p._id,
          name: p.name,
          price: Number(p.price) || 0,
          quantity: 1,
          description: p.description || "",
          image: p.image || "https://via.placeholder.com/300x200?text=No+Image"
        };
        localStorage.setItem("buyNowItem", JSON.stringify(buyItem));
        window.location.href = "checkout.html";
      });

      container.appendChild(card);
    });
  })
  .catch(err => {
    console.error("Error fetching products:", err);
    container.innerHTML = "<p>⚠️ Failed to load products.</p>";
  });

// ======== Add to Cart function ========
function addToCart(product) {
  const existing = cart.find(item => item._id === product._id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      _id: product._id,
      name: product.name,
      price: Number(product.price) || 0,
      description: product.description || "",
      image: product.image || "https://via.placeholder.com/300x200?text=No+Image",
      quantity: 1,
    });
  }

  localStorage.setItem("cartData", JSON.stringify(cart));
  updateCartCount();
  alert(`${product.name} added to cart ✅`);
}

// ======== Update cart counter ========
function updateCartCount() {
  const total = cart.reduce((acc, item) => acc + (item.quantity || 0), 0);
  if (cartCount) cartCount.textContent = total;
}

// ======== Product Page Redirect ========
function goToProduct(id) {
  window.location.href = `product.html?id=${id}`;
}

// ======== SEARCH FILTER ========
const searchBar = document.getElementById("search-bar");
if (searchBar) {
  searchBar.addEventListener("input", function (e) {
    const term = e.target.value.toLowerCase();
    const cards = document.querySelectorAll(".card");

    cards.forEach(card => {
      const name = card.querySelector("h3").innerText.toLowerCase();
      const desc = card.querySelector("p").innerText.toLowerCase();

      if (name.includes(term) || desc.includes(term)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });
}

// ======== CATEGORY FILTER ========
const categoryFilter = document.getElementById("category-filter");
if (categoryFilter) {
  categoryFilter.addEventListener("change", function () {
    const selected = this.value.toLowerCase();
    const cards = document.querySelectorAll(".card");

    cards.forEach(card => {
      const name = card.querySelector("h3").innerText.toLowerCase();
      const desc = card.querySelector("p").innerText.toLowerCase();

      if (selected === "all") {
        card.style.display = "block";
      } else if (
        name.includes(selected) ||
        desc.includes(selected) ||
        (selected === "caps" && name.includes("cap")) ||
        (selected === "shoes" && name.includes("shoe")) ||
        (selected === "watches" && name.includes("watch")) ||
        (selected === "sunglasses" && name.includes("sunglass"))
      ) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });
}

// ======== EDIT PRODUCT (Admin use) ========
async function editProduct(id) {
  try {
    const res = await fetch(API);
    const data = await res.json();
    const product = data.find(p => p._id === id);
    if (!product) return alert("Product not found!");

    const newName = prompt("Enter new name:", product.name);
    const newPrice = prompt("Enter new price:", product.price);
    const newDesc = prompt("Enter new description:", product.description);
    const newImg = prompt("Enter new image URL:", product.image);

    const updated = {
      name: newName || product.name,
      price: newPrice || product.price,
      description: newDesc || product.description,
      image: newImg || product.image
    };

    const updateRes = await fetch(API + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated)
    });

    if (updateRes.ok) {
      alert("✅ Product updated successfully!");
      location.reload();
    } else {
      alert("❌ Failed to update product!");
    }
  } catch (error) {
    console.error(error);
    alert("⚠️ Error editing product");
  }
}
