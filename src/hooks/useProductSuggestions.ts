import { useState, useEffect, useRef } from 'react'
import { searchProductByName, classifyProduct, getProductName } from '../utils/openfoodfacts'

interface ProductSuggestion {
  name: string
  brand?: string
  category?: string
  emoji?: string
  imageUrl?: string
  barcode?: string
}

export const useProductSuggestions = (query: string, enabled: boolean = true) => {
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>(null)

  useEffect(() => {
    // Clear previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }

    // Reset if query is too short or disabled
    if (!enabled || query.length < 2) {
      setSuggestions([])
      setIsLoading(false)
      return
    }

    setIsLoading(true)

    // Debounce API call
    debounceTimer.current = setTimeout(async () => {
      try {
        const products = await searchProductByName(query)

        // Transform to our format
        const transformed: ProductSuggestion[] = products
          .slice(0, 5) // Max 5 suggestions
          .map((product) => {
            const { category, emoji } = classifyProduct(product)

            return {
              name: getProductName(product) || 'Unbekannt',
              brand: product.brands?.split(',')[0]?.trim(),
              category,
              emoji,
              imageUrl: product.image_url || product.image_small_url,
              barcode: product.code,
            }
          })
          .filter(p => p.name !== 'Unbekannt') // Filter out unknowns

        setSuggestions(transformed)
      } catch (error) {
        console.error('Product suggestions error:', error)
        setSuggestions([])
      } finally {
        setIsLoading(false)
      }
    }, 300) // 300ms debounce

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current)
      }
    }
  }, [query, enabled])

  return { suggestions, isLoading }
}
