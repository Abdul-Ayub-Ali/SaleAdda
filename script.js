document.addEventListener("DOMContentLoaded", function () {

  const heroSection = document.querySelector(".hero-section");
  const addProduct = document.querySelector(".navbar ul li:first-child");
  const items = document.querySelector(".navbar ul li:nth-child(2)");

  let products = JSON.parse(localStorage.getItem("products")) || [];
  let editProductId = null; 


  /*   ADD PRODUCT PAGE  */

  addProduct.addEventListener("click", function () {

    heroSection.innerHTML = `
      <div class="container">
        <h1>Inventory Management</h1>

        <form id="inventoryForm" class="inventory-form">
          <div class="form-grid">

            <div class="input-group">
              <label>Product Name</label>
              <input type="text" id="productname" required />
            </div>

            <div class="input-group">
              <label>Price (₹)</label>
              <input type="number" id="price" required />
            </div>

            <div class="input-group">
              <label>Quantity</label>
              <input type="number" id="quantity" required />
            </div>

            <div class="input-group">
              <label>Category</label>
              <select id="category">
                <option>Electronics</option>
                <option>Grocery</option>
                <option>Clothing</option>
                <option>Stationary</option>
                <option>Personal Care</option>
                <option>Pharma & wellness</option>
                <option>Pet Care</option>
              </select>
            </div>

            <div class="input-group">
              <label>Supplier</label>
              <input type="text" id="supplier" />
            </div>

            <div class="input-group">
              <label>Status</label>
              <select id="status">
                <option>Live</option>
                <option>Out of Stock</option>
              </select>
            </div>

            <div class="input-group full">
              <label>Product Image</label>
              <input type="file" id="image" accept="image/*" />
            </div>

          </div>

          <div class="button-group">
            <button type="submit" class="btn add">
              ${editProductId ? "Update Item" : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    `;

    if (editProductId) {
      const productToEdit = products.find(p => p.id === editProductId);

      if (productToEdit) {
        document.getElementById("productname").value = productToEdit.productname;
        document.getElementById("price").value = productToEdit.price;
        document.getElementById("quantity").value = productToEdit.quantity;
        document.getElementById("category").value = productToEdit.category;
        document.getElementById("supplier").value = productToEdit.supplier;
        document.getElementById("status").value = productToEdit.status;
      }
    }
  });


  /* FORM SUBMIT */

  heroSection.addEventListener("submit", function (e) {

    if (e.target.id === "inventoryForm") {

      e.preventDefault();

      const productname = document.getElementById("productname").value.trim();
      const price = document.getElementById("price").value;
      const quantity = document.getElementById("quantity").value;
      const category = document.getElementById("category").value;
      const supplier = document.getElementById("supplier").value;
      const status = document.getElementById("status").value;
      const imageFile = document.getElementById("image").files[0];

      if (!productname) {
        alert("Product name required");
        return;
      }
      const reader = new FileReader();

      reader.onload = function () {

        const imageBase64 = imageFile ? reader.result :
          (editProductId
            ? products.find(p => p.id === editProductId)?.imageURL
            : "");

        if (editProductId) {
          products = products.map(p =>
            p.id === editProductId
              ? { ...p, productname, price, quantity, category, supplier, status, imageURL: imageBase64 }
              : p
          );

          editProductId = null;

        } else {
          const newProduct = {
            id: Date.now(),
            productname,
            price,
            quantity,
            category,
            supplier,
            status,
            imageURL: imageBase64
          };

          products.push(newProduct);
        }

        localStorage.setItem("products", JSON.stringify(products));

        alert("Saved Successfully");
        e.target.reset();
      };

      if (imageFile) {
        reader.readAsDataURL(imageFile);
      } else {
        reader.onload(); 
      }
    }
  });


  /* ITEMS PAGE */

  items.addEventListener("click", function () {

    if (products.length === 0) {
      heroSection.innerHTML = "<h2 style='text-align:center;'>No Products Added</h2>";
      return;
    }

    let clutter = "";

    products.forEach(function (item) {

      clutter += `
        <div class="inventory-card" data-id="${item.id}">
          <div class="card-image">
            <img src="${item.imageURL || ""}" alt="Product">
            <span class="status-badge">${item.status}</span>
          </div>

          <div class="card-body">
            <h3>${item.productname}</h3>

            <div class="card-info">
              <p>Category: ${item.category}</p>
              <p>Quantity: ${item.quantity}</p>
              <p>Supplier: ${item.supplier}</p>
            </div>

            <div class="card-footer">
              <span>₹ ${item.price}/-</span>
              <div class="card-actions">
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    heroSection.innerHTML = `<div class="cards-wrapper">${clutter}</div>`;
  });


  /*   DELETE + EDIT  */

  heroSection.addEventListener("click", function (e) {


    if (e.target.classList.contains("delete-btn")) {

      const card = e.target.closest(".inventory-card");
      const id = Number(card.dataset.id);

      products = products.filter(product => product.id !== id);
      localStorage.setItem("products", JSON.stringify(products));

      card.remove();
    }

    if (e.target.classList.contains("edit-btn")) {

      const card = e.target.closest(".inventory-card");
      editProductId = Number(card.dataset.id);

      addProduct.click();
    }

  });

});