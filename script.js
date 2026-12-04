const form = document.querySelector("form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const transactionType = document.getElementById("type");
const addBtn = document.getElementById("add-btn");
const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");
const balance = document.getElementById("balance");
const transactionList = document.getElementById("transaction-list");
const cancelBtn = document.getElementById("cancel-btn");
const searchInput = document.getElementById("search-input");
const transactionCount = document.getElementById("transaction-count");
const clearSearchBtn = document.getElementById("clear-search");
let editIndex = null;
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

form.addEventListener("submit",(event)=>{
    event.preventDefault();
    const description = descriptionInput.value.trim();
    if(description===""){

    alert("Please Add Description!!");
    return;
    }
    const amount = Number(amountInput.value);
    if(amount<=0||Number.isNaN(amount)){
        alert("Please Enter a Valid Amount");
        return;
    }
    const category = categoryInput.value;
    const type = transactionType.value;
    const transaction = {
        description : description,
        amount : amount,
        category : category,
        type : type
    };
    if(editIndex==null){
        transactions.push(transaction);
    }
    else{
         transactions[editIndex] = transaction;
    }
    addBtn.textContent = "Add Entry";
    cancelBtn.style.display = "none";
    saveTransactions();
    filteringTransactions();
    updateDashboard();
    form.reset();
    editIndex = null;
})

function displayTransactions(transactionArray = transactions){
    transactionList.innerHTML = "";
    transactionCount.textContent = transactionArray.length === 0
    ? "No transactions found"
    : transactionArray.length === 1
        ? "Showing 1 transaction"
        : `Showing ${transactionArray.length} transactions`;
    if(transactionArray.length===0){
       const alertMsg = document.createElement("li");
       alertMsg.classList.add("empty-message");
       alertMsg.textContent = "No transactions found.";
       transactionList.appendChild(alertMsg);
        return;
    }

    transactionArray.forEach((transaction,index)=>{
        let newEl = document.createElement("li");
        newEl.classList.add("transaction");
        const details = document.createElement("div");
        details.classList.add("transaction-details");
        const description = document.createElement("h3");
        const amount = document.createElement("p");
        const category = document.createElement("p");
        const type = document.createElement("p");
        description.textContent = transaction.description;
        amount.textContent = `₹${transaction.amount.toFixed(2)}`;
        category.textContent = transaction.category;
        type.textContent = transaction.type;
        newEl.appendChild(details);

        details.appendChild(description);
        details.appendChild(amount);
        details.appendChild(category);
        details.appendChild(type);
        if(transaction.type === "Income"){
            newEl.classList.add("income");
        }
        else{
            newEl.classList.add("expense")
        }
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click",()=>{
            if (confirm("Are you sure you want to delete this transaction?")){
            transactions = transactions.filter(t => t !== transaction);
           saveTransactions();
           filteringTransactions();
           updateDashboard();
            }

        });


        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click",()=>{
            cancelBtn.style.display = "inline-block";
            addBtn.textContent = "Update Entry";
            editIndex = transactions.indexOf(transaction);
            descriptionInput.value = transaction.description;
            amountInput.value = transaction.amount;
            categoryInput.value = transaction.category;
            transactionType.value = transaction.type;
            
        })
        
        newEl.appendChild(editBtn);
        newEl.appendChild(deleteBtn);
        transactionList.appendChild(newEl);
    }
    )
}

cancelBtn.addEventListener("click",()=>{
    form.reset();
    editIndex = null;
    cancelBtn.style.display = "none";
    addBtn.textContent = "Add Entry";
})

clearSearchBtn.addEventListener("click",()=>{
  searchInput.value = "";
  filteringTransactions();
})



function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

const transactionFilter = document.getElementById("transaction-filter");
transactionFilter.addEventListener("change",()=>{
 filteringTransactions();
});

function filteringTransactions(){
    const selectedFilter = transactionFilter.value;
    const searchTerm = searchInput.value.toLowerCase();
    let filteredTransactions;
    if(selectedFilter.toLowerCase()==="all"){
        filteredTransactions = transactions.filter(transaction=>{
            return transaction.description.toLowerCase().includes(searchTerm);
        })
    }
    else if(selectedFilter.toLowerCase()==="income"||selectedFilter.toLowerCase()==="expense") {
     filteredTransactions = transactions.filter(transaction => {
        return transaction.description.toLowerCase().includes(searchTerm) &&
               transaction.type.toLowerCase() === selectedFilter;
    })
}
    else{
             filteredTransactions = transactions.filter(transaction => {
        return transaction.description.toLowerCase().includes(searchTerm) &&
               transaction.category.toLowerCase() === selectedFilter;
    }
)
    }

    displayTransactions(filteredTransactions);
}

searchInput.addEventListener("input", () => {
    filteringTransactions();
});



function updateDashboard() {
const income = transactions
    .filter(transaction => transaction.type === "Income")
    .reduce((total, transaction) => total + transaction.amount, 0);
const expenses = transactions
         .filter(transaction=>transaction.type==="Expense")
         .reduce((total,transaction)=> total + transaction.amount,0);
totalIncome.textContent = `₹${income.toFixed(2)}`;
totalExpenses.textContent = `₹${expenses.toFixed(2)}`;
balance.textContent = `₹${(income - expenses).toFixed(2)}`;
}

filteringTransactions();
updateDashboard();