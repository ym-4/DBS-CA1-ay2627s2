// TODO: Implement the code for the review update functionality

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  // review picked on the My Reviews page
  const reviewId = localStorage.getItem("selectedReviewId");
  if (reviewId) {
    document.getElementById("reviewId").value = reviewId;
  }

  document.getElementById("updateForm").addEventListener("submit", updateReview);
});

async function updateReview(e) {
  e.preventDefault();

  const token = localStorage.getItem("token");
  const msgEl = document.getElementById("message");
  const submitBtn = e.target.querySelector("button[type='submit']");

  // Read the form values
  const reviewId = document.getElementById("reviewId").value;
  const checkedStar = document.querySelector("input[name='rating']:checked");
  const rating = checkedStar ? checkedStar.value : "";
  const reviewText = document.getElementById("reviewText").value;

  submitBtn.disabled = true;

  try {
    const res = await fetch("/api/review/update", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reviewId, rating, reviewText }),
    });
    const data = await res.json();

    // display message
    if (data.success) {
      showMessage(msgEl, data.message, "success");
      localStorage.removeItem("selectedReviewId");

      // redirect to My Reviews 
      setTimeout(() => {
        window.location.href = "/review/retrieve/all";
      }, 1500);
    } else {
      showMessage(msgEl, data.message, "error");
      submitBtn.disabled = false;
    }
  } catch (err) {
    console.error(err);
    showMessage(msgEl, "Failed to update review. Please try again.", "error");
    submitBtn.disabled = false;
  }
}

function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}