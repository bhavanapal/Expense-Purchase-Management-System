export type PaymentMode = "Cash" | "UPI" | "Bank" | "Card";

export type ResourceType =
  | "expenses"
  | "purchases"
  | "vendors"
  | "transactions";

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role?: string;
}

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data: T;
}

export interface Expense {
  _id: string;
  expenseId: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  paymentMode: PaymentMode;
  gstApplicable: boolean;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  billReference?: string;
}

export interface Purchase {
  _id: string;
  purchaseId: string;
  purchaseDate: string;
  vendor: string;
  invoiceNumber: string;
  purchaseCategory: string;
  taxableAmount: number;
  gstRate: number;
  gstAmount: number;
  invoiceTotal: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: "Paid" | "Partial" | "Unpaid";
}

export interface Vendor {
  _id: string;
  vendorId: string;
  vendorName: string;
  contactNumber: string;
  gstin?: string;
  registrationStatus: "Registered" | "Unregistered";
  address: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  date: string;
  transactionType: "Income" | "Expense" | "Purchase Payment";
  description: string;
  reference?: string;
  paymentMode: PaymentMode;
  amount: number;
  remarks?: string;
}

export interface DashboardData {
  summary: {
    totalExpenses: number;
    totalPurchases: number;
    totalAmountPaid: number;
    outstandingPayments: number;
    cashExpenses?: number;
    onlineExpenses?: number;
    gstPurchases?: number;
    nonGstPurchases?: number;
  };
  monthlyExpenses: {
    month: string;
    amount: number;
  }[];
  expenseCategories: {
    category: string;
    amount: number;
  }[];
  paymentBreakdown?: {
    name: string;
    value: number;
  }[];
}