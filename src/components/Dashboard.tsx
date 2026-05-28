import React, { useState, useEffect, useCallback } from "react";
import { UserProfile, Empresa, Tarea, VencimientoAlerta, AuditLog } from "../types";
import {
  ShieldCheck, Gavel, FileText, Bell, AlertTriangle, CheckCircle2,
  Clock, TrendingUp, Users, Activity, Search, X, ArrowRight,
  Calendar, BookOpen, Layers, RefreshCw, ChevronRight, Scale,
  ClipboardList, Eye, Download
} from "lucide-react";
import { jsPDF } from "jspdf";

interface DashboardProps {
  currentProfile: UserProfile;
  selectedEmpresa: Empresa;
  onNavigate: (tab: string) => void;
}

const ROLE_COLORS: Record<string, string> = {
  super_admin: "#8D2531",
  admin: "#1A5276",
  user: "#1E8449",
  invitado: "#6E2FD4"
};

function StatCard({ label, value, icon: Icon, color, sub, onClick }: {
  label: string; value: string | number; icon: any; color: string;
  sub?: string; onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-borderSoft rounded-2xl p-4 space-y-3 ${onClick ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase font-bold tracking-wider text-charcoalMuted font-mono">{label}</span>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: color + "18" }}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
      </div>
      <div className="font-serif font-bold text-3xl text-charcoal leading-none">{value}</div>
      {sub && <p className="text-[10px] text-charcoalMuted font-sans">{sub}</p>}
    </div>
  );
}

function VencimientoRow({ v, onNavigate }: { v: VencimientoAlerta; onNavigate: (tab: string) => void }) {
  const color = v.estado === "vencido" ? "#DC2626" : v.estado === "proximo" ? "#D97706" : "#059669";
  const bg = v.estado === "vencido" ? "#FEF2F2" : v.estado === "proximo" ? "#FFFBEB" : "#F0FDF4";
  const iconMap: Record<string, string> = { contrato: "📄", normativa: "📋", proceso: "⚖️", tarea: "✅", plazo_judicial: "🏛️" };
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer hover:shadow-sm transition-all"
      style={{ backgroundColor: bg, borderColor: color + "30" }}
      onClick={() => onNavigate(v.referencia_modulo === "gabinete" ? "gabinete" : v.referencia_modulo === "procesos" ? "procesos" : "calendario")}
    >
      <span className="text-lg shrink-0">{iconMap[v.tipo] || "📌"}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-charcoal truncate">{v.titulo}</p>
        <p className="text-[10px] text-charcoalMuted font-sans">{v.responsable_nombre}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-xs font-bold" style={{ color }}>
          {v.dias_restantes < 0 ? `Vencido hace ${Math.abs(v.dias_restantes)}d` :
           v.dias_restantes === 0 ? "Hoy" : `${v.dias_restantes}d`}
        </p>
        <p className="text-[9px] text-charcoalMuted font-mono">{new Date(v.fecha_vencimiento).toLocaleDateString("es-EC")}</p>
      </div>
    </div>
  );
}

function TareaRow({ t, onComplete }: { t: Tarea; onComplete: (id: string) => void }) {
  const prioColor: Record<string, string> = { urgente: "#DC2626", alta: "#D97706", media: "#2563EB", baja: "#059669" };
  const estadoLabel: Record<string, string> = { pendiente: "Pendiente", en_progreso: "En progreso", completada: "✓ Completada", vencida: "Vencida" };
  return (
    <div className="flex items-center gap-3 p-3 bg-cream rounded-xl border border-borderSoft">
      <button
        onClick={() => t.estado !== "completada" && onComplete(t.id)}
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
          t.estado === "completada" ? "bg-success border-success" : "border-borderSoft hover:border-success cursor-pointer"
        }`}
      >
        {t.estado === "completada" && <CheckCircle2 className="w-3 h-3 text-white" />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-semibold truncate ${t.estado === "completada" ? "line-through text-charcoalMuted" : "text-charcoal"}`}>{t.titulo}</p>
        <p className="text-[9px] text-charcoalMuted font-sans">{t.modulo_origen} · {new Date(t.fecha_limite).toLocaleDateString("es-EC")}</p>
      </div>
      <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase" style={{ backgroundColor: prioColor[t.prioridad] + "18", color: prioColor[t.prioridad] }}>
        {t.prioridad}
      </span>
    </div>
  );
}

function AuditRow({ log }: { log: AuditLog }) {
  const moduloIcon: Record<string, string> = {
    gabinete: "📄", compliance: "🛡️", procesos: "⚖️", vigilancia: "🔍",
    tareas: "✅", auth: "🔐", normativas: "📋"
  };
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-borderSoft/40 last:border-0">
      <span className="text-base shrink-0 mt-0.5">{moduloIcon[log.modulo] || "📌"}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-charcoal font-semibold">{log.accion}</p>
        <p className="text-[9px] text-charcoalMuted font-sans truncate">{log.descripcion}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[9px] text-charcoalMuted font-mono">{log.usuario_nombre.split(" ")[0]}</p>
        <p className="text-[9px] text-charcoalMuted font-mono">{new Date(log.fecha).toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit" })}</p>
      </div>
    </div>
  );
}

// ── MODAL NUEVA TAREA ────────────────────────────────────────────────────────
function NuevaTareaModal({ onClose, onSave, negocio_id, perfiles, currentProfile }: {
  onClose: () => void;
  onSave: (t: any) => void;
  negocio_id: string;
  perfiles: any[];
  currentProfile: UserProfile;
}) {
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [asignadoEmail, setAsignadoEmail] = useState(currentProfile.email);
  const [fechaLimite, setFechaLimite] = useState("");
  const [prioridad, setPrioridad] = useState("media");
  const [saving, setSaving] = useState(false);

  const asignado = perfiles.find(p => p.email === asignadoEmail);

  const handleSave = async () => {
    if (!titulo.trim() || !fechaLimite) return;
    setSaving(true);
    await onSave({
      negocio_id,
      titulo,
      descripcion,
      asignado_a_email: asignadoEmail,
      asignado_a_nombre: asignado?.nombre || asignadoEmail,
      creado_por_email: currentProfile.email,
      creado_por_nombre: currentProfile.nombre,
      fecha_limite: fechaLimite,
      prioridad,
      modulo_origen: "dashboard"
    });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-paper rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 font-sans">
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-bold text-lg text-charcoal">Nueva Tarea</h3>
          <button onClick={onClose} className="text-charcoalMuted hover:text-charcoal cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-charcoalMuted uppercase">Título *</label>
            <input type="text" value={titulo} onChange={e => setTitulo(e.target.value)}
              placeholder="Ej: Revisar contrato con proveedor X"
              className="w-full bg-cream border border-borderSoft rounded-xl p-2.5 text-xs text-charcoal focus:outline-none focus:ring-1 focus:ring-sidebarRose" />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-charcoalMuted uppercase">Descripción</label>
            <textarea rows={2} value={descripcion} onChange={e => setDescripcion(e.target.value)}
              className="w-full bg-cream border border-borderSoft rounded-xl p-2.5 text-xs text-charcoal focus:outline-none resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-charcoalMuted uppercase">Asignar a</label>
              <select value={asignadoEmail} onChange={e => setAsignadoEmail(e.target.value)}
                className="w-full bg-cream border border-borderSoft rounded-xl p-2.5 text-xs text-charcoal focus:outline-none">
                {perfiles.map(p => <option key={p.email} value={p.email}>{p.nombre}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-charcoalMuted uppercase">Prioridad</label>
              <select value={prioridad} onChange={e => setPrioridad(e.target.value)}
                className="w-full bg-cream border border-borderSoft rounded-xl p-2.5 text-xs text-charcoal focus:outline-none">
                <option value="urgente">🔴 Urgente</option>
                <option value="alta">🟠 Alta</option>
                <option value="media">🔵 Media</option>
                <option value="baja">🟢 Baja</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-charcoalMuted uppercase">Fecha límite *</label>
            <input type="date" value={fechaLimite} onChange={e => setFechaLimite(e.target.value)}
              className="w-full bg-cream border border-borderSoft rounded-xl p-2.5 text-xs text-charcoal focus:outline-none" />
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <button onClick={onClose} className="flex-1 py-2.5 border border-borderSoft text-charcoalMuted text-xs font-bold rounded-xl hover:bg-cream cursor-pointer">Cancelar</button>
          <button onClick={handleSave} disabled={saving || !titulo.trim() || !fechaLimite}
            className="flex-1 py-2.5 bg-[#8D2531] text-white text-xs font-bold rounded-xl disabled:bg-charcoalMuted hover:bg-[#731E28] cursor-pointer transition-all">
            {saving ? "Guardando..." : "Crear Tarea"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── BÚSQUEDA GLOBAL ──────────────────────────────────────────────────────────
function BusquedaGlobal({ negocio_id, onNavigate, onClose }: {
  negocio_id: string; onNavigate: (tab: string) => void; onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [resultados, setResultados] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (q.length < 2) { setResultados([]); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/busqueda-global?q=${encodeURIComponent(q)}&negocio_id=${negocio_id}`);
        const data = await res.json();
        setResultados(data);
      } catch {}
      setSearching(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const iconMap: Record<string, string> = { Documento: "📄", Normativa: "📋", Proceso: "⚖️", Matriz: "🛡️", Tarea: "✅" };
  const tabMap: Record<string, string> = { Documento: "gabinete", Normativa: "vigilancia", Proceso: "procesos", Matriz: "compliance", Tarea: "dashboard" };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-start justify-center pt-20 p-4">
      <div className="bg-paper rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center gap-3 p-4 border-b border-borderSoft">
          <Search className="w-5 h-5 text-charcoalMuted shrink-0" />
          <input autoFocus type="text" value={q} onChange={e => setQ(e.target.value)}
            placeholder="Buscar en toda la plataforma..."
            className="flex-1 bg-transparent text-sm text-charcoal focus:outline-none font-sans" />
          {searching && <RefreshCw className="w-4 h-4 text-charcoalMuted animate-spin shrink-0" />}
          <button onClick={onClose} className="cursor-pointer"><X className="w-5 h-5 text-charcoalMuted hover:text-charcoal" /></button>
        </div>
        {resultados.length > 0 && (
          <div className="max-h-80 overflow-y-auto">
            {resultados.map((r, i) => (
              <button key={i} onClick={() => { onNavigate(tabMap[r.tipo] || "dashboard"); onClose(); }}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-cream transition-colors text-left border-b border-borderSoft/30 last:border-0 cursor-pointer">
                <span className="text-lg shrink-0">{iconMap[r.tipo] || "📌"}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-charcoal truncate">{r.titulo}</p>
                  <p className="text-[9px] text-charcoalMuted font-sans">{r.tipo} · {r.subtitulo}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-charcoalMuted shrink-0" />
              </button>
            ))}
          </div>
        )}
        {q.length >= 2 && resultados.length === 0 && !searching && (
          <div className="p-8 text-center text-charcoalMuted text-xs font-sans">Sin resultados para "{q}"</div>
        )}
        {q.length < 2 && (
          <div className="p-6 text-center text-charcoalMuted text-xs font-sans">Escribe al menos 2 caracteres para buscar</div>
        )}
      </div>
    </div>
  );
}

// ── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────
export default function Dashboard({ currentProfile, selectedEmpresa, onNavigate }: DashboardProps) {
  const [vencimientos, setVencimientos] = useState<VencimientoAlerta[]>([]);
  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [perfiles, setPerfiles] = useState<any[]>([]);
  const [stats, setStats] = useState({ documentos: 0, procesos: 0, normativas: 0, compliance: 0, tareasAbiertas: 0, tareasVencidas: 0 });
  const [loading, setLoading] = useState(true);
  const [showNuevaTarea, setShowNuevaTarea] = useState(false);
  const [showBusqueda, setShowBusqueda] = useState(false);
  const [activeSection, setActiveSection] = useState<"vencimientos" | "tareas" | "audit">("vencimientos");

  const isSuper = currentProfile.rol === "super_admin";
  const isAdmin = currentProfile.rol === "admin";
  const isUser = currentProfile.rol === "user";
  const isGuest = currentProfile.rol === "invitado";
  const roleColor = ROLE_COLORS[currentProfile.rol] || "#8D2531";

  const fetchAll = useCallback(async () => {
    if (!selectedEmpresa?.id) return;
    setLoading(true);
    try {
      const [vRes, tRes, aRes, pRes, dRes, prRes, nRes, cRes] = await Promise.allSettled([
        fetch(`/api/vencimientos?negocio_id=${selectedEmpresa.id}${isGuest ? `&responsable_email=${encodeURIComponent(currentProfile.email)}` : ""}`).then(r => r.json()),
        fetch(`/api/tareas?negocio_id=${selectedEmpresa.id}${isGuest || isUser ? `&asignado_a_email=${encodeURIComponent(currentProfile.email)}` : ""}`).then(r => r.json()),
        (isSuper || isAdmin) ? fetch(`/api/audit?negocio_id=${selectedEmpresa.id}&limit=20`).then(r => r.json()) : Promise.resolve([]),
        fetch("/api/profiles").then(r => r.json()),
        fetch(`/api/gabinete/documents?negocio_id=${selectedEmpresa.id}`).then(r => r.json()),
        fetch(`/api/procesos?negocio_id=${selectedEmpresa.id}`).then(r => r.json()),
        fetch(`/api/normativas/documentos?negocio_id=${selectedEmpresa.id}`).then(r => r.json()),
        fetch(`/api/matriz?negocio_id=${selectedEmpresa.id}`).then(r => r.json()),
      ]);

      if (vRes.status === "fulfilled") setVencimientos(Array.isArray(vRes.value) ? vRes.value : []);
      if (tRes.status === "fulfilled") setTareas(Array.isArray(tRes.value) ? tRes.value : []);
      if (aRes.status === "fulfilled") setAuditLogs(Array.isArray(aRes.value) ? aRes.value : []);
      if (pRes.status === "fulfilled") setPerfiles(Array.isArray(pRes.value) ? pRes.value.filter((p: any) => p.empresa_id === selectedEmpresa.id || p.rol === "super_admin") : []);

      const docs = dRes.status === "fulfilled" && Array.isArray(dRes.value) ? dRes.value : [];
      const procs = prRes.status === "fulfilled" && Array.isArray(prRes.value) ? prRes.value : [];
      const norms = nRes.status === "fulfilled" && Array.isArray(nRes.value) ? nRes.value : [];
      const comp = cRes.status === "fulfilled" && Array.isArray(cRes.value) ? cRes.value : [];
      const tareasData = tRes.status === "fulfilled" && Array.isArray(tRes.value) ? tRes.value : [];

      setStats({
        documentos: docs.length,
        procesos: procs.length,
        normativas: norms.length,
        compliance: comp.filter((m: any) => m.estado === "cumplido").length,
        tareasAbiertas: tareasData.filter((t: any) => t.estado === "pendiente" || t.estado === "en_progreso").length,
        tareasVencidas: tareasData.filter((t: any) => t.estado === "vencida").length,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedEmpresa?.id, currentProfile.email, currentProfile.rol]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Keyboard shortcut para búsqueda
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setShowBusqueda(true); }
      if (e.key === "Escape") setShowBusqueda(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSaveTarea = async (tarea: any) => {
    await fetch("/api/tareas/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tarea)
    });
    // Log auditoría
    await fetch("/api/audit/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        negocio_id: selectedEmpresa.id,
        usuario_email: currentProfile.email,
        usuario_nombre: currentProfile.nombre,
        usuario_rol: currentProfile.rol,
        accion: "Creó tarea",
        modulo: "tareas",
        descripcion: `Nueva tarea: "${tarea.titulo}" asignada a ${tarea.asignado_a_nombre}`
      })
    });
    fetchAll();
  };

  const handleCompletarTarea = async (id: string) => {
    await fetch("/api/tareas/cambiar-estado", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, estado: "completada" })
    });
    fetchAll();
  };

  const handleExportarResumen = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const margin = 20;
    const fecha = new Date().toLocaleDateString("es-EC", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("RESUMEN EJECUTIVO LEGAL", margin, 25);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`${selectedEmpresa.nombre} · LexControl AI · ${fecha}`, margin, 33);
    doc.line(margin, 36, 190, 36);
    let y = 45;
    const section = (title: string) => {
      doc.setFont("helvetica", "bold"); doc.setFontSize(11);
      doc.text(title, margin, y); y += 7;
      doc.setFont("helvetica", "normal"); doc.setFontSize(9);
    };
    section("RESUMEN GENERAL");
    doc.text(`• Documentos en Gabinete: ${stats.documentos}`, margin + 4, y); y += 5;
    doc.text(`• Procesos Judiciales Activos: ${stats.procesos}`, margin + 4, y); y += 5;
    doc.text(`• Normativas Registradas: ${stats.normativas}`, margin + 4, y); y += 5;
    doc.text(`• Ítems Compliance Cumplidos: ${stats.compliance}`, margin + 4, y); y += 5;
    doc.text(`• Tareas Abiertas: ${stats.tareasAbiertas} | Vencidas: ${stats.tareasVencidas}`, margin + 4, y); y += 10;

    if (vencimientos.filter(v => v.estado !== "vigente").length > 0) {
      section("VENCIMIENTOS CRÍTICOS Y PRÓXIMOS");
      vencimientos.filter(v => v.estado !== "vigente").slice(0, 10).forEach(v => {
        const txt = `• [${v.tipo.toUpperCase()}] ${v.titulo} — ${v.dias_restantes < 0 ? `Vencido hace ${Math.abs(v.dias_restantes)} días` : `${v.dias_restantes} días restantes`}`;
        const lines = doc.splitTextToSize(txt, 165);
        doc.text(lines, margin + 4, y); y += lines.length * 5;
        if (y > 270) { doc.addPage(); y = 20; }
      });
      y += 5;
    }

    if (tareas.filter(t => t.estado !== "completada").length > 0) {
      section("TAREAS PENDIENTES");
      tareas.filter(t => t.estado !== "completada").slice(0, 10).forEach(t => {
        const txt = `• [${t.prioridad.toUpperCase()}] ${t.titulo} — ${t.asignado_a_nombre} · Límite: ${new Date(t.fecha_limite).toLocaleDateString("es-EC")}`;
        const lines = doc.splitTextToSize(txt, 165);
        doc.text(lines, margin + 4, y); y += lines.length * 5;
        if (y > 270) { doc.addPage(); y = 20; }
      });
    }

    doc.save(`Resumen_LexControl_${selectedEmpresa.nombre.replace(/\s/g, "_")}_${new Date().toISOString().split("T")[0]}.pdf`);
  };

  const vencCriticos = vencimientos.filter(v => v.estado !== "vigente");
  const tareasAbiertas = tareas.filter(t => t.estado !== "completada");

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center space-y-3">
          <RefreshCw className="w-8 h-8 animate-spin text-charcoalMuted mx-auto" />
          <p className="text-xs text-charcoalMuted font-sans">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: roleColor }}></div>
            <span className="text-[10px] uppercase font-bold tracking-widest font-mono" style={{ color: roleColor }}>
              {currentProfile.rol.replace("_", " ")}
            </span>
          </div>
          <h2 className="font-serif font-bold text-2xl text-charcoal mt-1">
            Bienvenida, {currentProfile.nombre.split(" ")[0]}
          </h2>
          <p className="text-xs text-charcoalMuted">{new Date().toLocaleDateString("es-EC", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowBusqueda(true)}
            className="flex items-center gap-2 bg-white border border-borderSoft rounded-xl px-3 py-2 text-xs text-charcoalMuted hover:text-charcoal hover:border-charcoal transition-all cursor-pointer shadow-sm"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Buscar</span>
            <span className="text-[9px] font-mono bg-cream px-1.5 py-0.5 rounded border border-borderSoft hidden sm:inline">⌘K</span>
          </button>
          {(isSuper || isAdmin || isUser) && (
            <button onClick={() => setShowNuevaTarea(true)}
              className="flex items-center gap-2 bg-[#8D2531] text-white rounded-xl px-3 py-2 text-xs font-bold hover:bg-[#731E28] transition-all cursor-pointer shadow-sm">
              + Nueva Tarea
            </button>
          )}
          <button onClick={handleExportarResumen}
            className="flex items-center gap-2 bg-white border border-borderSoft rounded-xl px-3 py-2 text-xs text-charcoalMuted hover:text-charcoal transition-all cursor-pointer shadow-sm">
            <Download className="w-3.5 h-3.5" /> Exportar PDF
          </button>
        </div>
      </div>

      {/* STATS GRID — visible según rol */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {(isSuper || isAdmin || isUser) && (
          <StatCard label="Documentos" value={stats.documentos} icon={FileText} color="#8D2531" sub="En Gabinete" onClick={() => onNavigate("gabinete")} />
        )}
        {(isSuper || isAdmin || isUser) && (
          <StatCard label="Procesos" value={stats.procesos} icon={Gavel} color="#1A5276" sub="Judiciales activos" onClick={() => onNavigate("procesos")} />
        )}
        {(isSuper || isAdmin || isUser) && (
          <StatCard label="Normativas" value={stats.normativas} icon={BookOpen} color="#1E8449" sub="Registradas" onClick={() => onNavigate("vigilancia")} />
        )}
        {(isSuper || isAdmin) && (
          <StatCard label="Compliance" value={stats.compliance} icon={ShieldCheck} color="#D97706" sub="Ítems cumplidos" onClick={() => onNavigate("compliance")} />
        )}
        <StatCard label="Tareas" value={stats.tareasAbiertas} icon={ClipboardList} color="#6E2FD4" sub="Abiertas" onClick={() => setActiveSection("tareas")} />
        {stats.tareasVencidas > 0 && (
          <StatCard label="Vencidas" value={stats.tareasVencidas} icon={AlertTriangle} color="#DC2626" sub="Requieren atención" onClick={() => setActiveSection("vencimientos")} />
        )}
      </div>

      {/* SECCIONES PRINCIPALES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* PANEL IZQUIERDO — Vencimientos / Tareas / Auditoría */}
        <div className="lg:col-span-2 space-y-4">

          {/* Tabs de sección */}
          <div className="flex gap-1 bg-cream rounded-xl p-1 border border-borderSoft">
            {[
              { id: "vencimientos", label: "⏰ Vencimientos", count: vencCriticos.length },
              { id: "tareas", label: "✅ Mis Tareas", count: tareasAbiertas.length },
              ...(isSuper || isAdmin ? [{ id: "audit", label: "📋 Actividad", count: 0 }] : [])
            ].map(s => (
              <button key={s.id}
                onClick={() => setActiveSection(s.id as any)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  activeSection === s.id ? "bg-white shadow-sm text-charcoal border border-borderSoft" : "text-charcoalMuted hover:text-charcoal"
                }`}>
                {s.label}
                {s.count > 0 && (
                  <span className="bg-[#8D2531] text-white rounded-full px-1.5 py-0.5 text-[8px] font-bold">{s.count}</span>
                )}
              </button>
            ))}
          </div>

          {/* Contenido de la sección */}
          <div className="bg-white border border-borderSoft rounded-2xl p-4 space-y-2 min-h-[300px]">
            {activeSection === "vencimientos" && (
              <>
                <div className="flex items-center justify-between pb-2 border-b border-borderSoft">
                  <h3 className="font-serif font-semibold text-charcoal text-sm">Vencimientos Críticos y Próximos</h3>
                  <span className="text-[9px] text-charcoalMuted font-mono">{vencCriticos.length} alertas</span>
                </div>
                {vencCriticos.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-charcoalMuted space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-success" />
                    <p className="text-xs font-sans">Sin vencimientos próximos</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {vencCriticos.map(v => <VencimientoRow key={v.id} v={v} onNavigate={onNavigate} />)}
                  </div>
                )}
              </>
            )}

            {activeSection === "tareas" && (
              <>
                <div className="flex items-center justify-between pb-2 border-b border-borderSoft">
                  <h3 className="font-serif font-semibold text-charcoal text-sm">
                    {isGuest ? "Tareas asignadas" : "Todas las Tareas"}
                  </h3>
                  {(isSuper || isAdmin || isUser) && (
                    <button onClick={() => setShowNuevaTarea(true)}
                      className="text-[10px] text-sidebarRose font-bold hover:underline cursor-pointer">+ Nueva</button>
                  )}
                </div>
                {tareasAbiertas.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-charcoalMuted space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-success" />
                    <p className="text-xs font-sans">Sin tareas pendientes</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {tareasAbiertas.map(t => (
                      <TareaRow key={t.id} t={t} onComplete={handleCompletarTarea} />
                    ))}
                  </div>
                )}
              </>
            )}

            {activeSection === "audit" && (isSuper || isAdmin) && (
              <>
                <div className="flex items-center justify-between pb-2 border-b border-borderSoft">
                  <h3 className="font-serif font-semibold text-charcoal text-sm">Registro de Actividad</h3>
                  <span className="text-[9px] text-charcoalMuted font-mono">{auditLogs.length} entradas</span>
                </div>
                {auditLogs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-charcoalMuted space-y-2">
                    <Activity className="w-10 h-10 text-borderSoft" />
                    <p className="text-xs font-sans">Sin actividad registrada aún</p>
                  </div>
                ) : (
                  <div className="divide-y divide-borderSoft/30">
                    {auditLogs.map(l => <AuditRow key={l.id} log={l} />)}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* PANEL DERECHO — Accesos rápidos + Estado empresa */}
        <div className="space-y-4">

          {/* Acceso rápido a módulos */}
          <div className="bg-white border border-borderSoft rounded-2xl p-4 space-y-3">
            <h3 className="font-serif font-semibold text-charcoal text-sm border-b border-borderSoft pb-2">Acceso Rápido</h3>
            <div className="space-y-1.5">
              {[
                { tab: "gabinete", label: "Gabinete Legal", icon: FileText, roles: ["super_admin", "admin", "user", "invitado"] },
                { tab: "procesos", label: "Procesos Judiciales", icon: Gavel, roles: ["super_admin", "admin", "user", "invitado"] },
                { tab: "compliance", label: "Matriz Compliance", icon: ShieldCheck, roles: ["super_admin", "admin", "user"] },
                { tab: "vigilancia", label: "Vigilancia Normativa", icon: Eye, roles: ["super_admin", "admin", "user"] },
                { tab: "calendario", label: "Calendario", icon: Calendar, roles: ["super_admin", "admin", "user", "invitado"] },
                { tab: "notarias", label: "Mapa Judicial", icon: Scale, roles: ["super_admin", "admin", "user", "invitado"] },
                { tab: "transparencia", label: "Accesos y Permisos", icon: Users, roles: ["super_admin", "admin"] },
              ].filter(item => item.roles.includes(currentProfile.rol)).map(item => (
                <button key={item.tab} onClick={() => onNavigate(item.tab)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cream transition-all cursor-pointer text-left border border-transparent hover:border-borderSoft group">
                  <item.icon className="w-4 h-4 text-charcoalMuted group-hover:text-charcoal shrink-0" />
                  <span className="text-xs text-charcoalSoft group-hover:text-charcoal font-medium">{item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-charcoalMuted ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
          </div>

          {/* Estado de la empresa — solo admin+ */}
          {(isSuper || isAdmin) && (
            <div className="bg-white border border-borderSoft rounded-2xl p-4 space-y-3">
              <h3 className="font-serif font-semibold text-charcoal text-sm border-b border-borderSoft pb-2">Estado {selectedEmpresa.nombre}</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-charcoalMuted">Score compliance</span>
                  <span className="font-bold text-charcoal">{selectedEmpresa.complianceScore || 0}%</span>
                </div>
                <div className="w-full bg-cream rounded-full h-2">
                  <div className="h-2 rounded-full transition-all" style={{ width: `${selectedEmpresa.complianceScore || 0}%`, backgroundColor: (selectedEmpresa.complianceScore || 0) > 70 ? "#059669" : "#D97706" }}></div>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="text-charcoalMuted">Sedes registradas</span>
                  <span className="font-bold text-charcoal">{selectedEmpresa.sedes?.length || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-charcoalMuted">Usuarios activos</span>
                  <span className="font-bold text-charcoal">{perfiles.length}</span>
                </div>
              </div>
            </div>
          )}

          {/* Info rol invitado */}
          {isGuest && (
            <div className="bg-[#F5F0FF] border border-[#6E2FD4]/20 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4" style={{ color: "#6E2FD4" }} />
                <h3 className="font-serif font-semibold text-sm" style={{ color: "#6E2FD4" }}>Acceso externo</h3>
              </div>
              <p className="text-[10px] text-charcoalSoft font-sans leading-relaxed">
                Tienes acceso como abogado externo de <strong>{currentProfile.estudio_juridico}</strong>.
                Solo ves los módulos y documentos compartidos contigo.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* MODALES */}
      {showNuevaTarea && (
        <NuevaTareaModal
          onClose={() => setShowNuevaTarea(false)}
          onSave={handleSaveTarea}
          negocio_id={selectedEmpresa.id}
          perfiles={perfiles}
          currentProfile={currentProfile}
        />
      )}
      {showBusqueda && (
        <BusquedaGlobal
          negocio_id={selectedEmpresa.id}
          onNavigate={onNavigate}
          onClose={() => setShowBusqueda(false)}
        />
      )}
    </div>
  );
}
