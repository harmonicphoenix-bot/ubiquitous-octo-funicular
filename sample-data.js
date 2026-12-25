export const CATEGORIES = [
  "All",
  "Breakfast",
  "Appetizers",
  "Mains",
  "Sides",
  "Soups & Salads",
  "Desserts",
  "Drinks",
];

export const AISLES = [
  "Produce",
  "Meat & Seafood",
  "Dairy",
  "Bakery",
  "Pantry",
  "Spices & Seasonings",
  "Frozen",
  "Beverages",
  "Other",
];

export const SAMPLE_RECIPES = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    title: "Brown Butter Sage Gnocchi",
    category: "Mains",
    flavor_highlights: ["brown butter", "crispy sage", "roasted garlic", "aged parmigiano", "lemon zest"],
    ingredients: [
      { name: "potato gnocchi", quantity: 1, unit: "lb", note: "fresh or refrigerated", aisle: "Pantry" },
      { name: "unsalted butter", quantity: 6, unit: "tbsp", note: "cubed", aisle: "Dairy" },
      { name: "fresh sage leaves", quantity: 16, unit: "leaves", note: "whole", aisle: "Produce" },
      { name: "garlic", quantity: 3, unit: "cloves", note: "thinly sliced", aisle: "Produce" },
      { name: "parmigiano-reggiano", quantity: 0.75, unit: "cup", note: "freshly grated", aisle: "Dairy" },
      { name: "lemon", quantity: 1, unit: "", note: "zested", aisle: "Produce" },
      { name: "black pepper", quantity: 1, unit: "tsp", note: "freshly cracked", aisle: "Spices & Seasonings" },
    ],
    instructions: [
      "Bring a large pot of generously salted water to a rolling boil.",
      "Melt butter in a wide skillet over medium heat until foaming, then swirl until amber-brown and nutty (about 3 minutes).",
      "Add whole sage leaves and sliced garlic to the brown butter; fry 45 seconds until sage is crisp.",
      "Boil gnocchi 2–3 minutes until they float, then transfer directly into the skillet with 1/4 cup pasta water.",
      "Toss gently over low heat until glossy, finish with lemon zest, cracked black pepper, and grated Parmigiano.",
    ],
    photos: ["https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1200&q=80"],
    prep_time_mins: 10,
    cook_time_mins: 15,
    servings: 2,
    source_note: "A & J House Favorite",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    title: "Cast-Iron Ribeye with Garlic Herb Butter",
    category: "Mains",
    flavor_highlights: ["seared ribeye", "thyme & rosemary", "charred garlic", "flaky sea salt"],
    ingredients: [
      { name: "ribeye steak", quantity: 2, unit: "steaks", note: "1.5-inch thick", aisle: "Meat & Seafood" },
      { name: "unsalted butter", quantity: 4, unit: "tbsp", note: "", aisle: "Dairy" },
      { name: "garlic", quantity: 5, unit: "cloves", note: "smashed", aisle: "Produce" },
      { name: "fresh rosemary", quantity: 2, unit: "sprigs", note: "", aisle: "Produce" },
      { name: "fresh thyme", quantity: 4, unit: "sprigs", note: "", aisle: "Produce" },
      { name: "avocado oil", quantity: 1, unit: "tbsp", note: "", aisle: "Pantry" },
      { name: "flaky sea salt", quantity: 2, unit: "tsp", note: "", aisle: "Spices & Seasonings" },
    ],
    instructions: [
      "Pat steaks completely dry and season generously on all sides with flaky sea salt and cracked pepper 30 minutes before cooking.",
      "Heat a heavy cast-iron skillet over high heat until lightly smoking, then add avocado oil.",
      "Sear steaks 3 minutes per side until a deep mahogany crust forms.",
      "Lower heat to medium, add butter, smashed garlic, rosemary, and thyme. Tilt skillet and baste continuously for 90 seconds.",
      "Rest steaks 8–10 minutes on a warm board before slicing against the grain.",
    ],
    photos: ["https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80"],
    prep_time_mins: 10,
    cook_time_mins: 12,
    servings: 2,
    source_note: "Friday Night Classic",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    title: "Charred Burrata & Heirloom Tomato Toast",
    category: "Appetizers",
    flavor_highlights: ["creamy burrata", "heirloom tomatoes", "aged balsamic", "torn basil", "sourdough"],
    ingredients: [
      { name: "burrata cheese", quantity: 8, unit: "oz", note: "room temperature", aisle: "Dairy" },
      { name: "heirloom tomatoes", quantity: 2, unit: "", note: "thickly sliced", aisle: "Produce" },
      { name: "sourdough bread", quantity: 4, unit: "slices", note: "thick-cut", aisle: "Bakery" },
      { name: "fresh basil", quantity: 0.5, unit: "cup", note: "torn leaves", aisle: "Produce" },
      { name: "balsamic glaze", quantity: 2, unit: "tbsp", note: "", aisle: "Pantry" },
      { name: "extra-virgin olive oil", quantity: 3, unit: "tbsp", note: "", aisle: "Pantry" },
    ],
    instructions: [
      "Brush sourdough slices with olive oil and toast in a hot skillet or grill pan until deeply golden with light char.",
      "Arrange sliced heirloom tomatoes on a warm platter and season lightly with flaky salt.",
      "Tear burrata over the tomatoes and toasted bread.",
      "Finish with a generous drizzle of olive oil, aged balsamic glaze, and torn fresh basil.",
    ],
    photos: ["https://images.unsplash.com/photo-1505575967455-40e256f73376?auto=format&fit=crop&w=1200&q=80"],
    prep_time_mins: 10,
    cook_time_mins: 5,
    servings: 4,
    source_note: "Starter",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    title: "Brioche French Toast with Bourbon Maple",
    category: "Breakfast",
    flavor_highlights: ["thick-cut brioche", "vanilla bean", "cinnamon", "bourbon maple", "fresh berries"],
    ingredients: [
      { name: "brioche loaf", quantity: 6, unit: "slices", note: "1-inch thick", aisle: "Bakery" },
      { name: "eggs", quantity: 4, unit: "", note: "large", aisle: "Dairy" },
      { name: "heavy cream", quantity: 0.75, unit: "cup", note: "", aisle: "Dairy" },
      { name: "vanilla extract", quantity: 2, unit: "tsp", note: "", aisle: "Pantry" },
      { name: "ground cinnamon", quantity: 1, unit: "tsp", note: "", aisle: "Spices & Seasonings" },
      { name: "pure maple syrup", quantity: 0.5, unit: "cup", note: "", aisle: "Pantry" },
      { name: "fresh berries", quantity: 1, unit: "cup", note: "raspberries & blueberries", aisle: "Produce" },
    ],
    instructions: [
      "Whisk eggs, heavy cream, vanilla, cinnamon, and a pinch of salt in a shallow baking dish.",
      "Soak each slice of brioche for 20 seconds per side until saturated without falling apart.",
      "Cook on a buttered griddle over medium-low heat for 3–4 minutes per side until caramelized and puffed.",
      "Serve warm with maple syrup, fresh berries, and a light dusting of powdered sugar.",
    ],
    photos: ["https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=1200&q=80"],
    prep_time_mins: 10,
    cook_time_mins: 12,
    servings: 3,
    source_note: "Sunday Brunch",
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    title: "Roasted Tomato & Smoked Gouda Bisque",
    category: "Soups & Salads",
    flavor_highlights: ["vine-ripened tomatoes", "smoked gouda", "caramelized shallots", "fresh basil"],
    ingredients: [
      { name: "roma tomatoes", quantity: 2.5, unit: "lb", note: "halved", aisle: "Produce" },
      { name: "shallots", quantity: 3, unit: "", note: "halved", aisle: "Produce" },
      { name: "garlic", quantity: 6, unit: "cloves", note: "unpeeled", aisle: "Produce" },
      { name: "smoked gouda", quantity: 1, unit: "cup", note: "shredded", aisle: "Dairy" },
      { name: "vegetable broth", quantity: 2, unit: "cups", note: "", aisle: "Pantry" },
      { name: "heavy cream", quantity: 0.5, unit: "cup", note: "", aisle: "Dairy" },
    ],
    instructions: [
      "Toss halved tomatoes, shallots, and garlic with olive oil, salt, and pepper on a sheet pan; roast at 425°F for 35 minutes.",
      "Squeeze roasted garlic from skins and transfer everything with pan juices into a soup pot with vegetable broth.",
      "Blend until velvety smooth using an immersion blender.",
      "Simmer on low, stir in heavy cream and shredded smoked gouda until melted, and serve hot.",
    ],
    photos: ["https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1200&q=80"],
    prep_time_mins: 10,
    cook_time_mins: 40,
    servings: 4,
    source_note: "Cozy Night In",
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    title: "Crispy Garlic Parmesan Broccolini",
    category: "Sides",
    flavor_highlights: ["charred broccolini", "toasted garlic", "chili flakes", "lemon", "parmesan"],
    ingredients: [
      { name: "broccolini", quantity: 2, unit: "bunches", note: "trimmed", aisle: "Produce" },
      { name: "garlic", quantity: 4, unit: "cloves", note: "thinly sliced", aisle: "Produce" },
      { name: "parmigiano-reggiano", quantity: 0.33, unit: "cup", note: "shaved", aisle: "Dairy" },
      { name: "crushed red pepper", quantity: 0.5, unit: "tsp", note: "", aisle: "Spices & Seasonings" },
      { name: "lemon", quantity: 1, unit: "", note: "juiced", aisle: "Produce" },
    ],
    instructions: [
      "Toss broccolini with olive oil, salt, and pepper on a preheated sheet pan.",
      "Roast at 450°F for 12 minutes until stems are tender and florets are crisp at the edges.",
      "Scatter sliced garlic and chili flakes over the pan for the final 2 minutes.",
      "Finish with fresh lemon juice and shaved Parmigiano.",
    ],
    photos: ["https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?auto=format&fit=crop&w=1200&q=80"],
    prep_time_mins: 5,
    cook_time_mins: 14,
    servings: 4,
    source_note: "Quick Side",
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    title: "Molten Espresso Dark Chocolate Cake",
    category: "Desserts",
    flavor_highlights: ["70% dark chocolate", "espresso powder", "salted caramel", "vanilla gelato"],
    ingredients: [
      { name: "70% dark chocolate", quantity: 6, unit: "oz", note: "finely chopped", aisle: "Pantry" },
      { name: "unsalted butter", quantity: 8, unit: "tbsp", note: "", aisle: "Dairy" },
      { name: "eggs", quantity: 2, unit: "", note: "plus 2 yolks", aisle: "Dairy" },
      { name: "espresso powder", quantity: 1, unit: "tsp", note: "", aisle: "Pantry" },
      { name: "powdered sugar", quantity: 0.5, unit: "cup", note: "", aisle: "Pantry" },
      { name: "all-purpose flour", quantity: 0.25, unit: "cup", note: "", aisle: "Pantry" },
    ],
    instructions: [
      "Preheat oven to 425°F and generously butter and cocoa-dust four 6-oz ramekins.",
      "Melt dark chocolate and butter together until silky, then whisk in espresso powder.",
      "Whisk eggs, yolks, and powdered sugar until pale; fold gently into chocolate along with flour.",
      "Bake 11–12 minutes until edges are set and centers still jiggle softly. Invert onto plates and serve immediately.",
    ],
    photos: ["https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=80"],
    prep_time_mins: 15,
    cook_time_mins: 12,
    servings: 4,
    source_note: "Date Night Dessert",
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    title: "Smoked Rosemary Old Fashioned",
    category: "Drinks",
    flavor_highlights: ["small-batch bourbon", "demerara syrup", "orange peel", "charred rosemary"],
    ingredients: [
      { name: "bourbon whiskey", quantity: 4, unit: "oz", note: "", aisle: "Beverages" },
      { name: "demerara syrup", quantity: 0.5, unit: "oz", note: "", aisle: "Pantry" },
      { name: "angostura bitters", quantity: 4, unit: "dashes", note: "", aisle: "Beverages" },
      { name: "orange", quantity: 1, unit: "", note: "wide peel strips", aisle: "Produce" },
      { name: "fresh rosemary", quantity: 2, unit: "sprigs", note: "torched", aisle: "Produce" },
    ],
    instructions: [
      "Combine bourbon, demerara syrup, and bitters in a mixing glass filled with large ice cubes.",
      "Stir gently for 25 seconds until chilled and silky.",
      "Strain over a single large crystal ice cube in two rocks glasses.",
      "Express orange peel over each glass and garnish with a lightly torched rosemary sprig.",
    ],
    photos: ["https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1200&q=80"],
    prep_time_mins: 5,
    cook_time_mins: 0,
    servings: 2,
    source_note: "Nightcap",
  },
];

export function formatQuantity(qty) {
  if (qty === null || qty === undefined || Number.isNaN(qty)) return "";
  const rounded = Math.round(qty * 100) / 100;
  const fracMap = {
    0.25: "¼",
    0.33: "⅓",
    0.5: "½",
    0.67: "⅔",
    0.75: "¾",
  };
  const whole = Math.floor(rounded);
  const rem = Math.round((rounded - whole) * 100) / 100;
  if (rem === 0) return String(whole);
  if (fracMap[rem]) return whole > 0 ? `${whole} ${fracMap[rem]}` : fracMap[rem];
  return String(rounded);
}

export function aggregateGroceryItems(recipes, selectedRecipeIds, existingItems = []) {
  const checkedMap = new Map();
  const customItems = [];
  for (const item of existingItems) {
    if (item.custom) {
      customItems.push(item);
    } else {
      checkedMap.set(item.id, Boolean(item.checked));
    }
  }

  const merged = new Map();
  const selectedSet = new Set(selectedRecipeIds);

  for (const recipe of recipes) {
    if (!selectedSet.has(recipe.id)) continue;
    for (const ing of recipe.ingredients || []) {
      const normName = (ing.name || "").trim().toLowerCase();
      if (!normName) continue;
      const normUnit = (ing.unit || "").trim().toLowerCase();
      const key = `${normName}__${normUnit}`;
      if (!merged.has(key)) {
        merged.set(key, {
          id: key,
          name: ing.name.trim(),
          quantity: typeof ing.quantity === "number" ? ing.quantity : null,
          unit: (ing.unit || "").trim(),
          aisle: AISLES.includes(ing.aisle) ? ing.aisle : "Other",
          checked: checkedMap.get(key) || false,
          from_recipes: [recipe.title],
          custom: false,
        });
      } else {
        const cur = merged.get(key);
        if (typeof ing.quantity === "number") {
          cur.quantity = (cur.quantity || 0) + ing.quantity;
        }
        if (!cur.from_recipes.includes(recipe.title)) {
          cur.from_recipes.push(recipe.title);
        }
      }
    }
  }

  return [...merged.values(), ...customItems].sort((a, b) => {
    const ai = AISLES.indexOf(a.aisle);
    const bi = AISLES.indexOf(b.aisle);
    if (ai !== bi) return ai - bi;
    return a.name.localeCompare(b.name);
  });
}

export function formatGroceryListText(items, selectedRecipes = []) {
  const lines = ["A & J's Kitchen — Grocery List"];
  if (selectedRecipes.length > 0) {
    lines.push(`Meals: ${selectedRecipes.map((r) => r.title).join(", ")}`);
  }
  lines.push("");

  const grouped = new Map();
  for (const item of items) {
    const aisle = item.aisle || "Other";
    if (!grouped.has(aisle)) grouped.set(aisle, []);
    grouped.get(aisle).push(item);
  }

  for (const aisle of AISLES) {
    const group = grouped.get(aisle);
    if (!group || group.length === 0) continue;
    lines.push(`${aisle.toUpperCase()}`);
    for (const item of group) {
      const box = item.checked ? "[x]" : "[ ]";
      const qty = formatQuantity(item.quantity);
      const amount = [qty, item.unit].filter(Boolean).join(" ");
      lines.push(`${box} ${amount ? `${amount} ` : ""}${item.name}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim();
}
