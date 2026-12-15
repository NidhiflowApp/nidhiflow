import React, { useState, useEffect, useRef } from "react";
import "../../styles/addIncomeModal.css";
import { incomeMaster } from "../../data/incomeMaster";
import SpentOnDropdown from "../SpentOnDropdown";
import { getPersons } from "../../services/personService";
import ManagePersonsModal from "./ManagePersonsModal";
import PersonPicker from "./PersonPicker";
/* ===============================
   DEFAULT PAYMENT MODES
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

export default function AddIncomeModal({
  onClose,
  onSave,
  editData = null,
    
})
 {
  const today = new Date().toISOString().split("T")[0];
  const receivedFromRef = useRef(null);

  /* ===============================
     STATE
  =============================== */
 

  const paymentModes = DEFAULT_PAYMENT_MODES;
  const [incomePaymentModeOpen, setIncomePaymentModeOpen] = useState(false);
  const [incomePaymentModeDraft, setIncomePaymentModeDraft] = useState("UPI");
  const [persons, setPersons] = useState([]);
  const [showManage, setShowManage] = useState(false);
  useEffect(() => {
  const fetchPersons = async () => {
    const data = await getPersons();
    setPersons(data);
  };

  fetchPersons();
}, []);


 const [form, setForm] = useState({
  date: editData?.date ? editData.date.split("T")[0] : today,
  receivedFrom: editData?.description || "",
  category: editData?.category || "Income",
  receivedBy: editData?.paidBy || "",
  paymentMode: editData?.paymentMode || "UPI",
  amount: editData?.amount || ""
});


  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => (document.body.style.overflow = "auto");
  }, []);

  const update = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  /* ===============================
     AUTOCOMPLETE
  =============================== */
  const handleReceivedFromChange = (value) => {
    update("receivedFrom", value);

    if (!value.trim()) {
      setSuggestions([]);
      setShowDropdown(false);
      update("category", "Income");
      return;
    }

    const filtered = incomeMaster.filter((item) =>
      item.label.toLowerCase().includes(value.toLowerCase())
    );
    console.log("Income suggestions:", filtered);   // temporary debug

    setSuggestions(filtered.slice(0, 6));
    setShowDropdown(filtered.length > 0);
    setActiveIndex(0);
  };

  const selectSuggestion = (item) => {
    update("receivedFrom", item.label);
    update("category", item.category);
    setShowDropdown(false);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    }

    if (e.key === "Enter") {
      e.preventDefault();
      selectSuggestion(suggestions[activeIndex]);
    }

    if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };


  
  /* ===============================
     SAVE
  =============================== */
  const handleSaveIncome = () => {
    if (!form.amount || Number(form.amount) <= 0) {
      alert("Please enter valid amount");
      return;
    }

    if (!form.receivedFrom.trim()) {
      alert("Please enter Received From");
      return;
    }

   onSave({
  id: editData?._id || editData?.id, // important for update
  type: "Income",
  date: form.date,
  description: form.receivedFrom,
  category: form.category,
  paidBy: form.receivedBy,
  paymentMode: form.paymentMode,
  amount: Number(form.amount)
});

    onClose();
  };

  /* ===============================
     UI
  =============================== */
  return (
  <>
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="income-modal-header">
  <div className="income-header-icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="6" width="17" height="13" rx="3" stroke="currentColor" strokeWidth="1.7"/>
      <path d="M3.5 10h17M7 6V4.8A1.8 1.8 0 0 1 8.8 3h9.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
      <circle cx="16.5" cy="14.5" r="1.2" fill="currentColor"/>
    </svg>
  </div>
  <div className="income-header-copy">
    <h3>{editData ? "Edit Income" : "Add Income"}</h3>
    <p>{editData ? "Update your income record" : "Record money received"}</p>
  </div>
  <button type="button" className="income-header-close" aria-label="Close income form" onClick={onClose}>×</button>
</div>

        <div className="modal-body">

          {/* DATE + AMOUNT */}
          <div className="row two">
            <div className="field">
              <label>Date</label>
<div className="income-date-control">
  <input
    type="date"
    value={form.date}
    onChange={(e) => update("date", e.target.value)}
  />
  <svg className="income-calendar-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3.5" y="5" width="17" height="16" rx="2.5" stroke="currentColor" strokeWidth="1.7"/>
    <path d="M7.5 3v4M16.5 3v4M3.5 9.5h17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
    <path d="M8 13h2M14 13h2M8 17h2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
  </svg>
</div>
            </div>

            <div className="field">
              <label>Amount (₹)</label>
              <input
                type="number"
                value={form.amount}
                onChange={(e) =>
                  update("amount", e.target.value)
                }
              />
            </div>
          </div>

          {/* RECEIVED FROM */}
          <div className="field">
            <label>Received From</label>
            <input
              ref={receivedFromRef}
              type="text"
              value={form.receivedFrom}
              onChange={(e) =>
                handleReceivedFromChange(e.target.value)
              }
              onKeyDown={handleKeyDown}
              onFocus={() =>
                form.receivedFrom && setShowDropdown(true)
              }
            />
          </div>

          {/* CATEGORY */}
          <div className="field">
            <label>Category</label>
            <input value={form.category} disabled />
          </div>

          {/* RECEIVED BY + PAYMENT MODE SIDE BY SIDE */}
<div className="row two income-received-payment-row">

  {/* RECEIVED BY */}
<div className="field">
  <div className="income-received-by-picker">
    <PersonPicker
      label="Received By"
      value={form.receivedBy}
      persons={persons}
      onChange={(value) => update("receivedBy", value)}
      onManage={() => setShowManage(true)}
    />
  </div>
</div>

  {/* PAYMENT MODE */}
  <div className="field">
  <label>Payment Mode</label>

  <div className="income-payment-mode">
  <button
    type="button"
    className="person-picker-trigger"
    onClick={() => {
      setIncomePaymentModeDraft(form.paymentMode);
      setIncomePaymentModeOpen(true);
    }}
  >
    <span>{form.paymentMode || "Select Payment Mode"}</span>
    <span className="person-picker-chevron">⌄</span>
  </button>

  {incomePaymentModeOpen && (
    <div className="person-picker-overlay" onClick={() => setIncomePaymentModeOpen(false)}>
      <div
        className="person-picker-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="person-picker-header">
          <h3>Select Payment Mode</h3>
          <button
            type="button"
            className="person-picker-close"
            onClick={() => setIncomePaymentModeOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="person-picker-options">
          {paymentModes.map((mode) => (
            <button
              type="button"
              key={mode}
              className="person-picker-option"
              onClick={() => setIncomePaymentModeDraft(mode)}
            >
              <span className="person-picker-option-name">{mode}</span>
              <span className="person-picker-radio">
                {incomePaymentModeDraft === mode ? "●" : "○"}
              </span>
            </button>
          ))}
        </div>

        <div className="person-picker-footer">
          <button
            type="button"
            className="person-picker-done"
            onClick={() => {
              update("paymentMode", incomePaymentModeDraft);
              setIncomePaymentModeOpen(false);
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

        </div>

        {/* FOOTER */}
        <div className="modal-footer">
          <button
            className="btn ghost"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="btn primary"
            onClick={handleSaveIncome}
          >
            {editData ? "Update Income" : "Save Income"}
          </button>
        </div>

      </div>
    </div>

    {/* AUTOCOMPLETE */}
    {showDropdown && suggestions.length > 0 && (
      <SpentOnDropdown
        anchorRef={receivedFromRef}
        items={suggestions}
        activeIndex={activeIndex}
        onSelect={selectSuggestion}
      />
    )}
{showManage && (
  <ManagePersonsModal
    onClose={async () => {
      setShowManage(false);
      const data = await getPersons();
      setPersons(data);
    }}
  />
)}
    </>
);


}




