// TODO: Implement the code to delete a review and its associated comments
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  // review selected from my reviews page
  const reviewId = localStorage.getItem("selectedReviewId");
  if (reviewId) {
    document.getElementById("reviewId").value = reviewId;
  }

  document.getElementById("deleteForm").addEventListener("submit", deleteReview);
});

async function deleteReview(e) {
  e.preventDefault();

  const token = localStorage.getItem("token");
  const msgEl = document.getElementById("message");
  const submitBtn = e.target.querySelector("button[type='submit']");

  const reviewId = document.getElementById("reviewId").value;

  const sure = confirm("Delete this review? Its comments will be deleted too.");
  if (!sure) {
    return;
  }

  submitBtn.disabled = true;

  try {
    const res = await fetch("/api/review/delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ reviewId }),
    });
    const data = await res.json();

    // display message
    if (data.success) {
      showMessage(msgEl, data.message, "success");
      localStorage.removeItem("selectedReviewId");
      document.getElementById("reviewId").value = "";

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
    showMessage(msgEl, "Failed to delete review. Please try again.", "error");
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