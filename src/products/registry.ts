/**
 * The product registry: the list of every product the configurator knows about,
 * plus total lookups. The store, scene and UI read products from here, so adding a
 * product is a one-line change in {@link PRODUCTS}.
 */

import { keyboardProduct } from './keyboard'
import { lampProduct } from './lamp'
import { mugProduct } from './mug'
import { eraseProduct, type ErasedProduct } from './types'

/** All registered products, selection types erased for heterogeneous storage. */
export const PRODUCTS: readonly ErasedProduct[] = [
  eraseProduct(keyboardProduct),
  eraseProduct(mugProduct),
  eraseProduct(lampProduct),
]

/** The product loaded by default (also the fallback for an unknown id). */
export const DEFAULT_PRODUCT_ID = 'keyboard'

/**
 * Look up a product by id. Total: an unknown id falls back to the first product,
 * so selectors never have to handle `undefined`.
 */
export function getProduct(id: string): ErasedProduct {
  return PRODUCTS.find((product) => product.id === id) ?? PRODUCTS[0]
}

export type { ErasedProduct }
