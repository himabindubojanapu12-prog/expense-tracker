const storage_key='expense-tracker';

export function saveExpenses(expenses){
    localStorage.setItem(storage_key,JSON.stringify(expenses));
}

export function loadExpenses(){
    const expenses=localStorage.getItem(storage_key);
    return expenses ? JSON.parse(expenses):[];
}


export function deleteExpenses(index){
    const expenses=loadExpenses();
    expenses.splice(index,1);
    saveExpenses(expenses);
}