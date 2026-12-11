// TODO: Implement the necessary code for create review functionality

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    // Product picked from products page
    const productId = localStorage.getItem("selectedProductId");
    const productName = localStorage.getItem("selectedProductName");

    if (productId) {
        document.getElementById("productId").value = productId;
    }

     if (productName) {
    document.getElementById("productName").textContent = productName;
    }

    document
        .getElementById("createForm")
        .addEventListener("submit", createReview);
});

async function createReview(e) {
    e.preventDefault();

    const token = localStorage.getItem("token");
    const msgEl = document.getElementById("message");
    const submitBtn = e.target.querySelector("button[type='submit']");

    // Read the form values
    const productId = document.getElementById("productId").value;
    const checkedStar = document.querySelector("input[name='rating']:checked");
    const rating = checkedStar ? checkedStar.value : "";
    const reviewText = document.getElementById("reviewText").value;

    submitBtn.disabled = true;

    try {
        const res = await fetch("/api/review/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                productId,
                rating,
                reviewText,
            }),
        });

        const data = await res.json();

        // Display messages
        if (data.success) {
            showMessage(msgEl, data.message, "success");

            if (checkedStar) {
                checkedStar.checked = false;
            }

            document.getElementById("reviewText").value = "";
        } else {
            showMessage(msgEl, data.message, "error");
        }
    } catch (err) {
        console.error(err);
        showMessage(
            msgEl,
            "Failed to create review. Please try again.",
            "error"
        );
    }

    submitBtn.disabled = false;
}

function showMessage(el, msg, type) {
    el.textContent = msg;
    el.className = `message ${type}`;
}

function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}