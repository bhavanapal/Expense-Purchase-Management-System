import Vendor from "../models/Vendor.js";
import Purchase from "../models/Purchase.js";

export interface VendorInput {
  vendorName: string;
  contactNumber: string;
  gstin?: string;
  registrationStatus: "Registered" | "Unregistered";
  address: string;
}

// Generate unique vendor ID
const generateVendorId = async (): Promise<string> => {
  const lastVendor = await Vendor.findOne({
    vendorId: /^VEN-/
  }).sort({ createdAt: -1 });

  let nextNumber = 1;

  if (lastVendor) {
    const lastNumber = parseInt(
      lastVendor.vendorId.replace("VEN-", ""),
      10
    );

    nextNumber = lastNumber + 1;
  }

  return `VEN-${String(nextNumber).padStart(4, "0")}`;
};

// ======================================
// CREATE VENDOR
// ======================================

export const createVendor = async (data: VendorInput) => {
  const {
    vendorName,
    contactNumber,
    gstin,
    registrationStatus,
    address
  } = data;

  if (
    !vendorName ||
    !contactNumber ||
    !registrationStatus ||
    !address
  ) {
    throw new Error("All required vendor fields must be provided");
  }

  if (
    registrationStatus === "Registered" &&
    !gstin
  ) {
    throw new Error("GSTIN is required for registered vendors");
  }

  if (gstin) {
    const existingGSTIN = await Vendor.findOne({
      gstin: gstin.toUpperCase()
    });

    if (existingGSTIN) {
      throw new Error("GSTIN already exists");
    }
  }

  const vendorId = await generateVendorId();

  const vendor = await Vendor.create({
  vendorId,
  vendorName,
  contactNumber,
  ...(gstin ? { gstin: gstin.toUpperCase() } : {}),
  registrationStatus,
  address
});

  // const vendor = await Vendor.create({
  //   vendorId,
  //   vendorName,
  //   contactNumber,
  //   gstin: gstin?.toUpperCase(),
  //   registrationStatus,
  //   address
  // });

  return vendor;
};

// ======================================
// GET ALL VENDORS
// ======================================

export const getAllVendors = async () => {
  return await Vendor.find().sort({
    createdAt: -1
  });
};

// ======================================
// GET VENDOR BY ID
// ======================================

export const getVendorById = async (id: string) => {
  const vendor = await Vendor.findById(id);

  if (!vendor) {
    throw new Error("Vendor not found");
  }

  return vendor;
};

// ======================================
// UPDATE VENDOR
// ======================================

export const updateVendor = async (
  id: string,
  data: Partial<VendorInput>
) => {
  const vendor = await Vendor.findById(id);

  if (!vendor) {
    throw new Error("Vendor not found");
  }

  const updatedGSTIN = data.gstin?.toUpperCase();

  if (data.registrationStatus === "Registered") {
    const effectiveGSTIN = updatedGSTIN ?? vendor.gstin;

    if (!effectiveGSTIN) {
      throw new Error("GSTIN is required for registered vendors");
    }
  }

  if (
    updatedGSTIN &&
    updatedGSTIN !== vendor.gstin
  ) {
    const existingGSTIN = await Vendor.findOne({
      gstin: updatedGSTIN,
      _id: { $ne: id }
    });

    if (existingGSTIN) {
      throw new Error("GSTIN already exists");
    }
  }

  Object.assign(vendor, data);

  if (updatedGSTIN) {
    vendor.gstin = updatedGSTIN;
  }

  // if (data.registrationStatus === "Unregistered") {
  //   vendor.gstin = undefined;
  // }

  if (data.registrationStatus === "Unregistered") {
  vendor.set("gstin", undefined);
}
  await vendor.save();

  return vendor;
};

// ======================================
// DELETE VENDOR
// ======================================

export const deleteVendor = async (id: string) => {
  const vendor = await Vendor.findById(id);

  if (!vendor) {
    throw new Error("Vendor not found");
  }

  // Check existing purchases
  const existingPurchase = await Purchase.findOne({
    vendor: vendor._id
  });

  if (existingPurchase) {
    throw new Error(
      "Cannot delete vendor because purchases are linked to this vendor"
    );
  }

  await Vendor.findByIdAndDelete(id);

  return {
    message: "Vendor deleted successfully"
  };
};
