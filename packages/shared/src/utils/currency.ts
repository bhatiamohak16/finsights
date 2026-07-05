export const formatCurrencyINR = (value: number | string): string => {
  try {
    const amount = typeof value === "string" ? Number(value) : value;
    if (Number.isNaN(amount)) {
      return "₹0";
    }
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(amount);
  } catch (error) {
    return "₹0";
  }
};
