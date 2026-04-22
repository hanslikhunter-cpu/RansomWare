import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// =====================
// 🎮 IRONGATE NO-SIGNUP MULTIPLAYER GAME (OFFLINE SYNC VERSION)
// =====================
// ⚠️ IMPORTANT REALITY:
// True online multiplayer (like Roblox) REQUIRES a server.
// This version is FREE, NO SIGNUP, NO BACKEND.
//
// ✔ Works perfectly for:
// - You + your brother on same device
// - OR sharing state via Export / Import (cross-device workaround)
// =====================

export default function IrongateSaaS() {
  const [page, setPage] = useState("login");
  const [role, setRole] = useState(null);
  const [loginRole, setLoginRole] = useState("employee");
  const [password, setPassword] = useState("");

  // =====================
  // 📦 SINGLE SOURCE OF TRUTH (GAME STATE)
  // =====================
  const [gameState, setGameState] = useState({
    claims: [],
    courtCases: [],
    chat: [],
  });

  const { claims, courtCases, chat } = gameState;
  const [teamMessage, setTeamMessage] = useState("");
  const [claimInput, setClaimInput] = useState("");

  // =====================
  // 💾 SAVE SYSTEM
  // =====================
  const save = (newState) => {
    setGameState(newState);
    localStorage.setItem("irongate-save", JSON.stringify(newState));
  };

  useEffect(() => {
    const saved = localStorage.getItem("irongate-save");
    if (saved) setGameState(JSON.parse(saved));
  }, []);

  // =====================
  // 🔐 LOGIN
  // =====================
  const login = () => {
    if (loginRole === "manager" && password === "HM16027") {
      setRole("manager");
      setPage("dashboard");
    } else if (loginRole === "employee" && password === "Gizmo2020*") {
      setRole("employee");
      setPage("dashboard");
    } else if (loginRole === "customer") {
      setRole("customer");
      setPage("dashboard");
    } else {
      alert("Invalid credentials");
    }
  };

  const logout = () => {
    setRole(null);
    setPage("login");
  };

  // =====================
  // 🧠 FRAUD SYSTEM
  // =====================
  const detectFraud = (claim) => claim.amount > 20000;

  // =====================
  // 🧾 CLAIMS
  // =====================
  const createClaim = (desc) => {
    const newClaim = {
      id: "CL-" + Math.random().toString(36).slice(2, 8),
      client: role,
      description: desc,
      amount: Math.floor(Math.random() * 9000),
      status: "Submitted",
    };

    const newState = { ...gameState, claims: [newClaim, ...claims] };
    save(newState);
  };

  const updateClaim = (id, status) => {
    const updatedClaims = claims.map((c) => {
      if (c.id === id) {
        const flagged = detectFraud(c);
        let newCourtCases = courtCases;

        if (flagged) {
          newCourtCases = [
            {
              id: "CT-" + Math.random().toString(36).slice(2, 8),
              claimId: id,
              status: "Open",
              notes: "Fraud detected",
            },
            ...courtCases,
          ];
        }

        return { ...c, status, flagged };
      }

      return c;
    });

    save({ claims: updatedClaims, courtCases, chat });
  };

  // =====================
  // 💬 CHAT
  // =====================
  const sendMessage = () => {
    if (!teamMessage) return;

    const msg = {
      id: Math.random().toString(36).slice(2, 8),
      from: role,
      text: teamMessage,
    };

    save({ claims, courtCases, chat: [msg, ...chat] });
    setTeamMessage("");
  };

  // =====================
  // 📤 EXPORT / IMPORT (THIS IS HOW YOU SHARE WITH YOUR BROTHER)
  // =====================
  const exportState = () => {
    const data = JSON.stringify(gameState);
    navigator.clipboard.writeText(data);
    alert("Game state copied! Send it to your brother.");
  };

  const importState = () => {
    const data = prompt("Paste game data here:");
    if (!data) return;

    try {
      setGameState(JSON.parse(data));
    } catch {
      alert("Invalid data");
    }
  };

  // =====================
  // UI
  // =====================
  if (page === "login") {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold">IronGate Game (FREE NO-SIGNUP)</h1>

        <select onChange={(e) => setLoginRole(e.target.value)}>
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
          <option value="customer">Customer</option>
        </select>

        <Input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />

        <Button onClick={login}>Enter</Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex flex-wrap gap-2">
        <Button onClick={() => setPage("dashboard")}>Dashboard</Button>
        <Button onClick={() => setPage("claims")}>Claims</Button>
        <Button onClick={() => setPage("court")}>Court</Button>
        <Button onClick={() => setPage("team")}>Chat</Button>
        <Button onClick={exportState}>Export</Button>
        <Button onClick={importState}>Import</Button>
        <Button onClick={logout}>Logout</Button>
      </div>

      {page === "dashboard" && (
        <Card>
          <CardContent>
            Role: {role}
            <br />
            Claims: {claims.length}
          </CardContent>
        </Card>
      )}

      {page === "claims" && (
        <Card>
          <CardContent>
            <Input
              placeholder="Create claim"
              value={claimInput}
              onChange={(e) => setClaimInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  createClaim(claimInput);
                  setClaimInput("");
                }
              }}
            />

            {claims.map((c) => (
              <div key={c.id} className="mb-2 bg-white p-2">
                {c.client} | ${c.amount} | {c.status}
                {(role === "employee" || role === "manager") && (
                  <>
                    <Button onClick={() => updateClaim(c.id, "Approved")}>Approve</Button>
                    <Button onClick={() => updateClaim(c.id, "Denied")}>Deny</Button>
                  </>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {page === "court" && (
        <Card>
          <CardContent>
            {courtCases.map((c) => (
              <div key={c.id}>
                {c.claimId} | {c.status}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {page === "team" && (
        <Card>
          <CardContent>
            {chat.map((c) => (
              <div key={c.id}>
                {c.from}: {c.text}
              </div>
            ))}
            <Input value={teamMessage} onChange={(e) => setTeamMessage(e.target.value)} />
            <Button onClick={sendMessage}>Send</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
