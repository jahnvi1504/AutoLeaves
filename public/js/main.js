// public/js/main.js

const API_URL = "http://localhost:5000"; // change if your backend runs elsewhere

// --- Helper: Save token/user info ---
function saveUser(data) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
}

// --- Helper: Get user info ---
function getUser() {
  return JSON.parse(localStorage.getItem("user"));
}

// --- LOGIN FUNCTION ---
async function loginUser(e) {
  e.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();

  if (res.ok) {
    saveUser(data);
    alert("Login successful!");
    const role = data.user.role;
    if (role === "employee") window.location.href = "employee.html";
    else if (role === "manager") window.location.href = "manager.html";
    else if (role === "admin") window.location.href = "admin.html";
  } else {
    alert(data.message || "Login failed");
  }
}

// --- EMPLOYEE: Apply for leave ---
async function applyLeave(e) {
  e.preventDefault();
  const user = getUser();
  const start_date = document.getElementById("start_date").value;
  const end_date = document.getElementById("end_date").value;
  const days = document.getElementById("days").value;
  const reason = document.getElementById("reason").value;

  const res = await fetch(`${API_URL}/employee/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      employee_id: user.id,
      start_date,
      end_date,
      days,
      reason
    })
  });

  const data = await res.json();
  alert(data.message);
}

// --- EMPLOYEE: View leave history ---
async function loadMyLeaves() {
  const user = getUser();
  const res = await fetch(`${API_URL}/employee/my-leaves/${user.id}`);
  const data = await res.json();

  const container = document.getElementById("leaveHistory");
  container.innerHTML = "";

  data.forEach(l => {
    container.innerHTML += `
      <tr>
        <td>${l.start_date}</td>
        <td>${l.end_date}</td>
        <td>${l.days}</td>
        <td>${l.reason}</td>
        <td>${l.status}</td>
      </tr>`;
  });
}

// --- MANAGER: Get all pending leaves ---
async function loadPendingLeaves() {
  const res = await fetch(`${API_URL}/manager/pending`);
  const data = await res.json();

  const table = document.getElementById("pendingLeaves");
  table.innerHTML = "";

  data.forEach(l => {
    table.innerHTML += `
      <tr>
        <td>${l.employee}</td>
        <td>${l.department}</td>
        <td>${l.start_date}</td>
        <td>${l.end_date}</td>
        <td>${l.days}</td>
        <td>${l.reason}</td>
        <td>
          <button onclick="reviewLeave(${l.id}, 'Approved')">Approve</button>
          <button onclick="reviewLeave(${l.id}, 'Declined')">Decline</button>
        </td>
      </tr>`;
  });
}

// --- MANAGER: Approve or decline leave ---
async function reviewLeave(id, action) {
  const res = await fetch(`${API_URL}/manager/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requestId: id, action })
  });

  const data = await res.json();
  alert(data.message);
  loadPendingLeaves();
}

// --- ADMIN: View all users ---
async function loadUsers() {
  const res = await fetch(`${API_URL}/admin/users`);
  const data = await res.json();
  const table = document.getElementById("userTable");
  table.innerHTML = "";
  data.forEach(u => {
    table.innerHTML += `
      <tr>
        <td>${u.id}</td>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.role}</td>
        <td>${u.department}</td>
        <td>${u.total_leaves}</td>
      </tr>`;
  });
}

// --- ADMIN: View all leaves ---
async function loadAllLeaves() {
  const res = await fetch(`${API_URL}/admin/all-leaves`);
  const data = await res.json();
  const table = document.getElementById("allLeaves");
  table.innerHTML = "";
  data.forEach(l => {
    table.innerHTML += `
      <tr>
        <td>${l.name}</td>
        <td>${l.department}</td>
        <td>${l.start_date}</td>
        <td>${l.end_date}</td>
        <td>${l.days}</td>
        <td>${l.reason}</td>
        <td>${l.status}</td>
      </tr>`;
  });
}
