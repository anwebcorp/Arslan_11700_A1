export const SERVICE_CHARGE_RATE = 0.05;
export const SALES_TAX_RATE = 0.15;

export const calculateOrderTotals = (items, discountPercent = 0) => {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );
  const serviceCharge = subtotal * SERVICE_CHARGE_RATE;
  const salesTax = subtotal * SALES_TAX_RATE;
  const discount = (subtotal * Number(discountPercent || 0)) / 100;

  return {
    subtotal,
    serviceCharge,
    salesTax,
    discount,
    grandTotal: subtotal + serviceCharge + salesTax - discount,
  };
};
