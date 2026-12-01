// TODO: Implement the necessary code to retrieve and
// display all reviews for a product, along with their comments.
let allReviews = [];

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "/auth/login";
        return;
    }
    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    loadReviews();
});

async function loadReviews() {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch("/api/review/retrieve/all", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();;
    if (data.success) {
      allReviews = data.reviews;
      renderReviews(allReviews);
    } else {
      showError(data.message);
    }
  } catch (err) {
    showError("Failed to load reviews. Please try again.");
  }
}

function renderReviews(reviews) {
  const list = document.getElementById("reviewList");
  const countEl = document.getElementById("reviewCount");

  countEl.textContent = `You have ${reviews.length} review${reviews.length !== 1 ? "s" : ""}`;

  // no reviews yet
  if (reviews.length === 0) {
    list.innerHTML = `
      <div class="no-reviews">
        <h3>No reviews yet</h3>
        <p>Go to the <a href="/product/retrieve">products page</a> to write one.</p>
      </div>`;
    return;
  }

  // one card for each review
  let html = "";
  for (let i = 0; i < reviews.length; i++) {
    const r = reviews[i];
    const stars = "★".repeat(r.rating);
    const updated = new Date(r.updatedAt).toLocaleString();

    html += `
      <div class="review-card">
        <div class="review-id">Review ID: ${r.reviewId}</div>
        <div class="review-row">
          <span class="review-label">Product Name:</span> ${escapeHtml(r.productName)}
        </div>
        <div class="review-row">
          <span class="review-label">Rating:</span>
          <span class="review-stars">${stars}</span>
        </div>
        <div class="review-row">
          <span class="review-label">Review Text:</span> ${escapeHtml(r.reviewText)}
        </div>
        <div class="review-row review-updated">Last Updated: ${updated}</div>
        <div class="review-actions">
          <button class="btn-update" onclick="goToUpdate(${r.reviewId})">Update</button>
          <button class="btn-delete" onclick="goToDelete(${r.reviewId})">Delete</button>
        </div>
      </div>`;
  }

  list.innerHTML = html;
}

function goToUpdate(reviewId) {
  localStorage.setItem("selectedReviewId", reviewId);
  window.location.href = "/review/update";
}

function goToDelete(reviewId) {
  localStorage.setItem("selectedReviewId", reviewId);
  window.location.href = "/review/delete";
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