import { CAT, detectProduct } from './categories'

export interface OpenFoodFactsProduct {
  code?: string
  product_name?: string
  product_name_de?: string
  generic_name?: string
  generic_name_de?: string
  brands?: string
  categories?: string
  categories_tags?: string[]
  image_url?: string
  image_small_url?: string
  quantity?: string
}

const PRODUCT_FIELDS =
  'code,product_name,product_name_de,generic_name,generic_name_de,brands,categories,categories_tags,image_url,image_small_url,quantity'

const { OBST, FLEISCH, MILCH, BACK, DRINK, SNACK, HAUS, SONST, VORRAT } = CAT

/**
 * OpenFoodFacts-Taxonomie (categories_tags, z.B. "en:canned-tunas") -> Emoji + Kategorie.
 * Ein Tag passt, wenn es eines der Wörter als ganzen Bindestrich-Abschnitt enthält.
 * Reihenfolge = Vorrang innerhalb eines Tags.
 */
const TAG_RULES: [words: string[], emoji: string, cat: string][] = [
  [['pet-food', 'pet-foods', 'cat-food', 'cat-foods', 'dog-food', 'dog-foods'], '🐾', HAUS],
  [['baby-food', 'baby-foods', 'baby-milks', 'infant-formulas'], '🍼', HAUS],
  [['dietary-supplements', 'food-supplements', 'vitamins'], '💊', HAUS],
  [['ice-cream', 'ice-creams', 'sorbets', 'frozen-desserts'], '🍦', SNACK],
  [['pizza', 'pizzas'], '🍕', SNACK],
  [['chocolate-spreads', 'hazelnut-spreads', 'cocoa-and-hazelnuts-spreads', 'confectionary-based-spreads'], '🍫', VORRAT],
  [['peanut-butters', 'nut-butters', 'oilseed-purees'], '🥜', VORRAT],
  [['honeys'], '🍯', VORRAT],
  [['jams', 'marmalades', 'fruit-spreads', 'sweet-spreads', 'bread-coverings'], '🫙', VORRAT],
  [['cheese', 'cheeses'], '🧀', MILCH],
  [['yogurts', 'yoghurts', 'fermented-milk-products', 'skyr', 'quark', 'quarks'], '🥣', MILCH],
  [['butter', 'butters', 'margarines', 'spreadable-fats', 'dairy-spreads'], '🧈', MILCH],
  [['egg', 'eggs'], '🥚', MILCH],
  [['plant-based-milk-alternatives', 'plant-milks', 'milk-substitutes', 'dairy-substitutes', 'based-drinks'], '🥛', MILCH],
  [['dairy-desserts', 'puddings'], '🍮', MILCH],
  [['milk', 'milks', 'creams', 'dairy-drinks', 'dairies'], '🥛', MILCH],
  [['sausages', 'hams', 'salamis', 'prepared-meats', 'charcuteries'], '🍖', FLEISCH],
  [['poultry', 'poultries', 'chicken', 'chickens', 'turkeys'], '🍗', FLEISCH],
  [['meat-alternatives', 'meat-analogues', 'tofu'], '🌱', OBST],
  [['meat', 'meats', 'beef', 'pork'], '🥩', FLEISCH],
  [['seafood', 'fish', 'fishes', 'tunas', 'salmons', 'crustaceans', 'molluscs'], '🐟', FLEISCH],
  [['beer', 'beers'], '🍺', DRINK],
  [['sparkling-wines', 'champagnes'], '🍾', DRINK],
  [['wine', 'wines'], '🍷', DRINK],
  [['spirits', 'liqueurs', 'hard-liquors', 'whiskies', 'vodkas', 'rums', 'gins', 'alcoholic-beverages'], '🥃', DRINK],
  [['coffee', 'coffees'], '☕', DRINK],
  [['tea', 'teas'], '🍵', DRINK],
  [['waters'], '💧', DRINK],
  [['juices', 'nectars', 'smoothies'], '🧃', DRINK],
  [['sodas', 'colas', 'soft-drinks', 'energy-drinks', 'drinks', 'beverages'], '🥤', DRINK],
  [['chocolate', 'chocolates', 'cocoa-and-its-products'], '🍫', SNACK],
  [['biscuits', 'cookies', 'wafers'], '🍪', SNACK],
  [['candies', 'confectioneries', 'chewing-gum', 'gummies', 'sweet-snacks'], '🍬', SNACK],
  [['chips', 'crisps', 'salty-snacks', 'appetizers', 'crackers', 'popcorn'], '🍿', SNACK],
  [['nuts', 'dried-fruits'], '🥜', SNACK],
  [['cakes', 'pastries', 'viennoiseries', 'croissants', 'brioches', 'muffins'], '🍰', BACK],
  [['bread', 'breads', 'toasts', 'flatbreads', 'crispbreads', 'rusks'], '🍞', BACK],
  [['breakfast-cereals', 'mueslis', 'cereal-flakes', 'porridge', 'rolled-oats'], '🥣', VORRAT],
  [['pasta', 'pastas', 'noodles'], '🍝', VORRAT],
  [['rice', 'rices', 'cereal-grains', 'quinoa', 'couscous'], '🍚', VORRAT],
  [['flours', 'sugars', 'sweeteners', 'baking-powders', 'cooking-helpers', 'pastry-helpers', 'baking-decorations'], '🌾', VORRAT],
  [['oils', 'vinegars', 'vegetable-fats'], '🫒', VORRAT],
  [['spices', 'salts', 'seasonings', 'broths', 'bouillons'], '🧂', VORRAT],
  [['soups'], '🍲', VORRAT],
  [['sauces', 'condiments', 'ketchup', 'mustards', 'mayonnaises', 'pestos', 'dips', 'groceries'], '🥫', VORRAT],
  [['canned-foods', 'canned-vegetables', 'canned-fruits', 'canned-legumes', 'legumes', 'pulses', 'pickles', 'olives', 'compotes'], '🥫', VORRAT],
  [['meals', 'sandwiches'], '🍱', SNACK],
  [['desserts'], '🍮', MILCH],
  [['fruits', 'berries'], '🍎', OBST],
  [['vegetables', 'mushrooms', 'potatoes', 'salads'], '🥬', OBST],
  [['snacks'], '🍿', SNACK],
  [['spreads'], '🫙', VORRAT],
]

/** Sammel-Tags, deren Name irreführt ("plant-based-foods-and-beverages" ist kein Getränk) */
const IGNORED_TAGS = /^(plant-based-foods|fruits-and-vegetables-based-foods|cereals-and-potatoes|breakfasts)/

const classifyByTags = (tags: string[] | undefined): { category: string; emoji: string } | null => {
  if (!tags) return null

  // Die Tags sind von allgemein nach speziell sortiert – das speziellste zählt
  for (let i = tags.length - 1; i >= 0; i--) {
    if (!tags[i].startsWith('en:')) continue
    const tag = tags[i].slice(3).toLowerCase()
    if (IGNORED_TAGS.test(tag)) continue

    const padded = `-${tag}-`
    for (const [words, emoji, category] of TAG_RULES) {
      if (words.some((word) => padded.includes(`-${word}-`))) return { category, emoji }
    }
  }

  return null
}

/** Kategorie + Emoji für ein OpenFoodFacts-Produkt */
export const classifyProduct = (product: OpenFoodFactsProduct): { category: string; emoji: string } => {
  const byName = [product.product_name_de, product.product_name, product.generic_name_de, product.generic_name]
    .filter((name): name is string => !!name)
    .map(detectProduct)
    .filter((match) => match.matched)

  // Die Taxonomie kennt die Warengruppe am zuverlässigsten ("Marzipan" von Ritter Sport ist
  // Schokolade). Meint der Name dasselbe (gleiche Kategorie oder gleiches Emoji), gewinnt er,
  // weil er genauer ist: "Mandeln gehackt" ist eine Backzutat, kein Snack.
  const byTags = classifyByTags(product.categories_tags)
  if (byTags) {
    const agreeing = byName.find((match) => match.categoryId === byTags.category || match.emoji === byTags.emoji)
    return agreeing ? { category: agreeing.categoryId, emoji: agreeing.emoji } : byTags
  }

  if (byName.length > 0) return { category: byName[0].categoryId, emoji: byName[0].emoji }

  // Freitext-Kategorien (oft deutsch), speziellste zuerst
  for (const text of (product.categories ?? '').split(',').reverse()) {
    const match = detectProduct(text)
    if (match.matched) return { category: match.categoryId, emoji: match.emoji }
  }

  return { category: SONST, emoji: '📦' }
}

export const getProductName = (product: OpenFoodFactsProduct): string | undefined =>
  product.product_name_de?.trim() || product.product_name?.trim() || undefined

export const searchProductByBarcode = async (barcode: string): Promise<{
  name: string
  brand?: string
  category?: string
  imageUrl?: string
  emoji?: string
} | null> => {
  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(barcode)}.json?fields=${PRODUCT_FIELDS}`
    )
    const data = await response.json()

    if (data.status === 1 && data.product) {
      const product: OpenFoodFactsProduct = data.product
      const { category, emoji } = classifyProduct(product)

      return {
        name: getProductName(product) || 'Unbekanntes Produkt',
        brand: product.brands?.split(',')[0]?.trim(),
        category,
        imageUrl: product.image_url,
        emoji,
      }
    }

    return null
  } catch (error) {
    console.error('OpenFoodFacts API Error:', error)
    return null
  }
}

export const searchProductByName = async (name: string): Promise<OpenFoodFactsProduct[]> => {
  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(name)}&search_simple=1&json=1&page_size=10&fields=${PRODUCT_FIELDS}`
    )
    const data = await response.json()

    // Filter and prioritize German products
    const products = ((data.products || []) as OpenFoodFactsProduct[])
      .filter((p) => p.product_name || p.product_name_de)
      .sort((a, b) => {
        // Prioritize products with German names
        if (a.product_name_de && !b.product_name_de) return -1
        if (!a.product_name_de && b.product_name_de) return 1
        return 0
      })

    return products
  } catch (error) {
    console.error('OpenFoodFacts Search Error:', error)
    return []
  }
}
