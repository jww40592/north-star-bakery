"use strict";

// The catalog and saved selections are separate arrays.
const products = [
  { id: "loaf", name: "Signature Loaf" },
  { id: "cookies", name: "Chocolate Chip Cookies" },
  { id: "croissants", name: "Croissants" },
  { id: "cake", name: "Made-to-Order Cake" }
];
const storageKey = "northStarFavorites";
let storageAvailable = true;
let favorites = loadFavorites();

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved)
      ? products.filter(product => saved.includes(product.id)).map(product => product.id)
      : [];
  } catch (error) {
    storageAvailable = false;
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(favorites));
  } catch (error) {
    storageAvailable = false;
  }
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
  } else {
    favorites.push(id);
  }
  saveFavorites();
  renderFavorites();
}

function renderFavorites() {
  const list = document.querySelector("#favorite-list");
  list.replaceChildren();
  products.forEach(product => {
    const selected = favorites.includes(product.id);
    const button = document.querySelector(`#favorite-${product.id}`);
    button.textContent = `${selected ? "Remove" : "Save"} ${product.name}`;
    button.setAttribute("aria-pressed", String(selected));
    if (selected) {
      const item = document.createElement("li");
      item.textContent = product.name;
      list.append(item);
    }
  });
  document.querySelector("#favorite-count").textContent = `Saved favorites (${favorites.length})`;
  document.querySelector("#favorite-empty").hidden = favorites.length > 0;
  document.querySelector("#storage-note").textContent = storageAvailable
    ? "Your list is remembered on this browser."
    : "Browser storage is unavailable. Your list may not survive a refresh.";
}

function setupFavorites() {
  const section = document.querySelector("#favorites");
  if (!section) return;
  const options = document.querySelector("#favorite-options");
  products.forEach(product => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = `favorite-${product.id}`;
    button.addEventListener("click", () => toggleFavorite(product.id));
    options.append(button);
  });
  section.hidden = false;
  renderFavorites();
}

function prefillPreorder(form) {
  if (!favorites.length || form.elements.details.value.trim()) return;
  const names = products.filter(product => favorites.includes(product.id))
    .map(product => product.name);
  form.elements.details.value = names.join(", ");
  form.elements.request.value = "preorder";
  const note = document.querySelector("#prefill-note");
  note.textContent = "Your saved favorites were loaded into the item details. Add quantities or other requests before submitting.";
  note.hidden = false;
}

// Each rule returns an error message or an empty string when valid.
const validationRules = {
  name: field => field.value.trim() ? "" : "Enter your name.",
  email: field => !field.value.trim() ? "Enter your email address."
    : field.validity.typeMismatch ? "Enter a valid email address, such as name@example.com." : "",
  request: field => field.value ? "" : "Choose a request type.",
  pickup: (field, form) => form.elements.request.value === "preorder" && !field.value
    ? "Choose a pickup date for your preorder." : "",
  details: field => field.value.trim().length >= 10 ? "" : "Enter at least 10 characters for item details or your question."
};

function validateField(form, name) {
  const field = form.elements[name];
  const error = document.querySelector(`#${name}-error`);
  const message = validationRules[name](field, form);
  error.textContent = message;
  error.hidden = !message;
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  return !message;
}

function setupForm() {
  const form = document.querySelector("#preorder-form");
  if (!form) return;
  // Let the submit handler show all custom messages, not just a native popup.
  form.noValidate = true;
  prefillPreorder(form);
  const status = document.querySelector("#form-status");
  const fieldNames = Object.keys(validationRules);
  let attempted = false;
  fieldNames.forEach(name => {
    const field = form.elements[name];
    function updateFeedback() {
      status.hidden = true;
      if (!attempted) return;
      validateField(form, name);
      if (name === "request") validateField(form, "pickup");
    }
    field.addEventListener("input", updateFeedback);
    field.addEventListener("change", updateFeedback);
  });
  form.addEventListener("submit", event => {
    event.preventDefault(); // Static demo: never transmit personal data or orders.
    attempted = true;
    const invalid = fieldNames.filter(name => !validateField(form, name));
    status.hidden = false;
    if (invalid.length) {
      status.textContent = "Please correct the highlighted fields. Your entries have been kept.";
      form.elements[invalid[0]].focus();
      return;
    }
    status.textContent = "Your request passed validation. This is a demonstration; no order was sent.";
  });
}

setupFavorites();
setupForm();
