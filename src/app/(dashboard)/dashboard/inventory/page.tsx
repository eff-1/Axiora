"use client";

import { useState, useEffect } from "react";
import { FolderKanbanIcon, PlusIcon, AlertTriangleIcon, DollarSignIcon, ZapIcon, XIcon, SearchIcon } from "@/components/ui/icons";
import { TableRowSkeleton } from "@/components/ui/skeleton-loader";
import { AxioraSelect } from "@/components/ui/AxioraSelect";

interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  supplier: string;
  status: string;
  createdAt: string;
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [log, setLog] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Hardware");
  const [stock, setStock] = useState("");
  const [reorderLevel, setReorderLevel] = useState("10");
  const [unitPrice, setUnitPrice] = useState("");
  const [supplier, setSupplier] = useState("HafTech Logistics Ltd");

  useEffect(() => {
    fetchInventoryItems();
  }, []);

  async function fetchInventoryItems() {
    try {
      const res = await fetch("/api/inventory/items");
      const data = await res.json();
      if (data.success && Array.isArray(data.items)) {
        setItems(data.items);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateItem(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !sku.trim() || !stock || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/inventory/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          sku,
          category,
          stock,
          reorderLevel,
          unitPrice,
          supplier,
        }),
      });

      const data = await res.json();
      if (data.success && data.item) {
        setItems((prev) => [data.item, ...prev]);
        const isLow = Number(stock) <= Number(reorderLevel);
        setLog(
          `✨ Added ${data.item.name} (${data.item.sku}). ${
            isLow ? "⚠️ Stock at reorder level — event `inventory.low_stock` emitted!" : "Stock healthy."
          }`
        );
        setShowAddModal(false);
        setName("");
        setSku("");
        setStock("");
        setUnitPrice("");
      } else {
        setLog(`❌ ${data.error || "Failed to add inventory item"}`);
      }
    } catch {
      setLog("❌ Connection error adding item.");
    } finally {
      setSubmitting(false);
    }
  }

  const totalValuation = items.reduce((sum, item) => sum + item.stock * item.unitPrice, 0);
  const lowStockItems = items.filter((item) => item.stock <= item.reorderLevel);

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-greeting">
          <span>Inventory & Supply Chain</span>
        </h1>
        <p className="dashboard-subtitle">
          Phase 3 Enterprise — Manage stock items, SKUs, reorder levels, suppliers & AI low-stock triggers.
        </p>
      </div>

      {log && (
        <div
          style={{
            padding: "var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "rgba(0, 191, 166, 0.15)",
            border: "1px solid rgba(0, 191, 166, 0.3)",
            color: "var(--color-brand-primary)",
            fontSize: "var(--text-xs)",
            fontFamily: "var(--font-mono)",
            marginBottom: "var(--space-5)",
          }}
        >
          {log}
        </div>
      )}

      {/* KPI METRICS */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Stock Items</span>
            <div className="kpi-card-icon"><FolderKanbanIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">{items.length}</div>
          <span className="kpi-card-change positive">Tracked SKUs</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Inventory Valuation</span>
            <div className="kpi-card-icon"><DollarSignIcon size={18} /></div>
          </div>
          <div className="kpi-card-value">${totalValuation.toLocaleString()}</div>
          <span className="kpi-card-change positive">Realized asset value</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Low Stock Alerts</span>
            <div className="kpi-card-icon" style={{ background: "var(--color-danger-subtle)", color: "var(--color-danger-text)" }}>
              <AlertTriangleIcon size={18} />
            </div>
          </div>
          <div className="kpi-card-value">{lowStockItems.length}</div>
          <span className="kpi-card-change negative">Reorder required</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-card-header">
            <span className="kpi-card-label">Supply Chain AI</span>
            <div className="kpi-card-icon"><ZapIcon size={18} /></div>
          </div>
          <div className="kpi-card-value" style={{ color: "var(--color-brand-primary)" }}>Active</div>
          <span className="kpi-card-change positive">Automated replenishment</span>
        </div>
      </div>

      {/* INVENTORY TABLE */}
      <div className="dash-card">
        <div className="dash-card-header" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h2 className="dash-card-title">Stock Ledger & SKUs</h2>
          </div>

          {/* SEARCH INPUT BAR */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "var(--color-bg-secondary)", padding: "4px 10px", borderRadius: "var(--radius-md)", border: "1px solid var(--color-surface-border)", flex: "1 1 200px", maxWidth: "320px" }}>
            <SearchIcon size={14} color="var(--color-text-tertiary)" />
            <input
              type="text"
              placeholder="Search product, SKU, supplier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: "100%", background: "transparent", border: "none", outline: "none", color: "var(--color-text-primary)", fontSize: "var(--text-xs)" }}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
            style={{ fontSize: "var(--text-xs)", padding: "6px 14px", marginLeft: "auto" }}
          >
            <PlusIcon size={14} /> Add Stock Item
          </button>
        </div>

        <div className="dash-card-body" style={{ padding: 0 }}>
          {loading ? (
            <div style={{ padding: "var(--space-4)" }}>
              <TableRowSkeleton />
              <TableRowSkeleton />
              <TableRowSkeleton />
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="axiora-table mobile-card-table" style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--color-border-subtle)", textAlign: "left", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>
                    <th style={{ padding: "1rem" }}>PRODUCT & SKU</th>
                    <th style={{ padding: "1rem" }}>CATEGORY</th>
                    <th style={{ padding: "1rem" }}>STOCK / REORDER</th>
                    <th style={{ padding: "1rem" }}>UNIT PRICE</th>
                    <th style={{ padding: "1rem" }}>SUPPLIER</th>
                    <th style={{ padding: "1rem" }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => {
                    const isLow = item.stock <= item.reorderLevel;
                    return (
                      <tr key={item.id} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                        <td data-label="Product" style={{ padding: "1rem" }}>
                          <div style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>{item.name}</div>
                          <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)", fontFamily: "var(--font-mono)" }}>
                            {item.sku}
                          </div>
                        </td>
                        <td data-label="Category" style={{ padding: "1rem", fontSize: "var(--text-xs)", color: "var(--color-text-secondary)" }}>
                          {item.category}
                        </td>
                        <td data-label="Stock" style={{ padding: "1rem", fontSize: "var(--text-xs)", fontWeight: 600, fontFamily: "var(--font-mono)" }}>
                          {item.stock} units <span style={{ color: "var(--color-text-tertiary)", fontWeight: 400 }}>(reorder @ {item.reorderLevel})</span>
                        </td>
                        <td data-label="Price" style={{ padding: "1rem", fontSize: "var(--text-xs)", fontWeight: 700, fontFamily: "var(--font-mono)" }}>
                          ${item.unitPrice.toLocaleString()}
                        </td>
                        <td data-label="Supplier" style={{ padding: "1rem", fontSize: "var(--text-xs)", color: "var(--color-text-tertiary)" }}>
                          {item.supplier}
                        </td>
                        <td data-label="Status" style={{ padding: "1rem" }}>
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: "12px",
                              background: isLow ? "var(--color-danger-subtle)" : "var(--color-success-subtle)",
                              color: isLow ? "var(--color-danger-text)" : "var(--color-success-text)",
                            }}
                          >
                            {isLow ? "⚠️ Low Stock" : "● In Stock"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ADD STOCK ITEM MODAL */}
      {showAddModal && (
        <div className="axiora-modal-overlay">
          <div className="axiora-modal-box">
            <div className="axiora-modal-header">
              <h3>Add Stock Item / SKU</h3>
              <button onClick={() => setShowAddModal(false)}>
                <XIcon size={16} />
              </button>
            </div>
            <form onSubmit={handleCreateItem} className="axiora-modal-body" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Axiora Smart Beacon Hub"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group">
                  <label>SKU Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="SKU-HUB-100"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label style={{ display: "block", marginBottom: 4 }}>Category</label>
                  <AxioraSelect
                    options={[
                      { value: "Hardware", label: "Hardware" },
                      { value: "Software", label: "Software" },
                      { value: "Accessories", label: "Accessories" },
                      { value: "Services", label: "Services" },
                    ]}
                    value={category}
                    onChange={(val) => setCategory(val)}
                    placeholder="Category..."
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem" }}>
                <div className="form-group">
                  <label>Stock Qty *</label>
                  <input
                    type="number"
                    required
                    placeholder="50"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label>Reorder Level</label>
                  <input
                    type="number"
                    required
                    placeholder="10"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label>Unit Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="199.99"
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: "block", marginBottom: 4 }}>Supplier</label>
                <AxioraSelect
                  options={[
                    { value: "HafTech Logistics Ltd", label: "HafTech Logistics Ltd" },
                    { value: "NVIDIA Silicon Corp", label: "NVIDIA Silicon Corp" },
                    { value: "Axiora Software Dist", label: "Axiora Software Dist" },
                  ]}
                  value={supplier}
                  onChange={(val) => setSupplier(val)}
                  placeholder="Select Supplier..."
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem", marginTop: "1rem" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !name.trim() || !sku.trim() || !stock}
                  className="btn btn-primary"
                >
                  {submitting ? "Saving..." : "Add Stock Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
