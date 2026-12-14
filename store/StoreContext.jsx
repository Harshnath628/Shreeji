'use client'

import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { PRODUCTS } from '@/data/catalog'

const StoreCtx = createContext(null)
const KEY = 'shreeji.cart.v1'
const WKEY = 'shreeji.wishlist.v1'

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const i = state.findIndex(l => l.key === action.line.key)
      if (i > -1) {
        const next = [...state]
        next[i] = { ...next[i], qty: Math.min(next[i].qty + action.line.qty, 20) }
        return next
      }
      return [...state, action.line]
    }
    case 'qty':
      return state.map(l => l.key === action.key ? { ...l, qty: Math.max(1, Math.min(20, action.qty)) } : l)
    case 'remove':
      return state.filter(l => l.key !== action.key)
    case 'clear':
      return []
    default:
      return state
  }
}

/**
 * `products` comes from the database, passed in by the storefront layout.
 * When it is absent the prototype catalogue is used, which is what the admin
 * screen still runs on until it is moved onto the database.
 */
export function StoreProvider({ products: seeded, rules: seededRules, children }) {
  const catalogue = seeded ?? PRODUCTS
  // The delivery rules the shop actually charges. Handed down from the server
  // so the banner, the basket and the product page quote the same figures the
  // checkout will, instead of three hardcoded copies drifting apart.
  const rules = seededRules ?? { freeAbovePaise: 149900, flatRatePaise: 7900, dispatchDays: 2 }
  const [cart, dispatch] = useReducer(cartReducer, null, () => load(KEY, []))
  const [wishlist, setWishlist] = useState(() => load(WKEY, []))
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem(WKEY, JSON.stringify(wishlist)) }, [wishlist])

  const value = useMemo(() => {
    const products = catalogue

    const lines = cart.map(l => {
      const product = products.find(p => p.id === l.productId)
      return { ...l, product }
    }).filter(l => l.product)

    const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0)
    const count = lines.reduce((s, l) => s + l.qty, 0)

    return {
      products,
      rules,
      // The raw basket, as stored: product handle, size, colour, quantity and
      // nothing else. Checkout sends this to the server to be priced there.
      cart,
      lines, subtotal, count, cartOpen, setCartOpen,
      addToCart: (product, { size, colour, qty = 1 }) => {
        dispatch({ type: 'add', line: {
          key: `${product.id}|${size}|${colour}`,
          productId: product.id, size, colour, qty,
        }})
        setCartOpen(true)
      },
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      removeLine: key => dispatch({ type: 'remove', key }),
      clearCart: () => dispatch({ type: 'clear' }),
      wishlist,
      toggleWish: id => setWishlist(w => w.includes(id) ? w.filter(x => x !== id) : [...w, id]),
    }
  }, [cart, wishlist, cartOpen, catalogue, rules])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
export const rupees = n => '\u20B9' + n.toLocaleString('en-IN')
