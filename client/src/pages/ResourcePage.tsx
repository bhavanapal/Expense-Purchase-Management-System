import { useEffect, useMemo, useState } from "react";

import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";

import type { ResourceType } from "../types";
import { resourceConfig } from "../config/resources";
import type { FieldConfig } from "../config/resources";
import { useResourceStore } from "../stores/resource.store";

import Modal from "../components/common/Model";
import DataTable from "../components/common/DataTable";
import type { Column } from "../components/common/DataTable";
import PageHeader from "../components/common/PageHeader";

import {
  calculateGST,
  calculatePurchase,
} from "../utils/calculations";

import { formatCurrency, formatDate } from "../utils/format";
import { getErrorMessage } from "../utils/format";
import toast from "react-hot-toast";

interface Props {
  resource: ResourceType;
}

const initialForm = (fields: FieldConfig[]) => {
  const values: Record<string, any> = {};

  fields.forEach((field) => {
    if (field.type === "checkbox") {
      values[field.name] = false;
    } else if (field.type === "date") {
      values[field.name] = new Date().toISOString().slice(0, 10);
    } else {
      values[field.name] = "";
    }
  });

  return values;
};

export default function ResourcePage({ resource }: Props) {
  const config = resourceConfig[resource];

  const {
    records,
    loading,
    fetchRecords,
    createRecord,
    updateRecord,
    deleteRecord,
  } = useResourceStore();

  const data = records[resource] ?? [];

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<any>(null);

  const [form, setForm] = useState<Record<string, any>>(
    initialForm(config.fields)
  );

  useEffect(() => {
    void fetchRecords(resource).catch((error) => {
      toast.error(getErrorMessage(error));
    });
  }, [resource, fetchRecords]);

  const filteredData = useMemo(() => {
    return data.filter((record) =>
      Object.values(record).some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    );
  }, [data, search]);

  const gstPreview = calculateGST(
    Number(form.amount || form.taxableAmount || 0),
    Number(form.gstRate || 0),
    resource === "expenses" ? Boolean(form.gstApplicable) : true
  );

  const purchasePreview = calculatePurchase(
    Number(form.taxableAmount || 0),
    Number(form.gstRate || 0),
    Number(form.amountPaid || 0)
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(initialForm(config.fields));
    setOpen(true);
  };

  const openEdit = (record: any) => {
    setEditingId(record._id);
    setForm({
      ...initialForm(config.fields),
      ...record,
      ...(resource === "purchases" && {
        vendor: record.vendor?._id ?? record.vendor,
      }),
    });
    setOpen(true);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();

    const payload: Record<string, unknown> = { ...form };

    config.fields.forEach((field) => {
      if (field.type === "number") {
        payload[field.name] = Number(form[field.name] || 0);
      }
    });

    if (resource === "expenses") {
      const calculated = calculateGST(
        Number(form.amount),
        Number(form.gstRate || 0),
        Boolean(form.gstApplicable)
      );

      payload.gstAmount = calculated.gstAmount;
      payload.totalAmount = calculated.totalAmount;

      if (!form.gstApplicable) {
        payload.gstRate = 0;
      }
    }

    if (resource === "purchases") {
      Object.assign(payload, purchasePreview);
    }

    if (resource === "transactions") {
      payload.amount = Number(form.amount);
    }

    try {
      if (editingId) {
        await updateRecord(resource, editingId, payload);
        toast.success("Record updated successfully");
      } else {
        await createRecord(resource, payload);
        toast.success("Record created successfully");
      }

      setOpen(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    try {
      await deleteRecord(resource, id);
      toast.success("Record deleted successfully");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const columns: Column<any>[] = config.columns.map((key) => ({
    label: key.replace(/([A-Z])/g, " $1"),
    render: (row) => {
      const value = row[key];

      if (key.toLowerCase().includes("amount") ||
          ["invoiceTotal", "balanceDue", "totalAmount"].includes(key)) {
        return (
          <span className="font-medium">
            {formatCurrency(Number(value))}
          </span>
        );
      }

      if (key.toLowerCase().includes("date")) {
        return formatDate(value);
      }

      if (key === "vendor" && value && typeof value === "object") {
        return value.vendorName ?? value.vendorId ?? "-";
      }

      return (
        <span className="text-slate-700">
          {String(value ?? "-")}
        </span>
      );
    },
  }));

  return (
    <div>
      <PageHeader
        title={config.title}
        description={config.description}
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add {config.title.slice(0, -1)}
          </button>
        }
      />

      <div className="mb-5 flex items-center gap-3 rounded-xl border bg-white px-4">
        <Search size={19} className="text-slate-400" />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={`Search ${config.title.toLowerCase()}...`}
          className="w-full py-3 outline-none"
        />
      </div>

      {loading && data.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center text-slate-500">
          Loading records...
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filteredData}
          getKey={(row) => row._id}
          actions={(row) => (
            <div className="flex items-center gap-3">
              <button
                title="View"
                onClick={() => setViewing(row)}
                className="text-slate-500 hover:text-blue-600"
              >
                <Eye size={18} />
              </button>

              <button
                title="Edit"
                onClick={() => openEdit(row)}
                className="text-slate-500 hover:text-emerald-600"
              >
                <Pencil size={18} />
              </button>

              <button
                title="Delete"
                onClick={() => void remove(row._id)}
                className="text-slate-500 hover:text-red-600"
              >
                <Trash2 size={18} />
              </button>
            </div>
          )}
        />
      )}

      <Modal
        open={open}
        title={`${editingId ? "Edit" : "Add"} ${config.title}`}
        onClose={() => setOpen(false)}
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map((field) => (
              <div
                key={field.name}
                className={field.type === "textarea" ? "sm:col-span-2" : ""}
              >
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {field.label}
                  {field.required && <span className="text-red-500"> *</span>}
                </label>

                {field.type === "select" ? (
                  <select
                    required={field.required}
                    value={form[field.name] ?? ""}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        [field.name]: event.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500"
                  >
                    <option value="">Select {field.label}</option>

                    {field.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : field.type === "checkbox" ? (
                  <label className="flex items-center gap-2 rounded-lg border p-3">
                    <input
                      type="checkbox"
                      checked={Boolean(form[field.name])}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          [field.name]: event.target.checked,
                        }))
                      }
                    />
                    <span className="text-sm">Yes</span>
                  </label>
                ) : field.type === "textarea" ? (
                  <textarea
                    required={field.required}
                    value={form[field.name] ?? ""}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        [field.name]: event.target.value,
                      }))
                    }
                    rows={3}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500"
                  />
                ) : (
                  <input
                    type={field.type}
                    required={field.required}
                    min={field.type === "number" ? 0 : undefined}
                    step={field.type === "number" ? "0.01" : undefined}
                    value={form[field.name] ?? ""}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        [field.name]:
                          field.type === "number"
                            ? event.target.value
                            : event.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500"
                  />
                )}
              </div>
            ))}
          </div>

          {resource === "expenses" && (
            <div className="rounded-xl bg-blue-50 p-4 text-sm">
              <div className="flex justify-between">
                <span>GST Amount</span>
                <strong>{formatCurrency(gstPreview.gstAmount)}</strong>
              </div>

              <div className="mt-2 flex justify-between">
                <span>Total Amount</span>
                <strong>{formatCurrency(gstPreview.totalAmount)}</strong>
              </div>
            </div>
          )}

          {resource === "purchases" && (
            <div className="space-y-2 rounded-xl bg-blue-50 p-4 text-sm">
              <div className="flex justify-between">
                <span>GST Amount</span>
                <strong>{formatCurrency(purchasePreview.gstAmount)}</strong>
              </div>

              <div className="flex justify-between">
                <span>Invoice Total</span>
                <strong>{formatCurrency(purchasePreview.invoiceTotal)}</strong>
              </div>

              <div className="flex justify-between">
                <span>Balance Due</span>
                <strong>{formatCurrency(purchasePreview.balanceDue)}</strong>
              </div>

              <div className="flex justify-between">
                <span>Payment Status</span>
                <strong>{purchasePreview.paymentStatus}</strong>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border px-5 py-2.5 text-sm"
            >
              Cancel
            </button>

            <button
              disabled={loading}
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {loading ? "Saving..." : editingId ? "Update" : "Save"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(viewing)}
        title={`${config.title} Details`}
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="grid gap-4 sm:grid-cols-2">
            {Object.entries(viewing)
              .filter(([key]) => !["_id", "__v", "user", "createdAt", "updatedAt"].includes(key))
              .map(([key, value]) => (
                <div key={key} className="border-b pb-3">
                  <p className="text-xs uppercase text-slate-400">
                    {key.replace(/([A-Z])/g, " $1")}
                  </p>
                  <p className="mt-1 break-words text-sm font-medium">
                    {value === null || value === undefined
                      ? "-"
                      : typeof value === "object"
                        ? JSON.stringify(value)
                        : String(value)}
                  </p>
                </div>
              ))}
          </div>
        )}
      </Modal>
    </div>
  );
}