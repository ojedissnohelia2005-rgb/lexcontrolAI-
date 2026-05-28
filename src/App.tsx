import React, { useState, useEffect, useCallback } from "react";
import { UserProfile, Empresa } from "./types";
import Login from "./components/Login";
import AppShell from "./components/AppShell";
import Dashboard from "./components/Dashboard";
import ComplianceMatrix from "./components/ComplianceMatrix";
import JudicialProcesses from "./components/JudicialProcesses";
import VigilanciaNormativa from "./components/VigilanciaNormativa";
import CalendarPlanner from "./components/CalendarPlanner";
import NotaryMap from "./components/NotaryMap";
import QuickChat from "./components/QuickChat";
import TransparenciaAudit from "./components/TransparenciaAudit";
import GabineteLegal from "./components/GabineteLegal";

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [selectedEmpresa, setSelectedEmpresa] = useState<Empresa | null>(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("lex_theme");
    return (saved as "light" | "dark") || "light";
  });

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("lex_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === "light" ? "dark" : "light");

  useEffect(() => {
    fetch("/api/companies")
      .then(res => res.json())
      .then(data => {
        setEmpresas(data);
        if (data.length > 0) setSelectedEmpresa(data[0]);
      })
      .catch(err => console.error("Error loading companies", err));
  }, []);

  useEffect(() => {
    if (profile && profile.rol !== "super_admin" && empresas.length > 0) {
      const matched = empresas.find(e => e.id === "duragas-id");
      if (matched) setSelectedEmpresa(matched);
    }
  }, [profile, empresas]);

  // Helper global para log de auditoría — disponible para todos los módulos via prop
  const logAudit = useCallback(async (accion: string, modulo: string, descripcion: string, docId?: string, docNombre?: string) => {
    if (!profile || !selectedEmpresa) return;
    try {
      await fetch("/api/audit/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          negocio_id: selectedEmpresa.id,
          usuario_email: profile.email,
          usuario_nombre: profile.nombre,
          usuario_rol: profile.rol,
          accion,
          modulo,
          descripcion,
          documento_ref_id: docId || null,
          documento_ref_nombre: docNombre || null
        })
      });
    } catch { /* silencioso */ }
  }, [profile, selectedEmpresa]);

  // Log de inicio de sesión
  useEffect(() => {
    if (profile && selectedEmpresa) {
      logAudit("Inicio de sesión", "auth", `${profile.nombre} accedió al sistema`);
    }
  }, [profile?.email, selectedEmpresa?.id]);

  const handleLogout = () => {
    if (profile && selectedEmpresa) {
      logAudit("Cierre de sesión", "auth", `${profile.nombre} cerró sesión`);
    }
    setProfile(null);
    setActiveTab("dashboard");
  };

  if (!profile) return <Login onLoginSuccess={prof => setProfile(prof)} />;

  if (!selectedEmpresa) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center text-charcoal font-sans text-xs">
        Sincronizando casillero legal de LexControl...
      </div>
    );
  }

  return (
    <AppShell
      currentProfile={profile}
      empresas={empresas}
      selectedEmpresa={selectedEmpresa}
      onEmpresaChange={emp => setSelectedEmpresa(emp)}
      onLogout={handleLogout}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      theme={theme}
      onThemeToggle={toggleTheme}
    >
      <div className="fade-in">
        {activeTab === "dashboard" && (
          <Dashboard
            currentProfile={profile}
            selectedEmpresa={selectedEmpresa}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === "compliance" && (
          <ComplianceMatrix selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "procesos" && (
          <JudicialProcesses selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "gabinete" && (
          <GabineteLegal selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "vigilancia" && (
          <VigilanciaNormativa selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "calendario" && (
          <CalendarPlanner selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "notarias" && (
          <NotaryMap
            currentNegocioId={selectedEmpresa.id}
            selectedEmpresa={selectedEmpresa}
            currentProfile={profile}
            onEmpresaUpdate={updatedEmp => {
              setEmpresas(prev => prev.map(e => e.id === updatedEmp.id ? updatedEmp : e));
              setSelectedEmpresa(updatedEmp);
            }}
          />
        )}
        {activeTab === "chat" && (
          <QuickChat selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "transparencia" && (
          <TransparenciaAudit selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
      </div>
    </AppShell>
  );
}

import { UserProfile, Empresa } from "./types";
import Login from "./components/Login";
import AppShell from "./components/AppShell";
import ComplianceMatrix from "./components/ComplianceMatrix";
import JudicialProcesses from "./components/JudicialProcesses";
import VigilanciaNormativa from "./components/VigilanciaNormativa";
import CalendarPlanner from "./components/CalendarPlanner";
import NotaryMap from "./components/NotaryMap";
import QuickChat from "./components/QuickChat";
import TransparenciaAudit from "./components/TransparenciaAudit";
import GabineteLegal from "./components/GabineteLegal";

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [selectedEmpresa, setSelectedEmpresa] = useState<Empresa | null>(null);
  const [activeTab, setActiveTab] = useState("compliance");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("lex_theme");
    return (saved as "light" | "dark") || "light";
  });

  // Manage theme setting on document element
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("lex_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === "light" ? "dark" : "light");
  };

  // Fetch initial configuration of companies
  useEffect(() => {
    fetch("/api/companies")
      .then((res) => res.json())
      .then((data) => {
        setEmpresas(data);
        if (data.length > 0) {
          setSelectedEmpresa(data[0]);
        }
      })
      .catch((err) => console.error("Error loading companies", err));
  }, []);

  // Sync selected company workspace if the logged in user is a specific administrator (e.g. Jaime of DURAGAS S.A.)
  useEffect(() => {
    if (profile && profile.rol !== "super_admin" && empresas.length > 0) {
      // Regular workspace mapping
      const matched = empresas.find(e => e.id === "duragas-id");
      if (matched) {
        setSelectedEmpresa(matched);
      }
    }
  }, [profile, empresas]);

  const handleLogout = () => {
    setProfile(null);
    setActiveTab("compliance");
  };

  // Render authentic screen
  if (!profile) {
    return <Login onLoginSuccess={(prof) => setProfile(prof)} />;
  }

  // Fallback loading check
  if (!selectedEmpresa) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center text-charcoal font-sans text-xs">
        Sincronizando casillero legal de LexControl...
      </div>
    );
  }

  return (
    <AppShell
      currentProfile={profile}
      empresas={empresas}
      selectedEmpresa={selectedEmpresa}
      onEmpresaChange={(emp) => setSelectedEmpresa(emp)}
      onLogout={handleLogout}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      theme={theme}
      onThemeToggle={toggleTheme}
    >
      <div className="fade-in">
        {activeTab === "compliance" && (
          <ComplianceMatrix selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "procesos" && (
          <JudicialProcesses selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "gabinete" && (
          <GabineteLegal selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "vigilancia" && (
          <VigilanciaNormativa selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "calendario" && (
          <CalendarPlanner selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "notarias" && (
          <NotaryMap 
            currentNegocioId={selectedEmpresa.id} 
            selectedEmpresa={selectedEmpresa}
            currentProfile={profile}
            onEmpresaUpdate={(updatedEmp) => {
              setEmpresas(prev => prev.map(e => e.id === updatedEmp.id ? updatedEmp : e));
              setSelectedEmpresa(updatedEmp);
            }}
          />
        )}
        {activeTab === "chat" && (
          <QuickChat selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
        {activeTab === "transparencia" && (
          <TransparenciaAudit selectedEmpresa={selectedEmpresa} currentProfile={profile} />
        )}
      </div>
    </AppShell>
  );
}
