export const roundMoney = (amount: number): number => {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
};

export const calculateGST = (
  amount: number,
  gstApplicable: boolean,
  gstRate: number
) => {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  if (!gstApplicable) {
    return {
      gstRate: 0,
      gstAmount: 0,
      totalAmount: roundMoney(amount)
    };
  }

  if (!Number.isFinite(gstRate) || gstRate < 0 || gstRate > 100) {
    throw new Error("GST rate must be between 0 and 100");
  }

  const gstAmount = roundMoney((amount * gstRate) / 100);

  return {
    gstRate,
    gstAmount,
    totalAmount: roundMoney(amount + gstAmount)
  };
};

export const calculatePaymentStatus = (
  invoiceTotal: number,
  amountPaid: number
): {
  balanceDue: number;
  paymentStatus: "Paid" | "Partial" | "Unpaid";
} => {
  if (
    amountPaid < 0 ||
    amountPaid > invoiceTotal
  ) {
    throw new Error("Invalid paid amount");
  }

  const balanceDue = roundMoney(invoiceTotal - amountPaid);

  return {
    balanceDue,
    paymentStatus:
      balanceDue === 0
        ? "Paid"
        : amountPaid > 0
        ? "Partial"
        : "Unpaid"
  };
};