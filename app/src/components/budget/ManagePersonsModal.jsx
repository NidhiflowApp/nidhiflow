import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { getPersons } from "../../services/personService";
import apiClient from "../../services/apiClient";
import "../../styles/managePersonsModal.css";

export default function ManagePersonsModal({ onClose }) {
  const [persons, setPersons] = useState([]);
  const [newPerson, setNewPerson] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPersons = useCallback(async () => {
    try {
      const data = await getPersons();
      setPersons(Array.isArray(data) ? data : []);
    } catch {
      setError("Unable to load persons. Please try again.");
    }
  }, []);

  useEffect(() => {
    fetchPersons();
  }, [fetchPersons]);

  const handleAdd = async (event) => {
    event?.preventDefault();

    const name = newPerson.trim();
    if (!name) {
      setError("Please enter a name.");
      return;
    }

    if (persons.some((person) =>
      String(person.name || "").trim().toLowerCase() === name.toLowerCase()
    )) {
      setError("This person already exists.");
      return;
    }
    if (persons.length >= 6) {
      setError("Maximum 6 persons allowed.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await apiClient.post("/persons", { name });
      setNewPerson("");
      await fetchPersons();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add person.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setError("");

    try {
      await apiClient.delete(`/persons/${id}`);
      await fetchPersons();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete person.");
    }
  };

  return createPortal(
    <div className="mp-overlay" onClick={onClose}>
      <section
        className="mp-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mp-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="mp-header">
          <div>
            <h2 id="mp-title">Manage Persons</h2>
            <p>Your personal list</p>
          </div>
          <span className="mp-count">{persons.length} <small>/ 6</small></span>
        </header>

        {persons.length >= 6 && (
          <p className="mp-limit-message" role="status">
            Maximum 6 persons reached. Delete a person to add another.
          </p>
        )}
        <form className="mp-add-form" onSubmit={handleAdd}>
          <input
            type="text"
            aria-label="Person name"
            placeholder="Enter person name"
            value={newPerson}
            maxLength={60}
            onChange={(event) => {
              setNewPerson(event.target.value);
              if (error) setError("");
            }}
          />
          <button
            type="submit"
            className="mp-add-button"
            disabled={loading || persons.length >= 6}
          >
            {loading ? "Adding..." : "+ Add"}
          </button>
        </form>

        {error && <div className="mp-error" role="alert">{error}</div>}

        <div className="mp-list-heading">
          <span>PERSONS</span>
          <span>{persons.length} added</span>
        </div>

        <div className="mp-list" aria-label="Persons list">
          {persons.length === 0 ? (
            <div className="mp-empty">
              <span className="mp-empty-icon">â™™</span>
              <strong>No persons added yet</strong>
              <p>Add someone to get started.</p>
            </div>
          ) : (
            persons.map((person) => (
              <div className="mp-person-row" key={person._id}>
                <div className="mp-person-avatar">
                  {(person.name || "?").trim().charAt(0).toUpperCase()}
                </div>
                <span className="mp-person-name">{person.name}</span>
                <button
                  type="button"
                  className="mp-delete-button"
                  aria-label={`Delete ${person.name}`}
                  onClick={() => handleDelete(person._id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>

        <footer className="mp-footer">
          <button type="button" className="mp-close-button" onClick={onClose}>
            Close
          </button>
        </footer>
      </section>
    </div>,
    document.body
  );
}


