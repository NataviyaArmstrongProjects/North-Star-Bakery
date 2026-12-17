export const bakeryProducts = [
  { id: "signature-loaf", name: "Signature Loaf" },
  { id: "seeded-hearth", name: "Seeded Hearth" },
  { id: "olive-herb", name: "Olive & Herb" },
  { id: "butter-croissant", name: "Butter Croissant" },
  { id: "seasonal-morning-bun", name: "Seasonal Morning Bun" },
  { id: "jammy-hand-pie", name: "Jammy Hand Pie" },
  { id: "olive-oil-citrus-cake", name: "Olive Oil Citrus Cake" },
  { id: "chocolate-buttermilk-cake", name: "Chocolate Buttermilk Cake" },
];

export const formFieldRules = [
  { id: "name", requiredMessage: "Please enter your name." },
  {
    id: "email",
    requiredMessage: "Please enter your email address.",
    invalidMessage: "Enter an email in the format name@example.com.",
  },
  { id: "request-type", requiredMessage: "Please choose what you need help with." },
];

export const FAVORITES_STORAGE_KEY = "north-star-bakery:favorites:v1";

export function isValidEmail(value) {
  const email = value.trim();
  return /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/iu.test(email);
}

export function validateContactForm(values) {
  const errors = {};

  for (const rule of formFieldRules) {
    const value = String(values[rule.id] ?? "").trim();

    if (!value) {
      errors[rule.id] = rule.requiredMessage;
    } else if (rule.id === "email" && !isValidEmail(value)) {
      errors[rule.id] = rule.invalidMessage;
    }
  }

  return errors;
}

export function restoreFavoriteIds(storage) {
  if (!storage) {
    return {
      ids: [],
      error: "This browser is blocking saved favorites. You can still use favorites during this visit.",
    };
  }

  try {
    const savedValue = storage.getItem(FAVORITES_STORAGE_KEY);
    if (savedValue === null) return { ids: [], error: "" };

    const savedIds = JSON.parse(savedValue);
    if (!Array.isArray(savedIds)) throw new TypeError("Favorites must be stored as a list.");

    const knownIds = new Set(bakeryProducts.map((product) => product.id));
    const ids = [...new Set(savedIds.filter((id) => typeof id === "string" && knownIds.has(id)))];
    return { ids, error: "" };
  } catch {
    return {
      ids: [],
      error: "Saved favorites could not be read. Add a favorite again to replace the saved list.",
    };
  }
}

export function saveFavoriteIds(ids, storage) {
  if (!storage) return false;

  try {
    storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

export function toggleFavoriteId(ids, productId) {
  return ids.includes(productId)
    ? ids.filter((id) => id !== productId)
    : [...ids, productId];
}

function getBrowserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function findProduct(productId) {
  return bakeryProducts.find((product) => product.id === productId);
}

function renderFavoriteButtons(cards, favoriteIds) {
  for (const card of cards) {
    const product = findProduct(card.dataset.productId);
    const button = card.querySelector(".favorite-toggle");
    if (!product || !button) continue;

    const isFavorite = favoriteIds.includes(product.id);
    button.setAttribute("aria-pressed", String(isFavorite));
    button.setAttribute(
      "aria-label",
      isFavorite
        ? `Remove ${product.name} from favorites`
        : `Add ${product.name} to favorites`,
    );
    button.textContent = isFavorite ? "★ Saved" : "☆ Add favorite";
  }
}

function renderFavoritesSummary(favoriteIds, countElement, emptyElement, listElement) {
  countElement.textContent = `${favoriteIds.length} ${favoriteIds.length === 1 ? "favorite" : "favorites"} saved.`;
  emptyElement.hidden = favoriteIds.length > 0;
  listElement.replaceChildren();

  for (const id of favoriteIds) {
    const product = findProduct(id);
    if (!product) continue;

    const item = document.createElement("li");
    item.textContent = product.name;
    listElement.append(item);
  }
}

function initializeFavorites() {
  const cards = [...document.querySelectorAll(".product[data-product-id]")];
  const countElement = document.getElementById("favorites-count");
  const emptyElement = document.getElementById("favorites-empty");
  const listElement = document.getElementById("favorites-list");
  const feedbackElement = document.getElementById("favorites-feedback");
  if (!cards.length || !countElement || !emptyElement || !listElement || !feedbackElement) return;

  const storage = getBrowserStorage();
  const restored = restoreFavoriteIds(storage);
  let favoriteIds = restored.ids;

  for (const card of cards) {
    const product = findProduct(card.dataset.productId);
    if (!product) continue;

    const button = document.createElement("button");
    button.className = "favorite-toggle";
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      favoriteIds = toggleFavoriteId(favoriteIds, product.id);
      renderFavoriteButtons(cards, favoriteIds);
      renderFavoritesSummary(favoriteIds, countElement, emptyElement, listElement);

      const saved = saveFavoriteIds(favoriteIds, storage);
      feedbackElement.textContent = saved
        ? `${product.name} ${favoriteIds.includes(product.id) ? "added to" : "removed from"} favorites.`
        : "Favorites changed on this page, but this browser could not save them for your next visit.";
    });
    card.append(button);
  }

  renderFavoriteButtons(cards, favoriteIds);
  renderFavoritesSummary(favoriteIds, countElement, emptyElement, listElement);
  feedbackElement.textContent = restored.error;
}

function readFormValues(form) {
  return Object.fromEntries(
    formFieldRules.map((rule) => {
      const control = form.elements.namedItem(rule.id);
      return [rule.id, control?.value ?? ""];
    }),
  );
}

function renderFormErrors(form, errors) {
  for (const rule of formFieldRules) {
    const control = form.elements.namedItem(rule.id);
    const errorElement = document.getElementById(`${rule.id}-error`);
    if (!control || !errorElement) continue;

    const message = errors[rule.id] ?? "";
    control.setAttribute("aria-invalid", String(Boolean(message)));
    errorElement.textContent = message;
  }
}

function initializeContactForm() {
  const form = document.querySelector(".contact-form");
  if (!form) return;

  const statusElement = document.getElementById("form-status");
  if (!statusElement) return;

  form.noValidate = true;
  let hasAttemptedSubmit = false;

  function updateValidationFeedback() {
    const errors = validateContactForm(readFormValues(form));
    renderFormErrors(form, errors);
    statusElement.textContent = Object.keys(errors).length
      ? "Please correct the highlighted fields."
      : "Required fields look good. You can preview the demo form again.";
    return errors;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    hasAttemptedSubmit = true;

    const errors = updateValidationFeedback();
    const firstInvalidRule = formFieldRules.find((rule) => errors[rule.id]);
    if (firstInvalidRule) {
      statusElement.textContent = "Please correct the highlighted fields.";
      form.elements.namedItem(firstInvalidRule.id).focus();
      return;
    }

    statusElement.textContent =
      "Your details passed validation. This demo does not send or save a message or order.";
  });

  for (const rule of formFieldRules) {
    const control = form.elements.namedItem(rule.id);
    const refreshErrorsAfterSubmit = () => {
      if (hasAttemptedSubmit) updateValidationFeedback();
    };
    control?.addEventListener("input", refreshErrorsAfterSubmit);
    control?.addEventListener("change", refreshErrorsAfterSubmit);
  }
}

if (typeof document !== "undefined") {
  initializeFavorites();
  initializeContactForm();
}
