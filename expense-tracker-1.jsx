import { useState, useEffect } from "react";

const initialIDFC = [
  { id: 1, label: "Hanuman Jayanti Bhandara", amount: 1575, category: "personal" },
  { id: 2, label: "Zepto ORS", amount: 105, category: "groceries" },
  { id: 3, label: "Parking Car", amount: 60, category: "transport" },
  { id: 4, label: "Maid", amount: 2200, category: "fixed", fixed: true },
  { id: 5, label: "Rent", amount: 22500, category: "fixed", fixed: true },
];

const initialJupiter = [
  { id: 1, label: "Dinner - Khabose Restaurant", amount: 295, category: "food" },
  { id: 2, label: "Medicines", amount: 30, category: "health" },
  { id: 3, label: "RO Rent", amount: 606, category: "fixed", fixed: true },
  { id: 4, label: "Groceries", amount: 146, category: "groceries" },
  { id: 5, label: "Movie Snacks", amount: 210, category: "entertainment" },
  { id: 6, label: "Parking Car Mall", amount: 70, category: "transport" },
  { id: 7, label: "Electricity", amount: 2000, category: "fixed", fixed: true },
  { id: 8, label: "Amazon Groceries", amount: 413, category: "groceries" },
  { id: 9, label: "Petrol", amount: 1011, category: "transport" },
  { id: 10, label: "Groceries Swiggy", amount: 664, category: "groceries" },
  { id: 11, label: "Phone Cover (net after Rahul ₹350)", amount: 649, category: "personal" },
];

const STARTING_BALANCE = 43500;

const categoryColors = {
  fixed: "#f59e0b",
  food: "#ef4444",
  groceries: "#10b981",
  transport: "#3b82f6",
  health: "#8b5cf6",
  entertainment: "#ec4899",
  personal: "#6366f1",
};

const categoryIcons = {
  fixed: "🏠",
  food: "🍽️",
  groceries: "🛒",
  transport: "🚗",
  health: "💊",
  entertainment: "🎬",
  personal: "👤",
};

function fmt(n) {
  return "₹" + n.toLocaleString("en-IN");
}

// --- Storage helpers ---
async function loadFromStorage(key, fallback) {
  try {
    const result = await window.storage.get(key);
    return result ? JSON.parse(result.value) : fallback;
  } catch {
    return fallback;
  }
}

async function saveToStorage(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value));
  } catch (e) {
    console.error("Storage save failed:", e);
  }
}

// --- Components ---

function ExpenseRow({ item, onDelete }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "10px 14px",
      borderRadius: "10px",
      background: "rgba(255,255,255,0.04)",
      marginBottom: "6px",
      border: "1px solid rgba(255,255,255,0.07)",
      transition: "background 0.15s",
    }}>
      <span style={{ fontSize: "18px" }}>{categoryIcons[item.category] || "💸"}</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: "13px", color: "#e2e8f0", fontWeight: 500 }}>{item.label}</div>
        {item.fixed && <div style={{ fontSize: "10px", color: "#f59e0b", marginTop: "1px" }}>FIXED</div>}
      </div>
      <div style={{ fontSize: "15px", fontWeight: 700, color: "#fff", fontVariantNumeric: "tabular-nums" }}>
        {fmt(item.amount)}
      </div>
      <button onClick={() => onDelete(item.id)} style={{
        background: "rgba(239,68,68,0.15)",
        border: "none",
        color: "#ef4444",
        borderRadius: "6px",
        width: "26px",
        height: "26px",
        cursor: "pointer",
        fontSize: "14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>×</button>
    </div>
  );
}

function AddForm({ onAdd }) {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("personal");

  const handleAdd = () => {
    const amt = parseFloat(amount);
    if (!label.trim() || isNaN(amt) || amt <= 0) return;
    onAdd({ label: label.trim(), amount: amt, category });
    setLabel(""); setAmount(""); setCategory("personal");
  };

  return (
    <div style={{
      display: "flex",
      gap: "8px",
      marginTop: "14px",
      flexWrap: "wrap",
    }}>
      <input
        placeholder="Description"
        value={label}
        onChange={e => setLabel(e.target.value)}
        style={inputStyle}
      />
      <input
        placeholder="₹ Amount"
        value={amount}
        type="number"
        onChange={e => setAmount(e.target.value)}
        style={{ ...inputStyle, width: "100px" }}
      />
      <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
        {Object.keys(categoryColors).map(c => (
          <option key={c} value={c}>{categoryIcons[c]} {c}</option>
        ))}
      </select>
      <button onClick={handleAdd} style={{
        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
        color: "#fff",
        border: "none",
        borderRadius: "10px",
        padding: "0 18px",
        height: "40px",
        fontWeight: 700,
        fontSize: "13px",
        cursor: "pointer",
        letterSpacing: "0.5px",
      }}>+ ADD</button>
    </div>
  );
}

const inputStyle = {
  flex: 1,
  minWidth: "100px",
  height: "40px",
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: "10px",
  color: "#fff",
  padding: "0 12px",
  fontSize: "13px",
  outline: "none",
};

function Section({ title, emoji, items, onDelete, onAdd, accent }) {
  const total = items.reduce((s, i) => s + i.amount, 0);
  return (
    <div style={{
      background: "rgba(255,255,255,0.04)",
      borderRadius: "18px",
      border: `1px solid ${accent}33`,
      padding: "20px",
      boxShadow: `0 0 30px ${accent}11`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
        <div style={{ fontSize: "16px", fontWeight: 800, color: "#fff", letterSpacing: "0.3px" }}>
          {emoji} {title}
        </div>
        <div style={{
          fontSize: "18px",
          fontWeight: 900,
          color: accent,
          fontVariantNumeric: "tabular-nums",
        }}>{fmt(total)}</div>
      </div>
      {items.map(item => <ExpenseRow key={item.id} item={item} onDelete={id => onDelete(id)} />)}
      <AddForm onAdd={onAdd} />
    </div>
  );
}

// --- Main App ---

export default function App() {
  const [idfcItems, setIDFC] = useState(null);
  const [jupiterItems, setJupiter] = useState(null);
  const [ccPaid, setCCPaid] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [savedIndicator, setSavedIndicator] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    (async () => {
      const [idfc, jupiter, cc] = await Promise.all([
        loadFromStorage("expense:idfc", initialIDFC),
        loadFromStorage("expense:jupiter", initialJupiter),
        loadFromStorage("expense:ccPaid", false),
      ]);
      setIDFC(idfc);
      setJupiter(jupiter);
      setCCPaid(cc);
      setLoaded(true);
    })();
  }, []);

  // Auto-save whenever data changes (after initial load)
  useEffect(() => {
    if (!loaded || idfcItems === null) return;
    saveToStorage("expense:idfc", idfcItems).then(flashSaved);
  }, [idfcItems, loaded]);

  useEffect(() => {
    if (!loaded || jupiterItems === null) return;
    saveToStorage("expense:jupiter", jupiterItems).then(flashSaved);
  }, [jupiterItems, loaded]);

  useEffect(() => {
    if (!loaded || ccPaid === null) return;
    saveToStorage("expense:ccPaid", ccPaid);
  }, [ccPaid, loaded]);

  function flashSaved() {
    setSavedIndicator(true);
    setTimeout(() => setSavedIndicator(false), 1200);
  }

  const handleReset = async () => {
    if (!confirm("Reset all data to defaults?")) return;
    setIDFC(initialIDFC);
    setJupiter(initialJupiter);
    setCCPaid(false);
  };

  if (!loaded) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "#0a0a12",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#64748b",
        fontFamily: "'DM Mono', monospace",
        fontSize: "13px",
        letterSpacing: "2px",
      }}>
        LOADING...
      </div>
    );
  }

  const idfcTotal = idfcItems.reduce((s, i) => s + i.amount, 0);
  const jupiterTotal = jupiterItems.reduce((s, i) => s + i.amount, 0);
  const idfcBalance = STARTING_BALANCE - idfcTotal;
  const afterCC = idfcBalance - jupiterTotal;

  const addIDFC = (item) => setIDFC(prev => [...prev, { ...item, id: Date.now() }]);
  const addJupiter = (item) => setJupiter(prev => [...prev, { ...item, id: Date.now() }]);
  const delIDFC = (id) => setIDFC(prev => prev.filter(i => i.id !== id));
  const delJupiter = (id) => setJupiter(prev => prev.filter(i => i.id !== id));

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a12",
      fontFamily: "'DM Mono', 'Courier New', monospace",
      padding: "24px 16px 60px",
      color: "#fff",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "28px", position: "relative" }}>
        <div style={{ fontSize: "11px", letterSpacing: "4px", color: "#6366f1", marginBottom: "6px" }}>MONTHLY</div>
        <div style={{ fontSize: "26px", fontWeight: 900, letterSpacing: "-0.5px" }}>Expense Track</div>
        <div style={{ fontSize: "11px", color: "#64748b", marginTop: "4px" }}>April 2025</div>

        {/* Save indicator */}
        <div style={{
          position: "absolute",
          top: 0,
          right: 0,
          fontSize: "10px",
          letterSpacing: "1.5px",
          color: savedIndicator ? "#10b981" : "#1e293b",
          transition: "color 0.3s",
        }}>
          ✓ SAVED
        </div>

        {/* Reset button */}
        <button
          onClick={handleReset}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            background: "none",
            border: "1px solid #1e293b",
            borderRadius: "6px",
            color: "#334155",
            fontSize: "10px",
            padding: "3px 8px",
            cursor: "pointer",
            letterSpacing: "1px",
          }}
        >
          RESET
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
        <div style={cardStyle("#10b981")}>
          <div style={{ fontSize: "10px", color: "#10b981", letterSpacing: "2px" }}>IDFC BALANCE</div>
          <div style={{ fontSize: "22px", fontWeight: 900, marginTop: "4px" }}>{fmt(idfcBalance)}</div>
          <div style={{ fontSize: "10px", color: "#64748b", marginTop: "2px" }}>after {fmt(idfcTotal)} spent</div>
        </div>
        <div style={cardStyle("#f59e0b")}>
          <div style={{ fontSize: "10px", color: "#f59e0b", letterSpacing: "2px" }}>JUPITER CC</div>
          <div style={{ fontSize: "22px", fontWeight: 900, marginTop: "4px" }}>{fmt(jupiterTotal)}</div>
          <div style={{ fontSize: "10px", color: "#64748b", marginTop: "2px" }}>outstanding</div>
        </div>
      </div>

      {/* CC Payment toggle */}
      <div style={{
        background: ccPaid ? "rgba(16,185,129,0.1)" : "rgba(99,102,241,0.1)",
        border: `1px solid ${ccPaid ? "#10b981" : "#6366f1"}44`,
        borderRadius: "14px",
        padding: "16px 20px",
        marginBottom: "24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <div>
          <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "2px" }}>If CC paid now</div>
          <div style={{
            fontSize: "24px",
            fontWeight: 900,
            color: afterCC >= 0 ? "#10b981" : "#ef4444",
          }}>{fmt(afterCC)}</div>
          <div style={{ fontSize: "10px", color: "#64748b" }}>left in IDFC</div>
        </div>
        <button
          onClick={() => setCCPaid(p => !p)}
          style={{
            background: ccPaid ? "#10b981" : "rgba(255,255,255,0.1)",
            border: "none",
            borderRadius: "10px",
            padding: "10px 16px",
            color: "#fff",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
            transition: "background 0.2s",
            letterSpacing: "0.5px",
          }}
        >
          {ccPaid ? "✓ PAID" : "MARK PAID"}
        </button>
      </div>

      {/* IDFC Section */}
      <div style={{ marginBottom: "16px" }}>
        <Section
          title="IDFC Account"
          emoji="🏦"
          items={idfcItems}
          onDelete={delIDFC}
          onAdd={addIDFC}
          accent="#10b981"
        />
      </div>

      {/* Jupiter CC Section */}
      <Section
        title="Jupiter Credit Card"
        emoji="💳"
        items={jupiterItems}
        onDelete={delJupiter}
        onAdd={addJupiter}
        accent="#f59e0b"
      />

      {/* Starting balance note */}
      <div style={{ textAlign: "center", marginTop: "20px", fontSize: "11px", color: "#334155" }}>
        Starting balance after savings (55k) & CC: {fmt(STARTING_BALANCE)}
      </div>
    </div>
  );
}

function cardStyle(color) {
  return {
    background: `rgba(255,255,255,0.04)`,
    border: `1px solid ${color}33`,
    borderRadius: "14px",
    padding: "16px",
    boxShadow: `0 0 20px ${color}11`,
  };
}
