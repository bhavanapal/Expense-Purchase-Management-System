export const calculateGST = (
  amount: number,
  gstRate: number,
  applicable: boolean
) => {
  const gstAmount = applicable
    ? (amount * gstRate) / 100
    : 0;

  return {
    gstAmount: Number(gstAmount.toFixed(2)),
    totalAmount: Number((amount + gstAmount).toFixed(2)),
  };
};

export const calculatePurchase = (
  taxableAmount: number,
  gstRate: number,
  amountPaid: number
) => {
  const gstAmount = (taxableAmount * gstRate) / 100;
  const invoiceTotal = taxableAmount + gstAmount;
  const balanceDue = Math.max(0, invoiceTotal - amountPaid);

  return {
    gstAmount: Number(gstAmount.toFixed(2)),
    invoiceTotal: Number(invoiceTotal.toFixed(2)),
    balanceDue: Number(balanceDue.toFixed(2)),
    paymentStatus:
      balanceDue <= 0
        ? "Paid"
        : amountPaid > 0
          ? "Partial"
          : "Unpaid",
  } as const;
};