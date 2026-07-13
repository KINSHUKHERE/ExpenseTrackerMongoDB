/** Format number as currency (₹) */
export function formatCurrency(amount) {
  const absAmount = Math.abs(amount);
  if (absAmount >= 10000000) return "₹" + (absAmount / 10000000).toFixed(1) + "Cr";
  if (absAmount >= 100000)   return "₹" + (absAmount / 100000).toFixed(1) + "L";
  if (absAmount >= 1000)     return "₹" + Math.round(absAmount).toLocaleString("en-IN");
  
  // Show up to 2 decimal places if the number has a fractional part, otherwise show whole number
  return "₹" + (absAmount % 1 === 0 ? absAmount : absAmount.toFixed(2));
}
