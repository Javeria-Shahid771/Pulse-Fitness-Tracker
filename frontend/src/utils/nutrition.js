const foods = [
  { names: ['apple'], servingGrams: 182, calories: 95, protein: 0.5, carbs: 25, fat: 0.3, portions: { apple: 182 } },
  { names: ['banana'], servingGrams: 118, calories: 105, protein: 1.3, carbs: 27, fat: 0.4, portions: { banana: 118 } },
  { names: ['orange'], servingGrams: 131, calories: 62, protein: 1.2, carbs: 15.4, fat: 0.2, portions: { orange: 131 } },
  { names: ['egg', 'eggs', 'boiled egg', 'boiled eggs'], servingGrams: 50, calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8, portions: { egg: 50 } },
  { names: ['oats', 'oatmeal'], servingGrams: 40, calories: 156, protein: 6.8, carbs: 27, fat: 2.8, portions: { bowl: 40 } },
  { names: ['oats with banana', 'oatmeal with banana'], servingGrams: 300, calories: 340, protein: 11, carbs: 62, fat: 6 },
  { names: ['white rice', 'cooked rice', 'rice'], servingGrams: 158, calories: 205, protein: 4.3, carbs: 44.5, fat: 0.4 },
  { names: ['brown rice', 'cooked brown rice'], servingGrams: 195, calories: 216, protein: 5, carbs: 45, fat: 1.8 },
  { names: ['chicken breast', 'grilled chicken', 'chicken breast cooked'], servingGrams: 100, calories: 165, protein: 31, carbs: 0, fat: 3.6, portions: { breast: 100 } },
  { names: ['chicken biryani', 'biryani'], servingGrams: 350, calories: 640, protein: 34, carbs: 78, fat: 20 },
  { names: ['grilled chicken salad', 'chicken salad'], servingGrams: 350, calories: 420, protein: 38, carbs: 18, fat: 20 },
  { names: ['daal chawal', 'dal chawal', 'lentils and rice'], servingGrams: 350, calories: 520, protein: 20, carbs: 88, fat: 9 },
  { names: ['lentils', 'cooked lentils', 'daal', 'dal'], servingGrams: 198, calories: 230, protein: 18, carbs: 40, fat: 0.8 },
  { names: ['salmon', 'salmon fillet'], servingGrams: 150, calories: 312, protein: 30, carbs: 0, fat: 20, portions: { fillet: 150 } },
  { names: ['salmon and vegetables', 'salmon & vegetables'], servingGrams: 350, calories: 560, protein: 40, carbs: 22, fat: 32 },
  { names: ['chicken karahi', 'chicken karahi with roti', 'chicken karahi + roti'], servingGrams: 350, calories: 610, protein: 42, carbs: 38, fat: 30 },
  { names: ['beef stir fry', 'beef stir-fry'], servingGrams: 350, calories: 540, protein: 36, carbs: 36, fat: 26 },
  { names: ['almonds'], servingGrams: 30, calories: 175, protein: 6, carbs: 6, fat: 15 },
  { names: ['protein shake', 'whey protein', 'protein powder'], servingGrams: 30, calories: 130, protein: 25, carbs: 4, fat: 2, portions: { scoop: 30 } },
  { names: ['greek yogurt', 'plain greek yogurt'], servingGrams: 170, calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { names: ['greek yogurt and berries', 'greek yogurt & berries'], servingGrams: 220, calories: 220, protein: 18, carbs: 24, fat: 5 },
  { names: ['milk', 'whole milk'], servingGrams: 244, calories: 149, protein: 7.7, carbs: 11.7, fat: 8 },
  { names: ['bread', 'whole wheat bread', 'toast'], servingGrams: 30, calories: 80, protein: 4, carbs: 14, fat: 1.1, portions: { slice: 30 } },
  { names: ['egg omelette and toast', 'egg omelette + toast', 'omelette'], servingGrams: 180, calories: 360, protein: 22, carbs: 20, fat: 21 },
  { names: ['potato', 'boiled potato', 'baked potato'], servingGrams: 173, calories: 161, protein: 4.3, carbs: 36.6, fat: 0.2 },
  { names: ['roti', 'chapati'], servingGrams: 60, calories: 180, protein: 5, carbs: 30, fat: 4, portions: { roti: 60, chapati: 60 } },
  { names: ['paratha'], servingGrams: 80, calories: 260, protein: 6, carbs: 35, fat: 11 },
  { names: ['peanut butter'], servingGrams: 32, calories: 188, protein: 8, carbs: 7, fat: 16 },
  { names: ['cottage cheese', 'paneer'], servingGrams: 100, calories: 265, protein: 18, carbs: 3.4, fat: 20 },
  { names: ['tofu'], servingGrams: 100, calories: 144, protein: 17, carbs: 3, fat: 9 },
  { names: ['beef', 'cooked beef'], servingGrams: 100, calories: 250, protein: 26, carbs: 0, fat: 15 },
  { names: ['tuna', 'canned tuna'], servingGrams: 100, calories: 116, protein: 26, carbs: 0, fat: 0.8 },
  { names: ['broccoli'], servingGrams: 91, calories: 31, protein: 2.5, carbs: 6, fat: 0.3 },
  { names: ['cucumber'], servingGrams: 100, calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
  { names: ['tomato'], servingGrams: 123, calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2 }
];

const normalize = (value) => value.toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();
const foodIndex = new Map(foods.flatMap((food) => food.names.map((name) => [normalize(name), food])));

const standardPortions = {
  g: 1, gram: 1, kg: 1000, oz: 28.35, ounce: 28.35,
  ml: 1, milliliter: 1, l: 1000, liter: 1000,
  cup: 240, bowl: 300, plate: 350, serving: null, portion: null,
  egg: 50, slice: 30, scoop: 30, fillet: 150, piece: 100, roti: 60, chapati: 60,
  tbsp: 15, tablespoon: 15, tsp: 5, teaspoon: 5,
  small: 100, medium: 150, large: 220
};

function findFoodNutrition(name) {
  return foodIndex.get(normalize(name)) || null;
}

function quantityInGrams(quantity, food) {
  const match = String(quantity || '1 serving').trim().match(/^(\d+(?:\.\d+)?)\s*(.*?)$/);
  if (!match) return food.servingGrams;

  const amount = Number(match[1]);
  const unit = normalize(match[2]).replace(/s$/, '') || 'serving';
  if (unit === 'serving' || unit === 'portion') return amount * food.servingGrams;
  const grams = food.portions?.[unit] ?? standardPortions[unit];
  return typeof grams === 'number' ? amount * grams : amount * food.servingGrams;
}

function calculateNutrition(foodName, quantity) {
  const food = findFoodNutrition(foodName);
  if (!food) return null;

  const multiplier = quantityInGrams(quantity, food) / food.servingGrams;
  return {
    calories: Math.round(food.calories * multiplier),
    protein: +(food.protein * multiplier).toFixed(1),
    carbs: +(food.carbs * multiplier).toFixed(1),
    fat: +(food.fat * multiplier).toFixed(1)
  };
}

export { calculateNutrition, findFoodNutrition };
