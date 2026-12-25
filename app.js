import { loadConfig, saveConfig, isCloudConfigured } from "./config.js";
import {
  CATEGORIES,
  AISLES,
  formatQuantity,
  aggregateGroceryItems,
  formatGroceryListText,
} from "./sample-data.js";
import {
  fetchRecipes,
  saveRecipe,
  deleteRecipe,
  uploadRecipePhoto,
  extractRecipeWithAI,
  fetchGroceryList,
  saveGroceryList,
  verifyPasscode,
} from "./api.js";

// ---------- App State ----------
const state = {
  recipes: [],
  grocery: { selected_recipe_ids: [], items: [] },
  activeCategory: "All",
  searchQuery: "",
  activeDetailId: null,
  captureMode: "image",
  pendingAiFiles: [],
  formPhotos: [],
};

// ---------- Helpers ----------
const $ = (id) => document.getElementById(id);

let toastTimer;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function updateSyncPill() {
  const cloud = isCloudConfigured();
  const pill = $("syncPill");
  const label = $("syncLabel");
  pill.classList.toggle("cloud", cloud);
  label.textContent = cloud ? "Live Sync" : "Demo";
}

// ---------- Navigation ----------
function switchTab(tabId) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  $(tabId).classList.add("active");
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- Render Menu ----------
function renderCategories() {
  const rail = $("categoryRail");
  rail.innerHTML = CATEGORIES.map(
    (cat) =>
      `<button class="cat-pill ${state.activeCategory === cat ? "active" : ""}" data-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
  ).join("");
  rail.querySelectorAll(".cat-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCategory = btn.dataset.cat;
      renderCategories();
      renderRecipes();
    });
  });
}

function renderRecipes() {
  const grid = $("recipeGrid");
  const q = state.searchQuery.trim().toLowerCase();
  const selectedSet = new Set(state.grocery.selected_recipe_ids || []);

  const filtered = state.recipes.filter((r) => {
    if (state.activeCategory !== "All" && r.category !== state.activeCategory) return false;
    if (!q) return true;
    const hay = `${r.title} ${r.category} ${(r.flavor_highlights || []).join(" ")}`.toLowerCase();
    return hay.includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
      <h3>No dishes found</h3>
      <p>Try another category or tap <strong>Add Recipe</strong> to capture a new dish.</p>
    </div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((r) => {
      const inBag = selectedSet.has(r.id);
      const hero = r.photos?.[0] || "";
      const flavors = (r.flavor_highlights || []).join(" · ");
      const totalMins = (r.prep_time_mins || 0) + (r.cook_time_mins || 0);
      return `
        <article class="recipe-card ${inBag ? "in-bag" : ""}" data-id="${escapeHtml(r.id)}">
          <div class="card-media">
            ${hero ? `<img src="${escapeHtml(hero)}" alt="${escapeHtml(r.title)}" loading="lazy" />` : ""}
            <div class="card-media-gradient"></div>
            <span class="card-cat-badge">${escapeHtml(r.category)}</span>
            <button class="card-bag-btn ${inBag ? "active" : ""}" data-bag-id="${escapeHtml(r.id)}" title="${inBag ? "Remove from grocery list" : "Add to grocery list"}">
              ${inBag ? "✓" : "+"}
            </button>
          </div>
          <div class="card-body">
            <h2 class="card-title">${escapeHtml(r.title)}</h2>
            <p class="card-flavors">${escapeHtml(flavors || "Homemade house specialty")}</p>
            <div class="card-meta">
              ${totalMins ? `<span>${totalMins} min</span>` : ""}
              ${r.servings ? `<span>Serves ${r.servings}</span>` : ""}
              <span>${(r.ingredients || []).length} ingredients</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll(".recipe-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      const bagBtn = e.target.closest(".card-bag-btn");
      if (bagBtn) {
        e.stopPropagation();
        toggleRecipeInGrocery(bagBtn.dataset.bagId);
        return;
      }
      openDetailModal(card.dataset.id);
    });
  });
}

// ---------- Recipe Detail Modal ----------
function openDetailModal(recipeId) {
  const recipe = state.recipes.find((r) => r.id === recipeId);
  if (!recipe) return;
  state.activeDetailId = recipeId;

  const photos = recipe.photos?.length ? recipe.photos : [];
  $("detailHeroImg").src = photos[0] || "";
  $("detailHeroImg").style.display = photos[0] ? "block" : "none";

  const thumbs = $("detailPhotoThumbs");
  if (photos.length > 1) {
    thumbs.innerHTML = photos
      .map(
        (p) => `<div class="photo-thumb" style="cursor:pointer;" data-src="${escapeHtml(p)}"><img src="${escapeHtml(p)}" alt="" /></div>`
      )
      .join("");
    thumbs.querySelectorAll(".photo-thumb").forEach((el) => {
      el.addEventListener("click", () => ($("detailHeroImg").src = el.dataset.src));
    });
  } else {
    thumbs.innerHTML = "";
  }

  $("detailCategory").textContent = recipe.category;
  $("detailTitle").textContent = recipe.title;
  $("detailHighlights").textContent = (recipe.flavor_highlights || []).join(" · ");

  const metaParts = [];
  if (recipe.prep_time_mins) metaParts.push(`Prep ${recipe.prep_time_mins}m`);
  if (recipe.cook_time_mins) metaParts.push(`Cook ${recipe.cook_time_mins}m`);
  if (recipe.servings) metaParts.push(`Serves ${recipe.servings}`);
  if (recipe.source_note) metaParts.push(recipe.source_note);
  $("detailMeta").innerHTML = metaParts.map((m) => `<span>${escapeHtml(m)}</span>`).join("");

  updateDetailBagButton();

  $("detailIngredients").innerHTML = (recipe.ingredients || [])
    .map((ing) => {
      const qty = [formatQuantity(ing.quantity), ing.unit].filter(Boolean).join(" ");
      const note = ing.note ? ` <span style="color:var(--text-muted)">(${escapeHtml(ing.note)})</span>` : "";
      return `<li><span>${escapeHtml(ing.name)}${note}</span><strong style="color:var(--gold-bright);white-space:nowrap;">${escapeHtml(qty)}</strong></li>`;
    })
    .join("");

  $("detailInstructions").innerHTML = (recipe.instructions || [])
    .map(
      (step, i) => `<li><span class="step-num">${i + 1}</span><span>${escapeHtml(step)}</span></li>`
    )
    .join("");

  $("detailModal").classList.add("open");
}

function updateDetailBagButton() {
  const inBag = (state.grocery.selected_recipe_ids || []).includes(state.activeDetailId);
  const btn = $("detailBagBtn");
  btn.textContent = inBag ? "✓ In Grocery List" : "+ Add to Grocery List";
}

function closeDetailModal() {
  $("detailModal").classList.remove("open");
  state.activeDetailId = null;
}

// ---------- Grocery List ----------
async function toggleRecipeInGrocery(recipeId) {
  const cur = new Set(state.grocery.selected_recipe_ids || []);
  let added = false;
  if (cur.has(recipeId)) {
    cur.delete(recipeId);
  } else {
    cur.add(recipeId);
    added = true;
  }
  const selectedIds = [...cur];
  const items = aggregateGroceryItems(state.recipes, selectedIds, state.grocery.items || []);
  state.grocery = { ...state.grocery, selected_recipe_ids: selectedIds, items };
  renderRecipes();
  renderGrocery();
  if (state.activeDetailId === recipeId) updateDetailBagButton();
  showToast(added ? "Added to Grocery List" : "Removed from Grocery List");
  try {
    await saveGroceryList(selectedIds, items);
  } catch (err) {
    showToast(err.message);
  }
}

function renderGrocery() {
  const items = state.grocery.items || [];
  const selectedIds = state.grocery.selected_recipe_ids || [];
  const selectedRecipes = state.recipes.filter((r) => selectedIds.includes(r.id));

  const uncheckedCount = items.filter((i) => !i.checked).length;
  const badge = $("groceryNavBadge");
  badge.textContent = String(uncheckedCount);
  badge.classList.toggle("hidden", uncheckedCount === 0);

  const doneCount = items.length - uncheckedCount;
  $("groceryProgress").textContent = items.length
    ? `${doneCount} of ${items.length} checked`
    : "0 items";

  const mealsRow = $("groceryMealsRow");
  mealsRow.innerHTML = selectedRecipes.length
    ? selectedRecipes
        .map(
          (r) => `<span class="meal-chip">${escapeHtml(r.title)} <button data-remove-meal="${escapeHtml(r.id)}" aria-label="Remove">×</button></span>`
        )
        .join("")
    : `<span style="font-size:12px;color:var(--text-muted);">Tap <strong>+</strong> on any dish in the Menu (or on your TCL TV) to build your list.</span>`;

  mealsRow.querySelectorAll("[data-remove-meal]").forEach((btn) => {
    btn.addEventListener("click", () => toggleRecipeInGrocery(btn.dataset.removeMeal));
  });

  const container = $("groceryItemsContainer");
  if (items.length === 0) {
    container.innerHTML = `<div class="empty-state">
      <h3>Your grocery bag is empty</h3>
      <p>Select meals from the Menu or add quick items above.</p>
    </div>`;
    return;
  }

  const grouped = new Map();
  for (const item of items) {
    const aisle = item.aisle || "Other";
    if (!grouped.has(aisle)) grouped.set(aisle, []);
    grouped.get(aisle).push(item);
  }

  let html = "";
  for (const aisle of AISLES) {
    const group = grouped.get(aisle);
    if (!group || group.length === 0) continue;
    html += `<div class="aisle-group">
      <div class="aisle-title">${escapeHtml(aisle)}</div>
      ${group
        .map((item) => {
          const qty = [formatQuantity(item.quantity), item.unit].filter(Boolean).join(" ");
          const from = (item.from_recipes || []).join(", ");
          return `<div class="grocery-item ${item.checked ? "checked" : ""}" data-item-id="${escapeHtml(item.id)}">
            <div class="check-circle">${item.checked ? "✓" : ""}</div>
            <div class="grocery-item-main">
              <div class="grocery-item-name">
                ${qty ? `<span class="grocery-item-qty">${escapeHtml(qty)}</span>` : ""}${escapeHtml(item.name)}
              </div>
              ${from ? `<div class="grocery-item-from">${escapeHtml(from)}</div>` : ""}
            </div>
          </div>`;
        })
        .join("")}
    </div>`;
  }
  container.innerHTML = html;

  container.querySelectorAll(".grocery-item").forEach((el) => {
    el.addEventListener("click", async () => {
      const id = el.dataset.itemId;
      const nextItems = state.grocery.items.map((i) =>
        i.id === id ? { ...i, checked: !i.checked } : i
      );
      state.grocery.items = nextItems;
      renderGrocery();
      try {
        await saveGroceryList(state.grocery.selected_recipe_ids, nextItems);
      } catch (err) {
        showToast(err.message);
      }
    });
  });
}

// ---------- Add / Edit Form ----------
function renderFormPhotos() {
  const strip = $("formPhotoStrip");
  strip.innerHTML = state.formPhotos
    .map(
      (url, idx) => `<div class="photo-thumb">
        <img src="${escapeHtml(url)}" alt="Dish photo" />
        <button type="button" class="photo-remove" data-photo-idx="${idx}">✕</button>
      </div>`
    )
    .join("");
  strip.querySelectorAll(".photo-remove").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.formPhotos.splice(Number(btn.dataset.photoIdx), 1);
      renderFormPhotos();
    });
  });
}

function populateForm(recipe) {
  $("editRecipeId").value = recipe.id || "";
  $("addViewHeading").textContent = recipe.id ? "Edit Dish" : "Add to the Menu";
  $("fTitle").value = recipe.title || "";
  $("fCategory").value = recipe.category || "Mains";
  $("fHighlights").value = (recipe.flavor_highlights || []).join(", ");
  $("fPrep").value = recipe.prep_time_mins ?? "";
  $("fCook").value = recipe.cook_time_mins ?? "";
  $("fServings").value = recipe.servings ?? "";
  $("fSource").value = recipe.source_note || "";

  $("fIngredients").value = (recipe.ingredients || [])
    .map((ing) => {
      const left = [ing.quantity ?? "", ing.unit || "", ing.name || ""].filter((x) => x !== "").join(" ");
      const note = ing.note ? ` (${ing.note})` : "";
      return `${left}${note} | ${ing.aisle || "Other"}`;
    })
    .join("\n");

  $("fInstructions").value = (recipe.instructions || []).join("\n");
  state.formPhotos = [...(recipe.photos || [])];
  if (recipe.suggested_photo && !state.formPhotos.includes(recipe.suggested_photo)) {
    state.formPhotos.push(recipe.suggested_photo);
  }
  renderFormPhotos();
}

function renderAiImages() {
  const strip = $("aiImageStrip");
  if (!strip) return;
  if (state.pendingAiFiles.length === 0) {
    strip.innerHTML = "";
    $("aiImageLabel").textContent = "Tap to pick 1 or more screenshots / recipe photos";
    return;
  }
  $("aiImageLabel").textContent = `${state.pendingAiFiles.length} screenshot${state.pendingAiFiles.length > 1 ? "s" : ""} selected (tap to add more)`;
  strip.innerHTML = state.pendingAiFiles
    .map(
      (item, idx) => `<div class="photo-thumb">
        <img src="${escapeHtml(item.previewUrl)}" alt="Recipe screenshot ${idx + 1}" />
        <button type="button" class="photo-remove" data-ai-idx="${idx}">✕</button>
      </div>`
    )
    .join("");
  strip.querySelectorAll("[data-ai-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.aiIdx);
      const [removed] = state.pendingAiFiles.splice(idx, 1);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      renderAiImages();
    });
  });
}

function resetForm() {
  $("recipeForm").reset();
  $("editRecipeId").value = "";
  $("addViewHeading").textContent = "Add to the Menu";
  state.formPhotos = [];
  state.pendingAiFiles.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl));
  state.pendingAiFiles = [];
  renderAiImages();
  renderFormPhotos();
}

function parseIngredientsTextarea(raw) {
  return raw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [mainPart, aislePart] = line.split("|").map((s) => s.trim());
      const aisle = AISLES.includes(aislePart) ? aislePart : "Other";
      const match = mainPart.match(/^(\d+(?:\.\d+)?)\s+([a-zA-Z]+)?\s*(.*)$/);
      if (match) {
        const qty = parseFloat(match[1]);
        const maybeUnit = match[2] || "";
        const rest = match[3] || "";
        const knownUnits = new Set(["cup", "cups", "tbsp", "tsp", "lb", "lbs", "oz", "g", "kg", "ml", "l", "clove", "cloves", "slice", "slices", "sprig", "sprigs", "bunch", "bunches", "can", "cans", "pinch", "dash", "dashes", "leaves", "steaks"]);
        if (rest && knownUnits.has(maybeUnit.toLowerCase())) {
          return { name: rest, quantity: qty, unit: maybeUnit, note: "", aisle };
        }
        return { name: [maybeUnit, rest].filter(Boolean).join(" "), quantity: qty, unit: "", note: "", aisle };
      }
      return { name: mainPart, quantity: null, unit: "", note: "", aisle };
    });
}

// ---------- Wire Events & Boot ----------
async function refreshAll() {
  updateSyncPill();
  try {
    const { recipes } = await fetchRecipes();
    state.recipes = recipes;
    state.grocery = await fetchGroceryList();
  } catch (err) {
    showToast(err.message);
  }
  renderCategories();
  renderRecipes();
  renderGrocery();
}

function initEvents() {
  // Populate category dropdown
  $("fCategory").innerHTML = CATEGORIES.filter((c) => c !== "All")
    .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
    .join("");

  // Bottom nav
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Search
  $("searchInput").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderRecipes();
  });

  // Detail modal
  $("closeDetailBtn").addEventListener("click", closeDetailModal);
  $("detailModal").addEventListener("click", (e) => {
    if (e.target === $("detailModal")) closeDetailModal();
  });
  $("detailBagBtn").addEventListener("click", () => {
    if (state.activeDetailId) toggleRecipeInGrocery(state.activeDetailId);
  });
  $("detailEditBtn").addEventListener("click", () => {
    const r = state.recipes.find((x) => x.id === state.activeDetailId);
    if (!r) return;
    closeDetailModal();
    populateForm(r);
    switchTab("viewAdd");
  });
  $("detailDeleteBtn").addEventListener("click", async () => {
    const id = state.activeDetailId;
    if (!id || !confirm("Delete this dish from A & J's Kitchen?")) return;
    try {
      await deleteRecipe(id);
      closeDetailModal();
      await refreshAll();
      showToast("Dish removed");
    } catch (err) {
      showToast(err.message);
    }
  });

  // Capture tabs
  document.querySelectorAll(".capture-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.captureMode = btn.dataset.capture;
      document.querySelectorAll(".capture-tab").forEach((b) => b.classList.toggle("active", b === btn));
      $("captureImagePane").classList.toggle("hidden", state.captureMode !== "image");
      $("captureTextPane").classList.toggle("hidden", state.captureMode !== "text");
      $("captureUrlPane").classList.toggle("hidden", state.captureMode !== "url");
    });
  });

  $("aiImageInput").addEventListener("change", (e) => {
    const picked = [...(e.target.files || [])];
    for (const file of picked) {
      state.pendingAiFiles.push({ file, previewUrl: URL.createObjectURL(file) });
    }
    e.target.value = "";
    renderAiImages();
  });

  $("runAiExtractBtn").addEventListener("click", async () => {
    const btn = $("runAiExtractBtn");
    btn.disabled = true;
    btn.textContent = "Extracting recipe...";
    try {
      const extracted = await extractRecipeWithAI({
        files: state.captureMode === "image" ? state.pendingAiFiles.map((x) => x.file) : [],
        text: state.captureMode === "text" ? $("aiTextInput").value : "",
        url: state.captureMode === "url" ? $("aiUrlInput").value : "",
      });
      populateForm(extracted);
      showToast("Recipe extracted! Review & Save below.");
    } catch (err) {
      showToast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ Extract Recipe with AI";
    }
  });

  // Dish photo upload
  $("dishPhotoUpload").addEventListener("change", async (e) => {
    const files = [...(e.target.files || [])];
    for (const f of files) {
      try {
        showToast("Uploading photo...");
        const url = await uploadRecipePhoto(f);
        state.formPhotos.push(url);
        renderFormPhotos();
        showToast("Photo added");
      } catch (err) {
        showToast(err.message);
      }
    }
    e.target.value = "";
  });

  // Save recipe form
  $("recipeForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const recipe = {
      id: $("editRecipeId").value || undefined,
      title: $("fTitle").value.trim(),
      category: $("fCategory").value,
      flavor_highlights: $("fHighlights")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      prep_time_mins: $("fPrep").value ? parseInt($("fPrep").value, 10) : null,
      cook_time_mins: $("fCook").value ? parseInt($("fCook").value, 10) : null,
      servings: $("fServings").value ? parseInt($("fServings").value, 10) : null,
      source_note: $("fSource").value.trim() || null,
      photos: state.formPhotos,
      ingredients: parseIngredientsTextarea($("fIngredients").value),
      instructions: $("fInstructions")
        .value.split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      await saveRecipe(recipe);
      resetForm();
      await refreshAll();
      switchTab("viewMenu");
      showToast("Saved to A & J's Kitchen!");
    } catch (err) {
      showToast(err.message);
    }
  });

  $("resetFormBtn").addEventListener("click", resetForm);

  // Grocery quick add
  $("quickAddForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = $("quickAddInput").value.trim();
    if (!val) return;
    const item = {
      id: `custom-${Date.now()}`,
      name: val,
      quantity: null,
      unit: "",
      aisle: "Other",
      checked: false,
      from_recipes: ["Quick Add"],
      custom: true,
    };
    const nextItems = [...(state.grocery.items || []), item];
    state.grocery.items = nextItems;
    $("quickAddInput").value = "";
    renderGrocery();
    try {
      await saveGroceryList(state.grocery.selected_recipe_ids, nextItems);
    } catch (err) {
      showToast(err.message);
    }
  });

  // Share / Copy / Clear grocery list
  const getExportText = () => {
    const selectedRecipes = state.recipes.filter((r) =>
      (state.grocery.selected_recipe_ids || []).includes(r.id)
    );
    return formatGroceryListText(state.grocery.items || [], selectedRecipes);
  };

  $("shareGroceryBtn").addEventListener("click", async () => {
    const text = getExportText();
    if (navigator.share) {
      try {
        await navigator.share({ title: "A & J's Kitchen — Grocery List", text });
        return;
      } catch {}
    }
    await navigator.clipboard.writeText(text);
    showToast("Grocery list copied for sharing!");
  });

  $("copyGroceryBtn").addEventListener("click", async () => {
    await navigator.clipboard.writeText(getExportText());
    showToast("Copied to clipboard!");
  });

  $("clearGroceryBtn").addEventListener("click", async () => {
    if (!confirm("Clear your entire grocery list?")) return;
    state.grocery = { id: "household-active", selected_recipe_ids: [], items: [] };
    renderRecipes();
    renderGrocery();
    try {
      await saveGroceryList([], []);
      showToast("Grocery list cleared");
    } catch (err) {
      showToast(err.message);
    }
  });

  // Settings Modal
  $("openSettingsBtn").addEventListener("click", () => {
    const cfg = loadConfig();
    $("sUrl").value = cfg.supabaseUrl;
    $("sKey").value = cfg.supabaseAnonKey;
    $("sPasscode").value = cfg.passcode;
    $("settingsStatus").textContent = "";
    $("settingsModal").classList.add("open");
  });
  $("closeSettingsBtn").addEventListener("click", () => $("settingsModal").classList.remove("open"));
  $("settingsModal").addEventListener("click", (e) => {
    if (e.target === $("settingsModal")) $("settingsModal").classList.remove("open");
  });
  $("settingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const cfg = {
      supabaseUrl: $("sUrl").value.trim(),
      supabaseAnonKey: $("sKey").value.trim(),
      passcode: $("sPasscode").value.trim(),
    };
    const statusEl = $("settingsStatus");
    if (isCloudConfigured(cfg)) {
      statusEl.style.color = "var(--gold)";
      statusEl.textContent = "Verifying passcode...";
      const ok = await verifyPasscode(cfg);
      if (!ok) {
        statusEl.style.color = "var(--danger)";
        statusEl.textContent = "Passcode did not match Supabase. Double-check spelling (default: kitchen2026).";
        return;
      }
      statusEl.style.color = "var(--success)";
      statusEl.textContent = "Passcode verified!";
    }
    saveConfig(cfg);
    $("settingsModal").classList.remove("open");
    await refreshAll();
    showToast(isCloudConfigured(cfg) ? "Connected & passcode verified!" : "Switched to Demo Mode");
  });

  // Deep-link support (e.g., QR code from TCL TV opens #grocery)
  if (window.location.hash === "#grocery") {
    switchTab("viewGrocery");
  }

  // Register Service Worker for offline PWA support
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}

initEvents();
refreshAll();
