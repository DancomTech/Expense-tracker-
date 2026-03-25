// Load transactions from localStorage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let chart;

// Add new transaction
function addTransaction() {
  let desc = document.getElementById("desc").value;
  let amount = document.getElementById("amount").value;
  let type = document.getElementById("type").value;

  if (desc === "" || amount === "") {
    alert("Please fill all fields");
    return;
  }

  let today = new Date();
  let date = today.toLocaleDateString('en-NG', { weekday: 'short', month: 'short', day: 'numeric' });

  let transaction = {
    desc: desc,
    amount: Number(amount),
    type: type,
    date: date
  };

  transactions.push(transaction);
  localStorage.setItem("transactions", JSON.stringify(transactions));

  displayTransactions();
  calculateBalance();
  updateChart();

  document.getElementById("desc").value = "";
  document.getElementById("amount").value = "";
}

// Display transactions
function displayTransactions() {
  let list = document.getElementById("list");
  list.innerHTML = "";

  transactions.forEach((t, index) => {
    let li = document.createElement("li");
    li.innerHTML = `
      ${t.desc} - ₦${t.amount} (${t.type}) [${t.date}]
      <button onclick="deleteTransaction(${index})">X</button>
    `;
    li.style.color = t.type === "income" ? "green" : "red";
    list.appendChild(li);
  });
}

// Calculate balance, total income & total expense
function calculateBalance() {
  let balance = 1000000;
  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((t) => {
    if (t.type === "income") {
      balance += t.amount;
      totalIncome += t.amount;
    } else {
      balance -= t.amount;
      totalExpense += t.amount;
    }
  });

  let balanceEl = document.getElementById("balance");
  balanceEl.textContent = balance;
  balanceEl.style.fontWeight = "bold";
  balanceEl.style.color = balance >= 0 ? "green" : "red";

  document.getElementById("totalIncome").textContent = totalIncome;
  document.getElementById("totalExpense").textContent = totalExpense;

  // Balance glow on container
  let container = document.querySelector(".container");
  container.style.boxShadow = balance >= 0 ?
    "0 0 15px rgba(40, 167, 69, 0.5)" : 
    "0 0 15px rgba(220, 53, 69, 0.5)";
}

// Delete a single transaction
function deleteTransaction(index) {
  transactions.splice(index, 1);
  localStorage.setItem("transactions", JSON.stringify(transactions));
  displayTransactions();
  calculateBalance();
  updateChart();
}

// Clear all transactions
function clearAll() {
  if (confirm("Are you sure you want to delete all transactions?")) {
    transactions = [];
    localStorage.removeItem("transactions");
    displayTransactions();
    calculateBalance();
    updateChart();
  }
}

// Update chart
function updateChart() {
  let ctx = document.getElementById('expenseChart').getContext('2d');

  let totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  let totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  if(chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Income', 'Expense'],
      datasets: [{
        data: [totalIncome, totalExpense],
        backgroundColor: ['#28a745', '#dc3545'],
      }]
    },
    options: {
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          enabled: true,
          callbacks: {
            label: function(context) {
              return context.label + ': ₦' + context.formattedValue;
            }
          }
        }
      }
    }
  });
}

// Initial load
displayTransactions();
calculateBalance();
updateChart();
