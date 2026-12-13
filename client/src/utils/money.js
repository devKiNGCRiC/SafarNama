export const rupees = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;
