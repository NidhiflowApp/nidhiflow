import apiClient from "./apiClient";



/* ===========================
   ADD INCOME (POST)
=========================== */
export const addIncome = async (incomeData) => {
  const res = await apiClient.post("/income", incomeData);

  return res.data;
};

/* ===========================
   UPDATE INCOME (PUT)
=========================== */
export const updateIncome = async (id, incomeData) => {
  const res = await apiClient.put(`/income/${id}`, incomeData);

  return res.data;
};

/* ===========================
   DELETE INCOME (DELETE)
=========================== */
export const deleteIncome = async (id) => {
  const res = await apiClient.delete(`/income/${id}`);

  return res.data;
};
