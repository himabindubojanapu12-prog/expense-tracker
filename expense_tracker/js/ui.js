import { calculateTotalExpense,totalBalance,calculateTotalIncome } from "./calc.js";
const totalBalanceElement=document.getElementById("total-balance");
const totalIncomeElement=document.getElementById("total-income");
const totalExpenseElement=document.getElementById("total-expense")


export function updateSummaryCard(expenses){
    const totalIncome=calculateTotalIncome(expenses);
    const totalExpense=calculateTotalExpense(expenses);
    const balance=totalBalance(expenses);

    totalBalanceElement.textContent=`₹${balance.toFixed(2)}`;
    totalIncomeElement.textContent=`₹${totalIncome.toFixed(2)}`;
    totalExpenseElement.textContent=`₹${totalExpense.toFixed(2)}`;
}