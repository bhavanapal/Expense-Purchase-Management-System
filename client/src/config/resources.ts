import type { ResourceType } from "../types";

export interface FieldConfig {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "textarea" | "checkbox";
  options?: string[];
  required?: boolean;
  readOnly?: boolean;
  placeholder?: string;
}

export interface ResourceConfig {
  title: string;
  description: string;
  idField: string;
  fields: FieldConfig[];
  columns: string[];
}

export const resourceConfig: Record<ResourceType, ResourceConfig> = {
  expenses: {
    title: "Expenses",
    description: "Manage daily business expenses.",
    idField: "expenseId",
    columns: [
      "expenseId",
      "date",
      "description",
      "category",
      "totalAmount",
      "paymentMode",
    ],
    fields: [
      { name: "date", label: "Expense Date", type: "date", required: true },
      { name: "description", label: "Description", type: "text", required: true },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: [
          "Rent",
          "Electricity",
          "Internet",
          "Travel",
          "Stationery",
          "Maintenance",
          "Employee Expenses",
          "Miscellaneous",
        ],
        required: true,
      },
      { name: "amount", label: "Amount", type: "number", required: true },
      {
        name: "paymentMode",
        label: "Payment Mode",
        type: "select",
        options: ["Cash", "UPI", "Bank", "Card"],
        required: true,
      },
      {
        name: "gstApplicable",
        label: "GST Applicable",
        type: "checkbox",
      },
      {
        name: "gstRate",
        label: "GST Rate (%)",
        type: "select",
        options: ["0", "5", "12", "18", "28"],
      },
      { name: "billReference", label: "Bill Reference", type: "text" },
    ],
  },

  purchases: {
    title: "Purchases",
    description: "Manage vendor purchases and outstanding payments.",
    idField: "purchaseId",
    columns: [
      "purchaseId",
      "purchaseDate",
      "invoiceNumber",
      "purchaseCategory",
      "invoiceTotal",
      "amountPaid",
      "balanceDue",
      "paymentStatus",
    ],
    fields: [
      {
        name: "purchaseDate",
        label: "Purchase Date",
        type: "date",
        required: true,
      },
      { name: "vendor", label: "Vendor ID", type: "text", required: true },
      {
        name: "invoiceNumber",
        label: "Invoice Number",
        type: "text",
        required: true,
      },
      {
        name: "purchaseCategory",
        label: "Purchase Category",
        type: "text",
        required: true,
      },
      {
        name: "taxableAmount",
        label: "Taxable Amount",
        type: "number",
        required: true,
      },
      {
        name: "gstRate",
        label: "GST Rate (%)",
        type: "select",
        options: ["0", "5", "12", "18", "28"],
      },
      {
        name: "amountPaid",
        label: "Initial Amount Paid",
        type: "number",
      },
    ],
  },

  vendors: {
    title: "Vendors",
    description: "Manage your company vendor information.",
    idField: "vendorId",
    columns: [
      "vendorId",
      "vendorName",
      "contactNumber",
      "gstin",
      "registrationStatus",
    ],
    fields: [
      { name: "vendorName", label: "Vendor Name", type: "text", required: true },
      {
        name: "contactNumber",
        label: "Contact Number",
        type: "text",
        required: true,
      },
      { name: "gstin", label: "GSTIN", type: "text" },
      {
        name: "registrationStatus",
        label: "Registration Status",
        type: "select",
        options: ["Registered", "Unregistered"],
        required: true,
      },
      {
        name: "address",
        label: "Address",
        type: "textarea",
        required: true,
      },
    ],
  },

  transactions: {
    title: "Transactions",
    description: "Track business income, expenses and purchase payments.",
    idField: "transactionId",
    columns: [
      "transactionId",
      "date",
      "transactionType",
      "description",
      "paymentMode",
      "amount",
    ],
    fields: [
      { name: "date", label: "Transaction Date", type: "date", required: true },
      {
        name: "transactionType",
        label: "Transaction Type",
        type: "select",
        options: ["Income", "Expense", "Purchase Payment"],
        required: true,
      },
      { name: "description", label: "Description", type: "text", required: true },
      {
        name: "reference",
        label: "Expense/Purchase Reference",
        type: "text",
      },
      {
        name: "paymentMode",
        label: "Payment Mode",
        type: "select",
        options: ["Cash", "UPI", "Bank", "Card"],
        required: true,
      },
      { name: "amount", label: "Amount", type: "number", required: true },
      { name: "remarks", label: "Remarks", type: "textarea" },
    ],
  },
};