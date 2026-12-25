import { loadConfig, isCloudConfigured } from "./config.js";
import { SAMPLE_RECIPES } from "./sample-data.js";

const LOCAL_RECIPES_KEY = "aj_kitchen_local_recipes_v1";
const LOCAL_GROCERY_KEY = "aj_kitchen_local_grocery_v1";

function isJwtKey(key = "") {
  return key.split(".").length === 3;
}

function headersFor(cfg, extra = {}) {
  const h = {
    apikey: cfg.supabaseAnonKey,
    "Content-Type": "application/json",
    ...extra,
  };
  if (isJwtKey(cfg.supabaseAnonKey)) {
    h.Authorization = `Bearer ${cfg.supabaseAnonKey}`;
  }
  if (cfg.passcode) {
    h["x-kitchen-passcode"] = cfg.passcode;
  }
  return h;
}

// Compress a photo file in-browser via Canvas (max 1400px, JPEG 0.82)
export async function compressImageFile(file, maxDim = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return reject(new Error("Image compression failed"));
          const reader = new FileReader();
          reader.onloadend = () => {
            const dataUrl = reader.result;
            const base64 = String(dataUrl).split(",")[1];
            resolve({ blob, dataUrl, base64, mimeType: "image/jpeg" });
          };
          reader.readAsDataURL(blob);
        },
        "image/jpeg",
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image"));
    };
    img.src = url;
  });
}

// Local demo/offline fallback storage
function getLocalRecipes() {
  try {
    const raw = localStorage.getItem(LOCAL_RECIPES_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_RECIPES_KEY, JSON.stringify(SAMPLE_RECIPES));
      return structuredClone(SAMPLE_RECIPES);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(SAMPLE_RECIPES);
  }
}

function setLocalRecipes(list) {
  localStorage.setItem(LOCAL_RECIPES_KEY, JSON.stringify(list));
}

function getLocalGrocery() {
  try {
    const raw = localStorage.getItem(LOCAL_GROCERY_KEY);
    if (!raw) {
      return { id: "household-active", selected_recipe_ids: [], items: [] };
    }
    return JSON.parse(raw);
  } catch {
    return { id: "household-active", selected_recipe_ids: [], items: [] };
  }
}

function setLocalGrocery(g) {
  localStorage.setItem(LOCAL_GROCERY_KEY, JSON.stringify(g));
}

export async function verifyPasscode(cfg = loadConfig()) {
  if (!isCloudConfigured(cfg)) return true;
  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/verify_passcode`, {
    method: "POST",
    headers: headersFor(cfg),
    body: JSON.stringify({ input_code: cfg.passcode }),
  });
  if (!res.ok) return false;
  return Boolean(await res.json());
}

export async function fetchRecipes() {
  const cfg = loadConfig();
  if (!isCloudConfigured(cfg)) {
    return { recipes: getLocalRecipes(), mode: "demo" };
  }
  const res = await fetch(
    `${cfg.supabaseUrl}/rest/v1/recipes?select=*&order=updated_at.desc`,
    { headers: headersFor(cfg) }
  );
  if (!res.ok) throw new Error(`Failed to fetch recipes (${res.status})`);
  const recipes = await res.json();
  setLocalRecipes(recipes);
  return { recipes, mode: "cloud" };
}

export async function saveRecipe(recipe) {
  const cfg = loadConfig();
  if (!isCloudConfigured(cfg)) {
    const list = getLocalRecipes();
    const now = new Date().toISOString();
    if (recipe.id) {
      const idx = list.findIndex((r) => r.id === recipe.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...recipe, updated_at: now };
      } else {
        list.unshift({ ...recipe, created_at: now, updated_at: now });
      }
    } else {
      const id = crypto.randomUUID ? crypto.randomUUID() : `local-${Date.now()}`;
      list.unshift({ ...recipe, id, created_at: now, updated_at: now });
    }
    setLocalRecipes(list);
    return list[0];
  }

  const payload = {
    title: recipe.title,
    category: recipe.category,
    flavor_highlights: recipe.flavor_highlights,
    ingredients: recipe.ingredients,
    instructions: recipe.instructions,
    photos: recipe.photos,
    prep_time_mins: recipe.prep_time_mins ?? null,
    cook_time_mins: recipe.cook_time_mins ?? null,
    servings: recipe.servings ?? null,
    source_note: recipe.source_note ?? null,
  };

  if (recipe.id) {
    const res = await fetch(
      `${cfg.supabaseUrl}/rest/v1/recipes?id=eq.${encodeURIComponent(recipe.id)}`,
      {
        method: "PATCH",
        headers: headersFor(cfg, { Prefer: "return=representation" }),
        body: JSON.stringify(payload),
      }
    );
    if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? "Invalid household passcode" : `Update failed (${res.status})`);
    const rows = await res.json();
    return rows[0];
  } else {
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/recipes`, {
      method: "POST",
      headers: headersFor(cfg, { Prefer: "return=representation" }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? "Invalid household passcode" : `Save failed (${res.status})`);
    const rows = await res.json();
    return rows[0];
  }
}

export async function deleteRecipe(recipeId) {
  const cfg = loadConfig();
  if (!isCloudConfigured(cfg)) {
    const list = getLocalRecipes().filter((r) => r.id !== recipeId);
    setLocalRecipes(list);
    return;
  }
  const res = await fetch(
    `${cfg.supabaseUrl}/rest/v1/recipes?id=eq.${encodeURIComponent(recipeId)}`,
    {
      method: "DELETE",
      headers: headersFor(cfg, { Prefer: "return=representation" }),
    }
  );
  if (!res.ok) {
    throw new Error(
      res.status === 401 || res.status === 403
        ? "Invalid household passcode — check Settings"
        : `Delete failed (${res.status})`
    );
  }
  const deleted = await res.json().catch(() => []);
  if (!Array.isArray(deleted) || deleted.length === 0) {
    throw new Error("Could not delete — check your Household Passcode in Settings");
  }
}

export async function uploadRecipePhoto(file) {
  const compressed = await compressImageFile(file);
  const cfg = loadConfig();
  if (!isCloudConfigured(cfg)) {
    // In local demo mode, store compressed data URL directly
    return compressed.dataUrl;
  }
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const uploadHeaders = {
    apikey: cfg.supabaseAnonKey,
    "x-kitchen-passcode": cfg.passcode || "",
    "Content-Type": "image/jpeg",
  };
  if (isJwtKey(cfg.supabaseAnonKey)) {
    uploadHeaders.Authorization = `Bearer ${cfg.supabaseAnonKey}`;
  }
  const res = await fetch(
    `${cfg.supabaseUrl}/storage/v1/object/recipe-photos/${filename}`,
    {
      method: "POST",
      headers: uploadHeaders,
      body: compressed.blob,
    }
  );
  if (!res.ok) {
    throw new Error(res.status === 401 || res.status === 403 ? "Invalid household passcode for upload" : `Photo upload failed (${res.status})`);
  }
  return `${cfg.supabaseUrl}/storage/v1/object/public/recipe-photos/${filename}`;
}

export async function extractRecipeWithAI({ files = [], file, text, url }) {
  const cfg = loadConfig();
  const imageFiles = files.length > 0 ? files : file ? [file] : [];

  if (!isCloudConfigured(cfg)) {
    // Smart offline heuristic fallback when testing in Demo Mode before Supabase is connected
    if (text && text.trim()) {
      const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
      const title = lines[0]?.slice(0, 60) || "Homemade Dish";
      const ingredients = lines.slice(1, 7).map((l) => ({
        name: l.replace(/^[-•*]\s*/, ""),
        quantity: null,
        unit: "",
        note: "",
        aisle: "Other",
      }));
      const instructions = lines.slice(7).length > 0 ? lines.slice(7) : ["Combine ingredients and cook until delicious."];
      return {
        title,
        category: "Mains",
        flavor_highlights: ingredients.slice(0, 4).map((i) => i.name.split(" ").slice(-2).join(" ")),
        ingredients,
        instructions,
        prep_time_mins: 15,
        cook_time_mins: 20,
        servings: 2,
        source_note: "Demo parser (connect Supabase + Gemini for full AI)",
      };
    }
    throw new Error("Connect Supabase + Gemini in Settings to extract recipes from screenshots, photos, or URLs.");
  }

  const body = {};
  if (imageFiles.length > 0) {
    const compressedList = [];
    for (const f of imageFiles) {
      const compressed = await compressImageFile(f, 1600, 0.85);
      compressedList.push({ base64: compressed.base64, mimeType: compressed.mimeType });
    }
    body.images = compressedList;
    // Keep backwards compatibility if Edge Function hasn't been redeployed yet
    body.imageBase64 = compressedList[0].base64;
    body.mimeType = compressedList[0].mimeType;
  }
  if (text) body.text = text;
  if (url) body.url = url;

  const res = await fetch(`${cfg.supabaseUrl}/functions/v1/extract-recipe`, {
    method: "POST",
    headers: headersFor(cfg),
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("Invalid household passcode — open Settings (gear icon) and verify your passcode");
    }
    throw new Error(data.error || `AI extraction failed (${res.status})`);
  }
  return data;
}

export async function fetchGroceryList() {
  const cfg = loadConfig();
  if (!isCloudConfigured(cfg)) {
    return getLocalGrocery();
  }
  const res = await fetch(
    `${cfg.supabaseUrl}/rest/v1/grocery_lists?id=eq.household-active&select=*`,
    { headers: headersFor(cfg) }
  );
  if (!res.ok) throw new Error(`Failed to fetch grocery list (${res.status})`);
  const rows = await res.json();
  const list = rows[0] || { id: "household-active", selected_recipe_ids: [], items: [] };
  setLocalGrocery(list);
  return list;
}

export async function saveGroceryList(selectedRecipeIds, items) {
  const payload = {
    id: "household-active",
    selected_recipe_ids: selectedRecipeIds,
    items,
  };
  setLocalGrocery(payload);

  const cfg = loadConfig();
  if (!isCloudConfigured(cfg)) return payload;

  const res = await fetch(
    `${cfg.supabaseUrl}/rest/v1/grocery_lists?id=eq.household-active`,
    {
      method: "PATCH",
      headers: headersFor(cfg, { Prefer: "return=representation" }),
      body: JSON.stringify({
        selected_recipe_ids: selectedRecipeIds,
        items,
      }),
    }
  );
  if (!res.ok) throw new Error(`Failed to sync grocery list (${res.status})`);
  return payload;
}
