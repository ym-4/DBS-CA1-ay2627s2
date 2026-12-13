let allProducts = [];

document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  const productId = new URLSearchParams(window.location.search).get("id");
  if (productId) {
    showSingleProduct(productId);
  } else {
    loadProducts();
  }
});

// retrieve single product
async function showSingleProduct(productId) {
  const token = localStorage.getItem("token");

  document.getElementById("listView").classList.add("hidden");
  document.getElementById("singleView").classList.remove("hidden");
  document.getElementById("pageTitle").textContent = "Product Details";
  document.getElementById("pageSubtitle").textContent = "See what people say about our products!";

  try {
    const res = await fetch(`/api/product/retrieve/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (data.success) {
      renderProductDetail(data.product);
      await renderProductReviews(data.reviews);
    } else {
      showError(data.message);
    }
  } catch (err) {
    console.error(err);
    showError("Failed to load product. Please try again.");
  }
}

function renderProductDetail(p) {
  let manufactured = "N/A";
  if (p.manufacturedOn) {
    manufactured = new Date(p.manufacturedOn).toLocaleString();
  }

  document.getElementById("productDetail").innerHTML = `
    <table class="detail-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Description</th>
          <th>Unit Price</th>
          <th>Country</th>
          <th>Product Type</th>
          <th>Image</th>
          <th>Manufactured On</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${escapeHtml(p.name)}</td>
          <td>${escapeHtml(p.description || "")}</td>
          <td>S$${parseFloat(p.unitPrice).toFixed(2)}</td>
          <td>${escapeHtml(p.country || "N/A")}</td>
          <td>${escapeHtml(p.productType || "N/A")}</td>
          <td><img src="${escapeHtml(p.imageUrl)}" alt="${escapeHtml(p.name)}" /></td>
          <td>${manufactured}</td>
        </tr>
      </tbody>
    </table>`;
}

// retrieve all reviews for single product
function buildStars(rating) {
  const filled = "★".repeat(rating);
  const empty = "★".repeat(5 - rating);
  return `<span class="stars-on">${filled}</span><span class="stars-off">${empty}</span>`;
}

function buildReviewHtml(review) {
  const updated = new Date(review.updatedAt).toLocaleString();

  return `
    <div class="review-block">
      <div class="review-line"><strong>Member Username:</strong> ${escapeHtml(review.memberUsername)}</div>
      <div class="review-line"><strong>Rating:</strong> ${buildStars(review.rating)}</div>
      <div class="review-line"><strong>Review Text:</strong> ${escapeHtml(review.reviewText)}</div>
      <div class="review-line review-date">Last Updated: ${updated}</div>

      <div class="comments-title">Comments</div>
      <div class="comment-form">
        <textarea id="new-${review.id}" rows="2" placeholder="Write a comment..."></textarea>
        <button class="btn-comment" id="commentBtn-${review.id}">Comment</button>
      </div>
      <div class="comments-box" id="comments-${review.id}">
        <p class="note">Loading comments...</p>
      </div>
    </div>`;
}

async function renderProductReviews(reviews) {
  const section = document.getElementById("reviewsSection");

  if (reviews.length === 0) {
    section.innerHTML = `<p class="note">No reviews for this product yet.</p>`;
    return;
  }

  // load each review
  let html = "";
  for (let i = 0; i < reviews.length; i++) {
    html += buildReviewHtml(reviews[i]);
  }
  section.innerHTML = html;

  for (let i = 0; i < reviews.length; i++) {
    const reviewId = reviews[i].id;
    document.getElementById(`commentBtn-${reviewId}`).addEventListener("click", function () {
      createComment(reviewId, null);
    });
  }

  // load comments for each review
  for (let i = 0; i < reviews.length; i++) {
    await loadComments(reviews[i].id);
  }
}

// =============================================================
// RETRIEVE ALL COMMENTS
// =============================================================
async function loadComments(reviewId) {
  const token = localStorage.getItem("token");
  const box = document.getElementById(`comments-${reviewId}`);

  try {
    const res = await fetch(`/api/comment/retrieve/${reviewId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (data.success) {
      renderComments(reviewId, data.comments);
    } else {
      box.innerHTML = `<p class="note">${escapeHtml(data.message)}</p>`;
    }
  } catch (err) {
    console.error(err);
    box.innerHTML = `<p class="note">Failed to load comments.</p>`;
  }
}

function buildCommentHtml(comment, allComments, reviewId) {
  const date = new Date(comment.createdAt).toLocaleString();

  let repliesHtml = "";
  for (let i = 0; i < allComments.length; i++) {
    const other = allComments[i];
    if (other.parentCommentId === comment.commentId) {

      repliesHtml += buildCommentHtml(other, allComments, reviewId);
    }
  }

  return `
  <div class="comment">
    <div class="comment-bubble">
      <div class="comment-header">
        <span class="comment-user">${escapeHtml(comment.username)}</span>
        <span class="comment-date">${date}</span>
      </div>
      <div class="comment-text">${escapeHtml(comment.commentText)}</div>
      <div class="comment-actions">
        <button class="btn-link" id="replyLink-${comment.commentId}">Reply</button>
        <button class="btn-link delete" id="deleteBtn-${comment.commentId}">Delete</button>
      </div>
      <div class="reply-box hidden" id="replyBox-${comment.commentId}">
        <textarea id="reply-${comment.commentId}" rows="2" placeholder="Write a reply..."></textarea>
        <button class="btn-comment" id="postReply-${comment.commentId}"> Reply</button>
      </div>
    </div>
    <div class="replies">${repliesHtml}</div>
  </div>`;
}

function renderComments(reviewId, comments) {
  const box = document.getElementById(`comments-${reviewId}`);

  if (comments.length === 0) {
    box.innerHTML = `<p class="note">No comments yet. Be the first to comment!</p>`;
    return;
  }

  let html = "";
  for (let i = 0; i < comments.length; i++) {
    if (comments[i].parentCommentId === null) {
      html += buildCommentHtml(comments[i], comments, reviewId);
    }
  }
  box.innerHTML = html;

  for (let i = 0; i < comments.length; i++) {
    const commentId = comments[i].commentId;

    document.getElementById(`replyLink-${commentId}`).addEventListener("click", function () {
      toggleReplyBox(commentId);
    });
    document.getElementById(`postReply-${commentId}`).addEventListener("click", function () {
      createComment(reviewId, commentId);
    });
    document.getElementById(`deleteBtn-${commentId}`).addEventListener("click", function () {
      deleteComment(commentId, reviewId);
    });
  }
}

function toggleReplyBox(commentId) {
  document.getElementById(`replyBox-${commentId}`).classList.toggle("hidden");
}

// =============================================================
// CREATE A COMMENT
// =============================================================
async function createComment(reviewId, parentCommentId) {
  const token = localStorage.getItem("token");

  let textBox;
  if (parentCommentId) {
    textBox = document.getElementById(`reply-${parentCommentId}`);
  } else {
    textBox = document.getElementById(`new-${reviewId}`);
  }
  const commentText = textBox.value;

  try {
    const res = await fetch("/api/comment/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reviewId, parentCommentId, commentText }),
    });
    const data = await res.json();

    if (data.success) {
      showMessage(data.message, "success");
      textBox.value = "";
      await loadComments(reviewId);
    } else {
      showMessage(data.message, "error");
    }
  } catch (err) {
    console.error(err);
    showMessage("Failed to create comment. Please try again.", "error");
  }
}

// =============================================================
// DELETE A COMMENT
// =============================================================
async function deleteComment(commentId, reviewId) {
  const token = localStorage.getItem("token");

  const sure = confirm("Delete this comment? All its replies will be deleted too. This cannot be undone.");
  if (!sure) {
    return;
  }

  try {
    const res = await fetch("/api/comment/delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ commentId }),
    });
    const data = await res.json();

    if (data.success) {
      showMessage(data.message, "success");
      await loadComments(reviewId);
    } else {
      showMessage(data.message, "error");
    }
  } catch (err) {
    console.error(err);
    showMessage("Failed to delete comment. Please try again.", "error");
  }
}

// retrieve all products
async function loadProducts() {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch("/api/product/retrieve/all", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.success) {
      allProducts = data.products;
      renderProducts(allProducts);
    } else {
      showError(data.message);
    }
  } catch (err) {
    showError("Failed to load products. Please try again.");
  }
}

function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("productCount");

  countEl.textContent = `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map((p) => {
    const stockClass = p.stockQuantity === 0 ? "out" : p.stockQuantity < 20 ? "low" : "";
    const stockLabel = p.stockQuantity === 0 ? "Out of Stock" : `${p.stockQuantity} in stock`;
    return `
      <div class="product-card" onclick="goToProduct(${p.id})">
        <div class="product-image-wrapper">
          <div class="product-image-placeholder">🍶</div>
          <span class="product-type-badge">${p.productType || "Bottle"}</span>
        </div>
        <div class="product-body">
          <div class="product-name">${p.name}</div>
          <div class="product-description">${p.description || "No description available."}</div>
          <div class="product-country">🌏 Made in ${p.country || "N/A"}</div>
          <div class="product-meta">
            <span class="product-price">S$${parseFloat(p.unitPrice).toFixed(2)}</span>
            <span class="product-stock ${stockClass}">${stockLabel}</span>
          </div>
          <button class="btn-view" onclick="goToProduct(${p.id})">View Product</button>
          <button class="btn-review" onclick="event.stopPropagation(); goToReview(${p.id}, '${encodeURIComponent(p.name)}')">
            ✍️ Write a Review
          </button>
        </div>
      </div>`;
  }).join("");
}

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  let filtered = allProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search) ||
      (p.description && p.description.toLowerCase().includes(search));
    const matchCategory = !category || p.productType === category;
    return matchSearch && matchCategory;
  });

  if (sort === "price-asc") filtered.sort((a, b) => a.unitPrice - b.unitPrice);
  else if (sort === "price-desc") filtered.sort((a, b) => b.unitPrice - a.unitPrice);
  else if (sort === "name-asc") filtered.sort((a, b) => a.name.localeCompare(b.name));

  renderProducts(filtered);
}


function goToReview(productId, productName) {
  localStorage.setItem("selectedProductId", productId);
  localStorage.setItem("selectedProductName", decodeURIComponent(productName));
  window.location.href = "/review/create";
}

function goToProduct(productId) {
  window.location.href = "/product/retrieve?id=" + productId;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}

function showError(msg) {
  const el = document.getElementById("message");
  el.textContent = msg;
  el.className = "message error";
}

function showMessage(msg, type) {
  const el = document.getElementById("message");
  el.textContent = msg;
  el.className = `message ${type}`;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
}