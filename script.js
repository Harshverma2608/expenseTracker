/* ============================================
   Expense Tracker - Advanced Features
   Clean, beginner-friendly code with comments
   ============================================ */

// Wait for the page to fully load before running our code
document.addEventListener("DOMContentLoaded", () => {
  // ============================================
  // GET ALL HTML ELEMENTS WE NEED
  // ============================================
  const expenseForm = document.getElementById("expense-form");
  const expenseNameInput = document.getElementById("expense-name");
  const expenseAmountInput = document.getElementById("expense-amount");
  const expenseCategoryInput = document.getElementById("expense-category");
  const expenseDateInput = document.getElementById("expense-date");
  const expenseList = document.getElementById("expense-list");
  const totalAmountDisplay = document.getElementById("total-amount");
  const monthTotalDisplay = document.getElementById("month-total");
  const totalItemsDisplay = document.getElementById("total-items");
  const searchInput = document.getElementById("search-input");
  const categoryFilter = document.getElementById("category-filter");
  const clearFiltersBtn = document.getElementById("clear-filters");
  const emptyState = document.getElementById("empty-state");

  // Set today's date as default in the date input
  expenseDateInput.valueAsDate = new Date();

  // ============================================
  // LOAD EXPENSES FROM LOCAL STORAGE
  // ============================================
  // Get expenses from browser's local storage, or use empty array if none exist
  let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

  // ============================================
  // INITIALIZE THE APP
  // ============================================
  // Show expenses and update statistics when page loads
  renderExpenses();
  updateStatistics();

  // ============================================
  // HANDLE FORM SUBMISSION (Adding New Expense)
  // ============================================
  expenseForm.addEventListener("submit", (e) => {
    e.preventDefault(); // Prevent page from refreshing

    // Get values from form inputs
    const name = expenseNameInput.value.trim();
    const amount = parseFloat(expenseAmountInput.value);
    const category = expenseCategoryInput.value;
    const date = expenseDateInput.value;

    // Validate that all fields are filled correctly
    if (name && !isNaN(amount) && amount > 0 && category && date) {
      // Create a new expense object
      const newExpense = {
        id: Date.now(), // Unique ID using current timestamp
        name: name,
        amount: amount,
        category: category,
        date: date,
        createdAt: new Date().toISOString() // Store when it was created
      };

      // Add the new expense to our array
      expenses.push(newExpense);

      // Save to local storage and update the display
      saveExpenses();
      renderExpenses();
      updateStatistics();

      // Clear the form inputs
      expenseForm.reset();
      expenseDateInput.valueAsDate = new Date(); // Reset date to today
    }
  });

  // ============================================
  // HANDLE CLICKS ON EXPENSE ITEMS (Edit/Delete)
  // ============================================
  expenseList.addEventListener("click", (e) => {
    // If delete button was clicked
    if (e.target.classList.contains("btn-delete")) {
      const expenseId = parseInt(e.target.getAttribute("data-id"));
      deleteExpense(expenseId);
    }

    // If edit button was clicked
    if (e.target.classList.contains("btn-edit")) {
      const expenseId = parseInt(e.target.getAttribute("data-id"));
      editExpense(expenseId);
    }
  });

  // ============================================
  // SEARCH AND FILTER FUNCTIONALITY
  // ============================================
  searchInput.addEventListener("input", () => {
    renderExpenses();
  });

  categoryFilter.addEventListener("change", () => {
    renderExpenses();
  });

  clearFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    categoryFilter.value = "all";
    renderExpenses();
  });

  // ============================================
  // FUNCTION: DELETE AN EXPENSE
  // ============================================
  function deleteExpense(id) {
    // Ask user to confirm before deleting
    if (confirm("Are you sure you want to delete this expense?")) {
      // Remove expense from array
      expenses = expenses.filter((expense) => expense.id !== id);
      
      // Save and update display
      saveExpenses();
      renderExpenses();
      updateStatistics();
    }
  }

  // ============================================
  // FUNCTION: EDIT AN EXPENSE
  // ============================================
  function editExpense(id) {
    // Find the expense we want to edit
    const expense = expenses.find((exp) => exp.id === id);
    
    if (expense) {
      // Fill the form with the expense's current values
      expenseNameInput.value = expense.name;
      expenseAmountInput.value = expense.amount;
      expenseCategoryInput.value = expense.category;
      expenseDateInput.value = expense.date;

      // Remove the expense from the list (we'll add it back when form is submitted)
      expenses = expenses.filter((exp) => exp.id !== id);
      saveExpenses();
      renderExpenses();
      updateStatistics();

      // Scroll to the form so user can see it
      expenseForm.scrollIntoView({ behavior: "smooth" });
      expenseNameInput.focus();
    }
  }

  // ============================================
  // FUNCTION: RENDER ALL EXPENSES TO THE PAGE
  // ============================================
  function renderExpenses() {
    // Clear the current list
    expenseList.innerHTML = "";

    // Get search term and filter category
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    // Filter expenses based on search and category
    let filteredExpenses = expenses.filter((expense) => {
      const matchesSearch = expense.name.toLowerCase().includes(searchTerm);
      const matchesCategory = selectedCategory === "all" || expense.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    // Sort expenses by date (newest first)
    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Show empty state if no expenses
    if (filteredExpenses.length === 0) {
      emptyState.classList.add("show");
    } else {
      emptyState.classList.remove("show");
    }

    // Create HTML for each expense and add it to the list
    filteredExpenses.forEach((expense) => {
      const li = createExpenseElement(expense);
      expenseList.appendChild(li);
    });
  }

  // ============================================
  // FUNCTION: CREATE HTML ELEMENT FOR AN EXPENSE
  // ============================================
  function createExpenseElement(expense) {
    // Create the list item element
    const li = document.createElement("li");
    li.className = "expense-item";
    li.setAttribute("data-category", expense.category);

    // Format the date to be readable (e.g., "Jan 15, 2024")
    const formattedDate = formatDate(expense.date);

    // Get category display name
    const categoryNames = {
      food: "🍔 Food & Dining",
      transport: "🚗 Transportation",
      shopping: "🛍️ Shopping",
      bills: "💳 Bills & Utilities",
      entertainment: "🎬 Entertainment",
      health: "🏥 Health & Fitness",
      education: "📚 Education",
      other: "📦 Other"
    };

    // Create the HTML content for this expense
    li.innerHTML = `
      <div class="expense-info">
        <div class="expense-name">${escapeHtml(expense.name)}</div>
        <div class="expense-details">
          <span class="expense-category">${categoryNames[expense.category] || expense.category}</span>
          <span>📅 ${formattedDate}</span>
        </div>
      </div>
      <div class="expense-amount">$${expense.amount.toFixed(2)}</div>
      <div class="expense-actions">
        <button class="btn-edit" data-id="${expense.id}">✏️ Edit</button>
        <button class="btn-delete" data-id="${expense.id}">🗑️ Delete</button>
      </div>
    `;

    return li;
  }

  // ============================================
  // FUNCTION: FORMAT DATE TO READABLE STRING
  // ============================================
  function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  }

  // ============================================
  // FUNCTION: UPDATE STATISTICS (Total, Monthly, Count)
  // ============================================
  function updateStatistics() {
    // Calculate total of all expenses
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    totalAmountDisplay.textContent = `$${total.toFixed(2)}`;

    // Calculate total for current month
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthTotal = expenses
      .filter((expense) => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === currentMonth && 
               expenseDate.getFullYear() === currentYear;
      })
      .reduce((sum, expense) => sum + expense.amount, 0);
    monthTotalDisplay.textContent = `$${monthTotal.toFixed(2)}`;

    // Count total number of expenses
    totalItemsDisplay.textContent = expenses.length;
  }

  // ============================================
  // FUNCTION: SAVE EXPENSES TO LOCAL STORAGE
  // ============================================
  function saveExpenses() {
    // Convert expenses array to JSON string and save in browser
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }

  // ============================================
  // FUNCTION: ESCAPE HTML TO PREVENT XSS ATTACKS
  // ============================================
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
});
