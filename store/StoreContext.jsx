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
    // What was in the basket last visit, once the browser has told us.
    case 'restore':
      return action.lines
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
  /**
   * The basket starts empty and is filled in after the first render, never
   * during it.
   *
   * Reading localStorage in the initial state looks tidier and is wrong: the
   * server has no localStorage, so it renders an empty basket, and a
   * returning customer's browser renders a full one. React finds the two
   * trees disagree, throws the server's HTML away and rebuilds the entire
   * page in the browser -- silently, as an error in the console. Exactly the
   * visitors closest to buying were the ones who lost server rendering.
   *
   * The cost of doing it properly is that the basket count appears a moment
   * after the page does. `hydrated` is how anything that would otherwise
   * announce an empty basket knows to wait instead.
   */
  const [cart, dispatch] = useReducer(cartReducer, [])
  const [wishlist, setWishlist] = useState([])
  const [hydrated, setHydrated] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    dispatch({ type: 'restore', lines: load(KEY, []) })
    setWishlist(load(WKEY, []))
    setHydrated(true)
  }, [])

  // Not before the basket has been read back, or the first write would save
  // the empty one over it and throw the customer's basket away.
  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(KEY, JSON.stringify(cart))
  }, [cart, hydrated])
  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(WKEY, JSON.stringify(wishlist))
  }, [wishlist, hydrated])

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
      // False until the stored basket has been read back. Anything that says
      // "there is nothing here" should hold its tongue until it is true.
      hydrated,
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
  }, [cart, wishlist, hydrated, cartOpen, catalogue, rules])

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
export const rupees = n => '\u20B9' + n.toLocaleString('en-IN')
