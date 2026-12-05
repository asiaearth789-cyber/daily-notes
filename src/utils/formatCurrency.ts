const nprFormatter = new Intl.NumberFormat('en-NP', {
  style: 'currency',
  currency: 'NPR',
  maximumFractionDigits: 0,
})

export const formatNpr = (amount: number): string => nprFormatter.format(amount)

export const formatCompactNpr = (amount: number): string =>
  amount >= 1000 ? `Rs ${(amount / 1000).toFixed(1)}k` : `Rs ${amount}`
