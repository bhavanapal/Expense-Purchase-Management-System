import { createConnection } from "./config/db.js";
import mongoose from "mongoose";
import User from "./models/User.js";
import { createVendor } from "./services/vendor.service.js";
import type { VendorInput } from "./services/vendor.service.js";
import { createExpense } from "./services/expense.service.js";
import { createPurchase } from "./services/purchase.service.js";
import { createTransaction } from "./services/transaction.service.js";

// ======================================
// SAMPLE VENDOR DATA
// ======================================

const vendorSampleData : VendorInput[]=[
  {
    vendorName: "ABC Technologies",
    contactNumber: "9876543210",
    gstin: "09ABCDE1234F1Z5",
    registrationStatus: "Registered",
    address: "Agra, Uttar Pradesh"
  },
  {
    vendorName: "Sharma Electricals",
    contactNumber: "9876543211",
    gstin: "09BCDEF2345G1Z6",
    registrationStatus: "Registered",
    address: "Delhi, India"
  },
  {
    vendorName: "City Office Supplies",
    contactNumber: "9876543212",
    registrationStatus: "Unregistered",
    address: "Agra, Uttar Pradesh"
  },
  {
    vendorName: "Reliable Internet Services",
    contactNumber: "9876543213",
    gstin: "09CDEFG3456H1Z7",
    registrationStatus: "Registered",
    address: "Noida, Uttar Pradesh"
  },
  {
    vendorName: "Modern Furniture House",
    contactNumber: "9876543214",
    gstin: "09DEFGH4567J1Z8",
    registrationStatus: "Registered",
    address: "Mathura, Uttar Pradesh"
  }
];

// ======================================
// SAMPLE EXPENSE DATA
// ======================================

const expenseSampleData = [
  {
    description: "Rent for office",
    category: "Rent",
    amount: 15000,
    paymentMode: "Bank",
    gstApplicable: true,
    gstRate: 18
  },
  {
    description: "Electricity bill",
    category: "Electricity",
    amount: 3500,
    paymentMode: "UPI",
    gstApplicable: true,
    gstRate: 18
  },
  {
    description: "Office internet",
    category: "Internet",
    amount: 1200,
    paymentMode: "UPI",
    gstApplicable: true,
    gstRate: 18
  },
  {
    description: "Employee travel",
    category: "Travel",
    amount: 2500,
    paymentMode: "Cash",
    gstApplicable: false,
    gstRate: 0
  },
  {
    description: "Office stationery",
    category: "Stationery",
    amount: 1800,
    paymentMode: "Cash",
    gstApplicable: false,
    gstRate: 0
  },
  {
    description: "AC maintenance",
    category: "Maintenance",
    amount: 4000,
    paymentMode: "Card",
    gstApplicable: true,
    gstRate: 18
  },
  {
    description: "Employee reimbursement",
    category: "Employee Expenses",
    amount: 6000,
    paymentMode: "Bank",
    gstApplicable: false,
    gstRate: 0
  },
  {
    description: "Office cleaning",
    category: "Miscellaneous",
    amount: 1500,
    paymentMode: "Cash",
    gstApplicable: false,
    gstRate: 0
  },
  {
    description: "Monthly office rent",
    category: "Rent",
    amount: 15000,
    paymentMode: "Bank",
    gstApplicable: true,
    gstRate: 18
  },
  {
    description: "Electricity bill December",
    category: "Electricity",
    amount: 2800,
    paymentMode: "UPI",
    gstApplicable: true,
    gstRate: 18
  },
  {
    description: "Internet renewal",
    category: "Internet",
    amount: 2400,
    paymentMode: "Card",
    gstApplicable: true,
    gstRate: 18
  },
  {
    description: "Client meeting travel",
    category: "Travel",
    amount: 3200,
    paymentMode: "Cash",
    gstApplicable: false,
    gstRate: 0
  },
  {
    description: "Printer paper and pens",
    category: "Stationery",
    amount: 950,
    paymentMode: "UPI",
    gstApplicable: false,
    gstRate: 0
  },
  {
    description: "Office repair",
    category: "Maintenance",
    amount: 5200,
    paymentMode: "Bank",
    gstApplicable: true,
    gstRate: 18
  },
  {
    description: "Employee food reimbursement",
    category: "Employee Expenses",
    amount: 1800,
    paymentMode: "Cash",
    gstApplicable: false,
    gstRate: 0
  }
];

// ======================================
// SAMPLE PURCHASE DATA
// ======================================

const purchaseSampleData = [
  {
    vendorIndex: 0,
    invoiceNumber: "SEED-INV-001",
    purchaseCategory: "Software",
    taxableAmount: 20000,
    gstApplicable: true,
    gstRate: 18
  },
  {
    vendorIndex: 1,
    invoiceNumber: "SEED-INV-002",
    purchaseCategory: "Electrical Equipment",
    taxableAmount: 10000,
    gstApplicable: true,
    gstRate: 18
  },
  {
    vendorIndex: 2,
    invoiceNumber: "SEED-INV-003",
    purchaseCategory: "Stationery",
    taxableAmount: 5000,
    gstApplicable: false,
    gstRate: 0
  },
  {
    vendorIndex: 3,
    invoiceNumber: "SEED-INV-004",
    purchaseCategory: "Internet Equipment",
    taxableAmount: 15000,
    gstApplicable: true,
    gstRate: 18
  },
  {
    vendorIndex: 4,
    invoiceNumber: "SEED-INV-005",
    purchaseCategory: "Furniture",
    taxableAmount: 25000,
    gstApplicable: true,
    gstRate: 18
  },
  {
    vendorIndex: 0,
    invoiceNumber: "SEED-INV-006",
    purchaseCategory: "Software Subscription",
    taxableAmount: 8000,
    gstApplicable: false,
    gstRate: 0
  },
  {
    vendorIndex: 1,
    invoiceNumber: "SEED-INV-007",
    purchaseCategory: "Office Equipment",
    taxableAmount: 12000,
    gstApplicable: true,
    gstRate: 18
  },
  {
    vendorIndex: 4,
    invoiceNumber: "SEED-INV-008",
    purchaseCategory: "Office Furniture",
    taxableAmount: 6000,
    gstApplicable: false,
    gstRate: 0
  }
];

// ======================================
// SAMPLE PURCHASE PAYMENT DATA
// ======================================

const purchasePaymentData = [
  { purchaseIndex: 0, amount: 11800, paymentMode: "Bank" },
  { purchaseIndex: 0, amount: 11800, paymentMode: "UPI" },

  { purchaseIndex: 1, amount: 11800, paymentMode: "Cash" },

  { purchaseIndex: 2, amount: 2000, paymentMode: "UPI" },
  { purchaseIndex: 2, amount: 1500, paymentMode: "Cash" },

  { purchaseIndex: 3, amount: 8850, paymentMode: "Bank" },
  { purchaseIndex: 3, amount: 8850, paymentMode: "Card" },

  { purchaseIndex: 4, amount: 10000, paymentMode: "Bank" },
  { purchaseIndex: 4, amount: 5000, paymentMode: "UPI" }
];

// ======================================
// MAIN SEED FUNCTION
// ======================================

async function seedDatabase() {
  try {

    // 1. CONNECT DATABASE
    await createConnection();

    console.log("MongoDB connected successfully");

    // 2. GET EXISTING USER
    const user = await User.findOne();

    if (!user) {
      throw new Error(
        "No user found. Please register before running seed."
      );
    }

    const userId = user._id.toString();

    console.log("Seeding data for:", user.email);

    // ==================================
    // 3. CREATE VENDORS
    // ==================================

    const vendors = [];

    for (const vendorData of vendorSampleData) {
      const vendor = await createVendor(vendorData);
      vendors.push(vendor);
    }

    console.log("5 vendors created successfully");

    // ==================================
    // 4. CREATE EXPENSES
    // ==================================

    for (let i = 0; i < expenseSampleData.length; i++) {

      const item = expenseSampleData[i];

      if (!item) {
        throw new Error(`Expense ${i + 1} not found`);
      }

      await createExpense(userId, {
        date: new Date(2026, 11, i + 1),
        description: item.description,
        category: item.category,
        amount: item.amount,
        paymentMode: item.paymentMode,
        gstApplicable: item.gstApplicable,
        gstRate: item.gstRate,
        billReference: `SEED-BILL-${i + 1}`
      });
    }

    console.log("15 expenses created successfully");

    // ==================================
    // 5. CREATE PURCHASES
    // ==================================

    const purchases = [];

    for (let i = 0; i < purchaseSampleData.length; i++) {

      const item = purchaseSampleData[i];

      if (!item) {
        throw new Error(`Purchase ${i + 1} not found`);
      }

      const vendor = vendors[item.vendorIndex];

      if (!vendor) {
        throw new Error(
          `Vendor ${item.vendorIndex} not found`
        );
      }

      const purchase = await createPurchase(userId, {
        purchaseDate: new Date(2026, 11, i + 1),
        vendor: vendor._id,
        invoiceNumber: item.invoiceNumber,
        purchaseCategory: item.purchaseCategory,
        taxableAmount: item.taxableAmount,
        gstApplicable: item.gstApplicable,
        gstRate: item.gstRate
      });

      purchases.push(purchase);
    }

    console.log("8 purchases created successfully");

    // ==================================
    // 6. CREATE PURCHASE PAYMENT TRANSACTIONS
    // ==================================

    for (let i = 0; i < purchasePaymentData.length; i++) {

      const payment = purchasePaymentData[i];

      if (!payment) {
        throw new Error(`Payment ${i + 1} not found`);
      }

      const purchase = purchases[payment.purchaseIndex];

      if (!purchase) {
        throw new Error(
          `Purchase ${payment.purchaseIndex} not found`
        );
      }

      await createTransaction(userId, {
        date: new Date(2026, 11, i + 10),
        transactionType: "Purchase Payment",
        description: `Payment for ${purchase.purchaseId}`,
        reference: purchase.purchaseId,
        paymentMode: payment.paymentMode,
        amount: payment.amount,
        remarks: "Sample purchase payment"
      });
    }

    console.log("9 purchase payment transactions created");

    // ==================================
    // 7. CREATE INCOME TRANSACTION
    // ==================================

    await createTransaction(userId, {
      date: new Date(2026, 11, 25),
      transactionType: "Income",
      description: "Client service payment",
      reference: "CLIENT-RECEIPT-001",
      paymentMode: "Bank",
      amount: 50000,
      remarks: "Sample client payment"
    });

    console.log("1 income transaction created");

    // ==================================
    // SUCCESS SUMMARY
    // ==================================

    console.log("--------------------------------");
    console.log("DATABASE SEED COMPLETED");
    console.log("--------------------------------");
    console.log("Vendors: 5");
    console.log("Expenses: 15");
    console.log("Purchases: 8");
    console.log("Transactions: 10");
    console.log("--------------------------------");

  } catch (error) {

    console.error("Database seeding failed:", error);

    process.exitCode = 1;

  } finally {

    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
}

// RUN SEED
seedDatabase();
























// import mongoose from "mongoose";

// // Import existing services
// import { createVendor } from  "../services/vendor.service.js";
// import { createExpense } from "../services/expense.service.js";
// import { createPurchase} from "../services/purchase.service.js";
// import { createTransaction } from "../services/transaction.service.js";
// import { getUserById } from "../api/v1/controllers/user.controller.js";

// ======================================
// SAMPLE VENDOR DATA
// ======================================

// const vendorSampleData = [
//   {
//     vendorName: "ABC Technologies",
//     contactNumber: "9876543210",
//     gstin: "09ABCDE1234F1Z5",
//     registrationStatus: "Registered",
//     address: "Agra, Uttar Pradesh"
//   },
//   {
//     vendorName: "Sharma Electricals",
//     contactNumber: "9876543211",
//     gstin: "09BCDEF2345G1Z6",
//     registrationStatus: "Registered",
//     address: "Delhi, India"
//   },
//   {
//     vendorName: "City Office Supplies",
//     contactNumber: "9876543212",
//     registrationStatus: "Unregistered",
//     address: "Agra, Uttar Pradesh"
//   },
//   {
//     vendorName: "Reliable Internet Services",
//     contactNumber: "9876543213",
//     gstin: "09CDEFG3456H1Z7",
//     registrationStatus: "Registered",
//     address: "Noida, Uttar Pradesh"
//   },
//   {
//     vendorName: "Modern Furniture House",
//     contactNumber: "9876543214",
//     gstin: "09DEFGH4567J1Z8",
//     registrationStatus: "Registered",
//     address: "Mathura, Uttar Pradesh"
//   }
// ];

// ======================================
// SAMPLE EXPENSE DATA
// ======================================

// const expenseSampleData = [
//   ["Rent for office", "Rent", 15000, "Bank", true, 18],
//   ["Electricity bill", "Electricity", 3500, "UPI", true, 18],
//   ["Office internet", "Internet", 1200, "UPI", true, 18],
//   ["Employee travel", "Travel", 2500, "Cash", false, 0],
//   ["Office stationery", "Stationery", 1800, "Cash", false, 0],
//   ["AC maintenance", "Maintenance", 4000, "Card", true, 18],
//   ["Employee reimbursement", "Employee Expenses", 6000, "Bank", false, 0],
//   ["Office cleaning", "Miscellaneous", 1500, "Cash", false, 0],
//   ["Monthly office rent", "Rent", 15000, "Bank", true, 18],
//   ["Electricity bill December", "Electricity", 2800, "UPI", true, 18],
//   ["Internet renewal", "Internet", 2400, "Card", true, 18],
//   ["Client meeting travel", "Travel", 3200, "Cash", false, 0],
//   ["Printer paper and pens", "Stationery", 950, "UPI", false, 0],
//   ["Office repair", "Maintenance", 5200, "Bank", true, 18],
//   ["Employee food reimbursement", "Employee Expenses", 1800, "Cash", false, 0]
// ] as const;

// ======================================
// SAMPLE PURCHASE DATA
// ======================================

// const purchaseSampleData = [
//   {
//     vendorIndex: 0,
//     invoiceNumber: "SEED-INV-001",
//     purchaseCategory: "Software",
//     taxableAmount: 20000,
//     gstApplicable: true,
//     gstRate: 18
//   },
//   {
//     vendorIndex: 1,
//     invoiceNumber: "SEED-INV-002",
//     purchaseCategory: "Electrical Equipment",
//     taxableAmount: 10000,
//     gstApplicable: true,
//     gstRate: 18
//   },
//   {
//     vendorIndex: 2,
//     invoiceNumber: "SEED-INV-003",
//     purchaseCategory: "Stationery",
//     taxableAmount: 5000,
//     gstApplicable: false,
//     gstRate: 0
//   },
//   {
//     vendorIndex: 3,
//     invoiceNumber: "SEED-INV-004",
//     purchaseCategory: "Internet Equipment",
//     taxableAmount: 15000,
//     gstApplicable: true,
//     gstRate: 18
//   },
//   {
//     vendorIndex: 4,
//     invoiceNumber: "SEED-INV-005",
//     purchaseCategory: "Furniture",
//     taxableAmount: 25000,
//     gstApplicable: true,
//     gstRate: 18
//   },
//   {
//     vendorIndex: 0,
//     invoiceNumber: "SEED-INV-006",
//     purchaseCategory: "Software Subscription",
//     taxableAmount: 8000,
//     gstApplicable: false,
//     gstRate: 0
//   },
//   {
//     vendorIndex: 1,
//     invoiceNumber: "SEED-INV-007",
//     purchaseCategory: "Office Equipment",
//     taxableAmount: 12000,
//     gstApplicable: true,
//     gstRate: 18
//   },
//   {
//     vendorIndex: 4,
//     invoiceNumber: "SEED-INV-008",
//     purchaseCategory: "Office Furniture",
//     taxableAmount: 6000,
//     gstApplicable: false,
//     gstRate: 0
//   }
// ];

// ======================================
// SAMPLE PURCHASE PAYMENT DATA
// ======================================

// const purchasePaymentData = [
//   {
//     purchaseIndex: 0,
//     amount: 11800,
//     paymentMode: "Bank"
//   },
//   {
//     purchaseIndex: 0,
//     amount: 11800,
//     paymentMode: "UPI"
//   },
//   {
//     purchaseIndex: 1,
//     amount: 11800,
//     paymentMode: "Cash"
//   },
//   {
//     purchaseIndex: 2,
//     amount: 2000,
//     paymentMode: "UPI"
//   },
//   {
//     purchaseIndex: 2,
//     amount: 1500,
//     paymentMode: "Cash"
//   },
//   {
//     purchaseIndex: 3,
//     amount: 17700,
//     paymentMode: "Bank"
//   },
//   {
//     purchaseIndex: 3,
//     amount: 17700,
//     paymentMode: "Card"
//   },
//   {
//     purchaseIndex: 4,
//     amount: 10000,
//     paymentMode: "Bank"
//   },
//   {
//     purchaseIndex: 4,
//     amount: 5000,
//     paymentMode: "UPI"
//   },
//   {
//     purchaseIndex: 0,
//     amount: 1,
//     paymentMode: "Cash"
//   }
// ];

// ======================================
// MAIN SEED FUNCTION
// ======================================

// async function seedDatabase() {
//   try {
//     if (!process.env.MONGO_URI) {
//       throw new Error("MONGO_URI is missing in .env");
//     }

//     await mongoose.connect(process.env.MONGO_URI);

//     console.log("MongoDB connected successfully");

    // ==================================
    // 1. CREATE VENDORS
    // ==================================

    // const vendors = [];

    // for (const vendorData of vendorSampleData) {
    //   const vendor = await createVendor(vendorData);
    //   vendors.push(vendor);
    // }

    // console.log("5 vendors created successfully");

    // ==================================
    // 2. CREATE EXPENSES
    // ==================================

    // for (let i = 0; i < expenseSampleData.length; i++) {
    //   const [
    //     description,
    //     category,
    //     amount,
    //     paymentMode,
    //     gstApplicable,
    //     gstRate
    //   ] = expenseSampleData[i];

    //   await createExpense({
    //     date: new Date(2026, 11, i + 1),
    //     description,
    //     category,
    //     amount,
    //     paymentMode,
    //     gstApplicable,
    //     gstRate,
    //     billReference: `SEED-BILL-${i + 1}`
    //   });
    // }

    // ==================================
// 2. CREATE EXPENSES
// ==================================

// ==================================
// // 2. CREATE EXPENSES
// // ==================================

// for (let i = 0; i < expenseSampleData.length; i++) {
//   const item = expenseSampleData[i];

//   if (!item) {
//     throw new Error(`Expense ${i + 1} not found`);
//   }

//   await createExpense(userId, {
//     date: new Date(2026, 11, i + 1),
//     description: item.description,
//     category: item.category,
//     amount: item.amount,
//     paymentMode: item.paymentMode,
//     gstApplicable: item.gstApplicable,
//     gstRate: item.gstRate,
//     billReference: `SEED-BILL-${i + 1}`
//   });
// }

// console.log("15 expenses created successfully");

 

//     // console.log("15 expenses created successfully");

//     // ==================================
//     // 3. CREATE PURCHASES
//     // ==================================

//     const purchases = [];

//     for (let i = 0; i < purchaseSampleData.length; i++) {
//       const item = purchaseSampleData[i];

//       const purchase = await createPurchase({
//         purchaseDate: new Date(2026, 11, i + 1),
//         vendor: vendors[item.vendorIndex]._id,
//         invoiceNumber: item.invoiceNumber,
//         purchaseCategory: item.purchaseCategory,
//         taxableAmount: item.taxableAmount,
//         gstApplicable: item.gstApplicable,
//         gstRate: item.gstRate
//       });

//       purchases.push(purchase);
//     }

//     console.log("8 purchases created successfully");

//     // ==================================
//     // 4. CREATE PURCHASE PAYMENTS
//     // ==================================

//     for (let i = 0; i < purchasePaymentData.length - 1; i++) {
//       const payment = purchasePaymentData[i];

//       const purchase = purchases[payment.purchaseIndex];

//       await createTransaction({
//         date: new Date(2026, 11, i + 10),
//         transactionType: "Purchase Payment",
//         description: `Payment for ${purchase.purchaseId}`,
//         reference: purchase.purchaseId,
//         referenceId: purchase._id,
//         paymentMode: payment.paymentMode,
//         amount: payment.amount,
//         remarks: "Sample purchase payment"
//       });
//     }

//     console.log("9 purchase payment transactions created");

//     // ==================================
//     // 5. CREATE INCOME TRANSACTION
//     // ==================================

//     await createTransaction({
//       date: new Date(2026, 11, 25),
//       transactionType: "Income",
//       description: "Client service payment",
//       paymentMode: "Bank",
//       amount: 50000,
//       remarks: "Sample client payment"
//     });

//     console.log("1 income transaction created");

//     console.log("--------------------------------");
//     console.log("DATABASE SEED COMPLETED");
//     console.log("--------------------------------");
//     console.log("Vendors: 5");
//     console.log("Expenses: 15");
//     console.log("Purchases: 8");
//     console.log("Transactions: 10");
//     console.log("--------------------------------");

//   } catch (error) {
//     console.error("Database seeding failed:", error);
//     process.exitCode = 1;
//   } finally {
//     await mongoose.disconnect();
//   }
// }

// seedDatabase();
