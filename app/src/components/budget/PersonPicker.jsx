import React, { useState } from "react";
import "../../styles/personPicker.css";

export default function PersonPicker({
  label,
  value,
  persons = [],
  onChange,
  onManage,
}) {
  const [open, setOpen] = useState(false);

  const selected = persons.find((person) => person.name === value);

  return (
    <div className="field person-picker-field">
      <div className="person-picker-label">
        <span>{label}</span>
        <button
          type="button"
          className="person-picker-manage"
          onClick={() => onManage?.()}
          aria-label="Manage persons"
        >
          +
        </button>
      </div>

      <button
        type="button"
        className="person-picker-trigger"
        onClick={() => setOpen(true)}
      >
        <span className={selected ? "" : "person-picker-placeholder"}>
          {selected ? selected.name : "Select Person"}
        </span>
        <span className="person-picker-chevron">⌄</span>
      </button>

      {open && (
        <div
          className="person-picker-overlay"
          onClick={() => setOpen(false)}
        >
          <div
            className="person-picker-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="person-picker-header">
              <div>
                <h3>Select Person</h3>
                <p>Choose who this transaction belongs to</p>
              </div>
              <button
                type="button"
                className="person-picker-close"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="person-picker-options">

              {persons.map((person) => {
                const isSelected = value === person.name;

                return (
                  <button
                    type="button"
                    key={person._id}
                    className={`person-picker-option ${
                      isSelected ? "selected" : ""
                    }`}
                    onClick={() => {
                      onChange(person.name);
                      setOpen(false);
                    }}
                  >
                    <span className="person-picker-avatar">
                      {person.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="person-picker-option-name">
                      {person.name}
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
                onClick={() => setOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


