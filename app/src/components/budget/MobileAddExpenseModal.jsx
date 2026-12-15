import React from "react";
import AddExpenseModal from "./AddExpenseModal";
import "../../styles/mobileAddExpenseModal.css";

function MobileAddExpenseModal(props) {
  return (
    <div className="mobile-expense-modal-wrapper">
      <AddExpenseModal {...props} />
    </div>
  );
}

export default MobileAddExpenseModal;
