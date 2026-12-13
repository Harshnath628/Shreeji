/** Paise in the database, rupees on screen. Everything goes through here. */

export const toPaise = rupees => Math.round(Number(rupees || 0) * 100)
export const toRupees = p => (Number(p || 0) / 100)

export function formatINR(paise) {
  return '₹' + toRupees(paise).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}
