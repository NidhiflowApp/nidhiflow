import apiClient from "./apiClient";


/* =========================
   ADD EXPENSE
========================= */
export const addExpense = async (expenseData) => {
  const res = await apiClient.post("/expenses", expenseData);

  return res.data;
};

/* =========================
   UPDATE EXPENSE
========================= */
export const updateExpense = async (id, expenseData) => {
  const res = await apiClient.put(`/expenses/${id}`, expenseData);

  return res.data;
};

/* =========================
   DELETE EXPENSE
========================= */
export const deleteExpense = async (id) => {
  const res = await apiClient.delete(`/expenses/${id}`);

  return res.data;
};
