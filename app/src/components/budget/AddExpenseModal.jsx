import React, { useState, useEffect, useRef } from "react";
import "../../styles/addExpenseModal.css";
import { expenseMaster } from "../../data/expenseMaster";
import { getPersons } from "../../services/personService";
import ManagePersonsModal from "./ManagePersonsModal";
import PersonPicker from "./PersonPicker";
/* ===============================
   DEFAULT VALUES (PROTECTED)
=============================== */
const DEFAULT_PAYMENT_MODES = [
  "UPI",
  "Cash",
  "Credit Card",
  "Debit Card",
  "Net Banking",
  "Bank Transfer",
  "Cheque",
  "Wallet"
];
export default function AddExpenseModal({ onClose, onSave, editData = null }) {
  const [paymentModeOpen, setPaymentModeOpen] = useState(false);
  const [paymentModeDraft, setPaymentModeDraft] = useState("");
  const today = new Date().toISOString().split("T")[0];
  const spentOnRef = useRef(null);

  /* ===============================
     STATE
  =============================== */

const [form, setForm] = useState({
  date: editData?.date?.split("T")[0] || today,
  spentOn: editData?.description || "",
  category: editData?.category || "Others",
  nature: editData?.nature || "",   // ÃƒÂ°Ã…Â¸Ã¢â‚¬ÂÃ‚Â¥ ADD THIS
  paidBy: editData?.paidBy || "",
  paymentMode: editData?.paymentMode || "UPI",
  amount: editData?.amount || ""
});
const [persons, setPersons] = useState([]);
const [showManage, setShowManage] = useState(false);
const [suggestions, setSuggestions] = useState([]);
const [highlightIndex, setHighlightIndex] = useState(-1);
const categories = [...new Set(expenseMaster.map(item => item.category))].sort();


    useEffect(() => {
  const fetchPersons = async () => {
    const data = await getPersons();
    setPersons(data);
  };

  fetchPersons();
}, []);

  const update = (k, v) => setForm(p => ({ ...p, [k]: v }));

  

  /* =====================
     Spent On handlers
  ====================== */
const handleSpentOnChange = (value) => {
  update("spentOn", value);
  setHighlightIndex(-1);

  if (!value.trim()) {
    setSuggestions([]);
    return;
  }

  const filtered = expenseMaster
  .filter(item =>
    item.label.toLowerCase().includes(value.toLowerCase())
  )
  .slice(0,8);

  setSuggestions(filtered);

  const match = expenseMaster.find(
    item => item.label.toLowerCase() === value.toLowerCase()
  );

  if (match) {
  update("category", match.category);
  update("nature", match.nature);   // ÃƒÂ°Ã…Â¸Ã¢â‚¬ÂÃ‚Â¥ ADD THIS
}
};

const handleKeyDown = (e) => {
  if (!suggestions.length) return;

  if (e.key === "ArrowDown") {
  e.preventDefault();
  setHighlightIndex(prev =>
    prev === -1 ? 0 : (prev < suggestions.length - 1 ? prev + 1 : 0)
  );
}

  if (e.key === "ArrowUp") {
    e.preventDefault();
    setHighlightIndex(prev =>
      prev > 0 ? prev - 1 : suggestions.length - 1
    );
  }

  if (e.key === "Enter") {
    if (highlightIndex >= 0) {
      const selected = suggestions[highlightIndex];

      update("spentOn", selected.label);
      update("category", selected.category);
      update("nature", selected.nature);

      setSuggestions([]);
      setHighlightIndex(-1);
    }
  }
};

  /* =====================
     Save Expense (BACKEND)
  ====================== */
  const handleSaveExpense = () => {
  if (!form.amount || Number(form.amount) <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  if (!form.spentOn.trim()) {
    alert("Please enter Spent On");
    return;
  }

  onSave({
  id: editData?._id || editData?.id,
  description: form.spentOn,
  amount: Number(form.amount),
  category: form.category,
nature: form.nature,   // ÃƒÂ°Ã…Â¸Ã¢â‚¬ÂÃ‚Â¥ ADD THIS
  paidBy: form.paidBy,
  paymentMode: form.paymentMode,
  date: form.date
});

  onClose();
};


  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card add-expense-modal"
        onClick={e => e.stopPropagation()}
      >
        <div className="expense-modal-header">
  <div className="expense-header-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H17a3 3 0 0 1 3 3v15H6.5A2.5 2.5 0 0 1 4 18.5v-13Z" stroke="currentColor" strokeWidth="1.7"/>
      <path d="M8 8h8M8 12h5M8 16h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
    </svg>
  </div>
  <div className="expense-header-copy">
    <h3>{editData ? "Edit Expense" : "Add Expense"}</h3>
    <p>Keep your spending organized</p>
  </div>
  <button type="button" className="expense-header-close" onClick={onClose} aria-label="Close">
    <svg viewBox="0 0 24 24" fill="none">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  </button>
</div>

        <div className="modal-body">
                    <div className="row two">
            <div className="field">
              <label htmlFor="expense-date">Date</label>
              <div className="expense-date-control">
                <input
                  id="expense-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => update("date", e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="expense-amount">Amount (₹)</label>
              <input
                id="expense-amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter amount"
                value={form.amount}
                onChange={(e) => update("amount", e.target.value)}
              />
            </div>
          </div>

          <div className="field spent-on-field">
            <label htmlFor="expense-spent-on">Spent On</label>
            <input
              ref={spentOnRef}
              id="expense-spent-on"
              type="text"
              placeholder="What did you spend on?"
              value={form.spentOn}
              autoComplete="off"
              onChange={(e) => handleSpentOnChange(e.target.value)}
              onKeyDown={handleKeyDown}
            />

            {suggestions.length > 0 && (
              <div className="suggestion-box">
                {suggestions.map((item, index) => (
                  <div
                    key={`${item.label}-${index}`}
                    className={`suggestion-item ${
                      highlightIndex === index ? "active-item" : ""
                    }`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      update("spentOn", item.label);
                      update("category", item.category);
                      update("nature", item.nature);
                      setSuggestions([]);
                      setHighlightIndex(-1);
                    }}
                  >
                    {item.label}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="row two">
            <div className="field">
              <label htmlFor="expense-category">Expense Category</label>
              <input
                id="expense-category"
                type="text"
                value={form.category}
                readOnly
                aria-readonly="true"
              />
            </div>

            <div className="field">
              <label htmlFor="expense-nature">Expense Type</label>
              <input
                id="expense-nature"
                type="text"
                value={form.nature}
                readOnly
                aria-readonly="true"
                placeholder="Auto-filled from Spent On"
              />
            </div>
          </div>
<div className="row two expense-person-payment-row">
            <div className="field">
  <PersonPicker
    label="Paid By"
    value={form.paidBy}
    persons={persons}
    onChange={(value) => update("paidBy", value)}
    onManage={() => setShowManage(true)}
  />
</div>

<div className="field expense-payment-mode-field">
  <label className="expense-payment-mode-label">Payment Mode</label>

  <button
    type="button"
    className="person-picker-trigger"
    aria-haspopup="dialog"
    aria-expanded={paymentModeOpen}
    onClick={() => {
      setPaymentModeDraft(form.paymentMode || DEFAULT_PAYMENT_MODES[0]);
      setPaymentModeOpen(true);
    }}
  >
    <span>
      {form.paymentMode || "Select Payment Mode"}
    </span>
    <span className="person-picker-chevron">⌄</span>
  </button>

  {paymentModeOpen && (
    <div
      className="person-picker-overlay"
      onClick={() => setPaymentModeOpen(false)}
    >
      <div
        className="person-picker-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Select Payment Mode"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="person-picker-header">
          <div>
            <h3>Select Payment Mode</h3>
            <p>Choose how this expense was paid</p>
          </div>

          <button
            type="button"
            className="person-picker-close"
            aria-label="Close payment mode selector"
            onClick={() => setPaymentModeOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="person-picker-options">
          {DEFAULT_PAYMENT_MODES.map((mode) => {
            const isSelected = paymentModeDraft === mode;

            return (
              <button
                type="button"
                key={mode}
                className={`person-picker-option ${
                  isSelected ? "selected" : ""
                }`}
                aria-pressed={isSelected}
                onClick={() => setPaymentModeDraft(mode)}
              >
                <span className="person-picker-avatar">
                  {mode === "UPI" ? "₹" :
                   mode === "Cash" ? "C" :
                   mode === "Credit Card" ? "CC" :
                   mode === "Debit Card" ? "DC" :
                   mode === "Net Banking" ? "NB" :
                   mode === "Bank Transfer" ? "BT" :
                   mode === "Cheque" ? "CH" : "W"}
                </span>

                <span className="person-picker-option-name">
                  {mode}
                </span>

                <span className="person-picker-radio">
                  {isSelected ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>

        <div className="person-picker-footer">
          <button
            type="button"
            className="person-picker-done"
            onClick={() => {
              update("paymentMode", paymentModeDraft);
              setPaymentModeOpen(false);
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )}
</div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>

          <button
  className="btn primary"
  onClick={handleSaveExpense}
>
  {editData ? "Update Expense" : "Save Expense"}
</button>

        </div>

        {showManage && (
  <ManagePersonsModal
    onClose={async () => {
      setShowManage(false);
      const data = await getPersons();
      setPersons(data);
    }}
  />
)}
      </div>
    </div>
  );
}





