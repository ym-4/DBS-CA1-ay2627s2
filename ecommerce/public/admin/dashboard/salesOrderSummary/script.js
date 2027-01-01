// Basic instructions are provided to guide students.
// Students are required to implement any additional code deem necessary
// for their app to work.
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Redirect non-admins away
  if (!token || parseInt(role) !== 1) {
    window.location.href = "/auth/login";
    return;
  }

  const username = localStorage.getItem("username") || "Admin";
  document.getElementById("navUsername").textContent = username;

  // Set default date range: last 6 months to today
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
});

function formatDate(date) {
  return date.toISOString().split("T")[0];
}

// =============================================================
// TODO: Implement this function to load the sales order summary
// This function should:
// 1. Read the filter values from the form
// 2. Send a GET request to the API endpoint with the filters
// 3. Display the results in the table 
// 4. Update the stat cards with the summary data
// =============================================================
async function loadSummary() {
  const token = localStorage.getItem("token");
  const msg = document.getElementById("message");
  msg.className = "message hidden";

  // 1. Read the filter values from the form
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;
  const productCategory = document.getElementById("productCategory").value;
  const sortBy = document.getElementById("sortBy").value;
  const gender = document.getElementById("genderFilter").value;
  const status = document.getElementById("statusFilter").value;
  const groupBy = document.getElementById("groupBy").value;

  // 2. Put the filters into the URL 
  const params = new URLSearchParams();
  params.append("startDate", startDate);
  params.append("endDate", endDate);
  params.append("productCategory", productCategory);
  params.append("sortBy", sortBy);
  params.append("gender", gender);
  params.append("status", status);
  params.append("groupBy", groupBy);
  params.append("dobStart", document.getElementById("dobStart").value);
  params.append("dobEnd", document.getElementById("dobEnd").value);

  try {
    const url = "/api/admin/dashboard/salesOrderSummary?";
    const options = { headers: { Authorization: `Bearer ${token}` } };

    const res = await fetch(url + params.toString(), options);
    const data = await res.json();

    if (data.success) {
      // 3. Show the table 
      renderTable(data.rows);

      // 4. Update the stat cards and the summary panels
      // Each summary uses the same filters, with a different grouping
      const members = await getSummary(params, "member", "total_spending");
      const products = await getSummary(params, "product", "quantity");
      const ageGroups = await getSummary(params, "age_group", "total_spending");

      updateStatCards(members);
      showTopProducts(products);
      showMemberSummary(members);
      showAgeSummary(ageGroups);
    } else {
      showMessage(msg, data.message, "error");
      clearTable();
    }
  } catch (err) {
    showMessage(msg, "Failed to load data. Please try again.", "error");
  }
}

// =============================================================
// TODO: Implement this function to render the table
// This function should:
// 1. Accept an array of rows as a parameter
// 2. Loop through the rows and generate HTML table rows
// 3. Display the rows in the table body
// =============================================================
function renderTable(rows) {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");

  countEl.textContent = `${rows.length} records found`;

  const groupSelect = document.getElementById("groupBy");
  const groupBy = groupSelect.value;

  // column headings determined by group
  let headings;
  if (groupBy === "") {
    headings = ["Order ID", "Order Date", "Customer Name", "Gender", "Product Name",
      "Category", "Qty", "Unit Price", "Total Amount", "Status"];
  } else {
    headings = [groupSelect.options[groupSelect.selectedIndex].text.replace("By ", ""), "Total Orders",
      "Units Sold", "Total Spending", "Avg Order Value", "Latest Order"];
  }
  document.getElementById("tableHeader").innerHTML =
    "<th>" + headings.join("</th><th>") + "</th>";

  // No matching results
  if (rows.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="${headings.length}" class="table-placeholder">No records match your filters.</td>
      </tr>`;
    return;
  }

  // Build one table row for each record
  let html = "";
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const date = new Date(row.latestOrderDate).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    if (groupBy === "") {
      html += `
      <tr>
        <td>#${row.orderId}</td>
        <td>${date}</td>
        <td>${row.groupName}</td>
        <td>${row.gender === "M" ? "Male" : "Female"}</td>
        <td>${row.productName}</td>
        <td>${row.category}</td>
        <td>${row.totalQuantity}</td>
        <td>S$${parseFloat(row.unitPrice).toFixed(2)}</td>
        <td>S$${parseFloat(row.totalSpending).toFixed(2)}</td>
        <td>${row.status}</td>
      </tr>`;
    } else {
      html += `
      <tr>
        <td>${row.groupName}</td>
        <td>${row.totalOrders}</td>
        <td>${row.totalQuantity}</td>
        <td>S$${parseFloat(row.totalSpending).toFixed(2)}</td>
        <td>S$${parseFloat(row.avgOrderValue).toFixed(2)}</td>
        <td>${date}</td>
      </tr>`;
    }
  }

  tbody.innerHTML = html;
}

// =============================================================
// TODO: Implement this function to update the stat cards
// This function should:
// 1. Accept an array of rows as a parameter
// 2. Calculate the total orders, total revenue, total customers
//    and average order value 
// 3. Display the values in the stat cards
// =============================================================
function updateStatCards(rows) {
  let totalOrders = 0;
  let totalRevenue = 0;

  for (let i = 0; i < rows.length; i++) {
    totalOrders += Number(rows[i].totalOrders);
    totalRevenue += Number(rows[i].totalSpending);
  }

  let avgOrder = 0;
  if (totalOrders > 0) {
    avgOrder = totalRevenue / totalOrders;
  }

  document.getElementById("statTotalOrders").textContent = totalOrders;
  document.getElementById("statTotalRevenue").textContent = "S$" + totalRevenue.toFixed(2);
  document.getElementById("statTotalCustomers").textContent = rows.length;
  document.getElementById("statAvgOrder").textContent = "S$" + avgOrder.toFixed(2);
}

// retrieve summarized data
async function getSummary(params, groupBy, sortBy) {
  params.set("groupBy", groupBy);
  params.set("sortBy", sortBy);

  const res = await fetch("/api/admin/dashboard/salesOrderSummary?" + params.toString(), {
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
  });
  const data = await res.json();
  return data.rows;
}

// top 3 products
function showTopProducts(rows) {
  const rank = ["#1", "#2", "#3"];
  let html = "";
  for (let i = 0; i < rows.length && i < 3; i++) {
    html += `
      <div class="top-product">
        <div class="medal">${rank[i]}</div>
        <div class="top-name">${rows[i].groupName}</div>
        <div class="top-units">${rows[i].totalQuantity} units sold</div>
        <div class="top-sales">S$${parseFloat(rows[i].totalSpending).toFixed(2)} total sales</div>
      </div>`;
  }
  document.getElementById("topProducts").innerHTML = html
    ? `<div class="top-products">${html}</div>`
    : '<p class="summary-empty">No records.</p>';
}

// average order value of each member
function showMemberSummary(rows) {
  let html = "";
  for (let i = 0; i < rows.length; i++) {
    html += `
      <tr>
        <td>${rows[i].groupName}</td>
        <td>${rows[i].totalOrders}</td>
        <td>S$${parseFloat(rows[i].totalSpending).toFixed(2)}</td>
        <td>S$${parseFloat(rows[i].avgOrderValue).toFixed(2)}</td>
      </tr>`;
  }

  if (html === "") {
    document.getElementById("memberSummary").innerHTML = '<p class="summary-empty">No data.</p>';
    return;
  }

  document.getElementById("memberSummary").innerHTML = `
    <table class="data-table">
      <thead>
        <tr><th>Member</th><th>Orders</th><th>Total Spent</th><th>Avg Order</th></tr>
      </thead>
      <tbody>${html}</tbody>
    </table>`;
}

// total spending per age group
function showAgeSummary(rows) {
  const panel = document.getElementById("ageSummary");

  if (rows.length === 0) {
    panel.innerHTML = '<p class="summary-empty">No data.</p>';
    return;
  }

  let total = 0;
  for (let i = 0; i < rows.length; i++) {
    total += Number(rows[i].totalSpending) || 0;
  }

  // zero spending edge case
  if (total === 0) {
    let legend = "";

    for (let i = 0; i < rows.length; i++) {
      legend += `
        <div class="legend-row">
          <span>
            <span class="dot" style="background: #cbd5e0"></span>
            ${rows[i].groupName}
          </span>
          <span><strong>S$0.00</strong> (0.0%)</span>
        </div>`;
    }

    panel.innerHTML = `
      <div class="donut" style="background: #e5e7eb"></div>
      <div>${legend}</div>
      <p class="summary-empty">No sales recorded for the selected filters.</p>
    `;
    return;
  }

  const colours = ["#1b6ca8", "#2c7a7b", "#f6ad55", "#9f7aea", "#cbd5e0"];
  const slices = [];
  let legend = "";
  let start = 0;

  for (let i = 0; i < rows.length; i++) {
    const spending = Number(rows[i].totalSpending) || 0;
    const percent = (spending / total) * 100;

    slices.push(`${colours[i % colours.length]} ${start}% ${start + percent}%`);
    start += percent;

    legend += `
      <div class="legend-row">
        <span>
          <span class="dot" style="background: ${colours[i % colours.length]}"></span>
          ${rows[i].groupName}
        </span>
        <span><strong>S$${spending.toFixed(2)}</strong> (${percent.toFixed(1)}%)</span>
      </div>`;
  }

  panel.innerHTML = `
    <div class="donut" style="background: conic-gradient(${slices.join(", ")})"></div>
    <div>${legend}</div>`;
}

function clearTable() {
  const tbody = document.getElementById("summaryTableBody");
  const countEl = document.getElementById("resultCount");
  countEl.textContent = "No data loaded";
  tbody.innerHTML = `
    <tr>
      <td colspan="${document.getElementById("tableHeader").children.length}" class="table-placeholder">
        <div class="placeholder-content">
          <div class="placeholder-icon">📊</div>
          <p>Use the filters above and click <strong>Search</strong> to load data.</p>
        </div>
      </td>
    </tr>`;

  // Reset stat cards
  ["statTotalOrders", "statTotalRevenue", "statTotalCustomers", "statAvgOrder"]
    .forEach((id) => {
      document.getElementById(id).textContent = "–";
    });

  // Reset summary panels
  ["topProducts", "memberSummary", "ageSummary"].forEach((id) => {
    document.getElementById(id).innerHTML = '<p class="summary-empty">Click Search to view.</p>';
  });
}

function resetFilters() {
  const today = new Date();
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(today.getMonth() - 6);

  document.getElementById("startDate").value = formatDate(sixMonthsAgo);
  document.getElementById("endDate").value = formatDate(today);
  document.getElementById("productCategory").value = "";
  document.getElementById("groupBy").value = "";
  document.getElementById("sortBy").value = "latest_order";
  document.getElementById("genderFilter").value = "";
  document.getElementById("statusFilter").value = "";
  document.getElementById("dobStart").value = "";
  document.getElementById("dobEnd").value = "";

  clearTable();
  document.getElementById("message").className = "message hidden";
}

// =============================================================
// TODO: Implement this function to export the table as CSV
// This function should:
// 1. Read the table rows from the HTML table
// 2. Convert the rows to CSV format
// 3. Trigger a file download
// =============================================================
function exportCSV() {
  const msg = document.getElementById("message");
  const tableRows = document.querySelectorAll("#summaryTable tr");

  // Only the header row plus the placeholder row means there is no data
  if (tableRows.length <= 2 && document.querySelector(".table-placeholder")) {
    showMessage(msg, "No data to export. Click Search first.", "error");
    return;
  }

  // 1 and 2. Read each row and turn it into a line of CSV text
  let csv = "";
  for (let i = 0; i < tableRows.length; i++) {
    const cells = tableRows[i].querySelectorAll("th, td");
    const values = [];
    for (let j = 0; j < cells.length; j++) {
      // Wrap each value in quotes so commas inside names don't break the file
      values.push('"' + cells[j].textContent.trim().replace(/"/g, '""') + '"');
    }
    csv += values.join(",") + "\n";
  }

  // 3. Download
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "sales_order_summary.csv";
  link.click();
}

function showMessage(el, msg, type) {
  el.textContent = msg;
  el.className = `message ${type}`;
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}