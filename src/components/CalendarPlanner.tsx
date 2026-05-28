import React, { useState, useEffect } from "react";
import { Empresa, CalendarioEvento, UserProfile } from "../types";
import { Calendar as CalendarIcon, Clock, Users, PlusCircle, LayoutGrid, ListTodo, MapPin, ShieldCheck, Send } from "lucide-react";

interface CalendarPlannerProps {
  selectedEmpresa: Empresa;
  currentProfile: UserProfile;
}

export default function CalendarPlanner({ selectedEmpresa, currentProfile }: CalendarPlannerProps) {
  const [eventos, setEventos] = useState<CalendarioEvento[]>([]);
  const [viewMode, setViewMode] = useState<"planner" | "grid">("planner");
  
  // Custom manual event creation state
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState<"audiencia" | "manual">("manual");
  const [visibilidad, setVisibilidad] = useState<"interno" | "externo" | "compartido">(
    currentProfile.rol === "invitado" ? "compartido" : "interno"
  );

  useEffect(() => {
    fetchEvents();
  }, [selectedEmpresa]);

  const fetchEvents = async () => {
    try {
      const res = await fetch(`/api/eventos?negocio_id=${selectedEmpresa.id}`);
      const data = await res.json();
      setEventos(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !date) return;

    try {
      const res = await fetch("/api/eventos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          negocio_id: selectedEmpresa.id,
          titulo: title,
          fecha_inicio: date,
          tipo: type,
          visibilidad,
          participantes: ["viviana.correa@duragas.com"],
          ejecutado_por: currentProfile.nombre,
          de_externo: currentProfile.rol === "invitado"
        })
      });
      if (res.ok) {
        setTitle("");
        setDate("");
        setShowAddEvent(false);
        fetchEvents();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Group events for planner temporal lanes
  const filterPlannerLanes = () => {
    const todayStr = new Date().toISOString().split("T")[0];
    
    // Simulating temporal horizons for high-fidelity interactive flow:
    // Pinned to may-june 2026 based on mockups
    const hoy: CalendarioEvento[] = [];
    const estaSemana: CalendarioEvento[] = [];
    const proximos30Dias: CalendarioEvento[] = [];

    eventos.forEach((ev) => {
      const evDate = ev.fecha_inicio.substring(0, 10);
      if (evDate === "2026-05-27" || evDate === todayStr) {
        hoy.push(ev);
      } else if (evDate.startsWith("2026-06") || evDate === "2026-05-28" || evDate === "2026-05-29") {
        estaSemana.push(ev);
      } else {
        proximos30Dias.push(ev);
      }
    });

    return { hoy, estaSemana, proximos30Dias };
  };

  const { hoy, estaSemana, proximos30Dias } = filterPlannerLanes();

  return (
    <div className="space-y-6">
      
      {/* HEADER ACTION TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-borderSoft pb-4">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-charcoal">
            Calendario Legal & Planner
          </h1>
          <p className="text-sm text-charcoalSoft font-sans">
            Planifique y asocie plazos, audiencias de juicio y reuniones corporativas en un workspace integrado.
          </p>
        </div>

        <div className="flex gap-2">
          {/* Toggle buttons */}
          <button
            onClick={() => setViewMode("planner")}
            className={`inline-flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer ${
              viewMode === "planner" ? "bg-charcoal text-cream" : "bg-paper hover:bg-paperDark border border-borderSoft"
            }`}
          >
            <ListTodo className="w-4 h-4" />
            Planner Semanal
          </button>
          
          <button
            onClick={() => setViewMode("grid")}
            className={`inline-flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer ${
              viewMode === "grid" ? "bg-charcoal text-cream" : "bg-paper hover:bg-paperDark border border-borderSoft"
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            Cuadrícula Mensual
          </button>

          <button
            onClick={() => setShowAddEvent(true)}
            className="inline-flex items-center gap-1.5 bg-sidebarRose text-cream text-xs font-semibold px-4 py-2 rounded-xl hover:bg-charcoalSoft transition-transform cursor-pointer font-sans"
          >
            <PlusCircle className="w-4 h-4" />
            Agendar Evento
          </button>
        </div>
      </div>

      {/* PERSPECTIVA DE ABOGADOS EXTERNOS DISCLAIMER BANNER */}
      {currentProfile.rol === "invitado" && (
        <div className="bg-roseSoft/30 border border-roseOld/20 rounded-2xl p-4.5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <h3 className="text-sm font-serif font-bold text-charcoal flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-sidebarRose animate-pulse"></span>
              Co-Planificación de Términos de Proceso y Defensa Activa
            </h3>
            <p className="text-[11px] text-charcoalSoft font-sans leading-relaxed">
              Usted está operando con credenciales de <strong>Abogado Externo (Estudio Jurídico Montblanc)</strong>. Al inscribir plazos de proceso o agendar eventos en este Planner Conjunto, se despacharán notificaciones inmediatas a los defensores In-house y administradores de <strong>{selectedEmpresa.nombre}</strong> con mayor nivel de acceso.
            </p>
          </div>
          <div className="shrink-0 font-mono text-[9px] uppercase tracking-wider font-bold text-sidebarRose border border-sidebarRose/20 bg-cream/50 px-3 py-1.5 rounded-xl">
            🤝 Sincronizado en Tiempo Real
          </div>
        </div>
      )}

      {/* CREATE EVENT DIALOG POPUP */}
      {showAddEvent && (
        <div className="bg-paper border border-borderSoft p-6 rounded-2xl max-w-md mx-auto space-y-4">
          <h3 className="text-xl font-serif font-semibold">Agendar Nueva Audiencia o Reunión</h3>
          <form onSubmit={handleAddEvent} className="space-y-3 font-sans text-xs">
            <div className="field">
              <label className="block text-charcoalMuted font-bold uppercase mb-1">Título del Evento</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Reunión preparatoria con Soria"
                className="w-full bg-cream border border-borderSoft p-2.5 rounded-lg text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-charcoalMuted font-bold uppercase mb-1">Fecha y Hora</label>
                <input
                  type="datetime-local"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-cream border border-borderSoft p-2 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-charcoalMuted font-bold uppercase mb-1">Tipo de Evento</label>
                <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full bg-cream border border-borderSoft p-2.5 rounded-lg text-xs">
                  <option value="manual">Reunión de Cumplimiento (Manual)</option>
                  <option value="audiencia">Audiencia de Juicio (COGEP)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-charcoalMuted font-bold uppercase mb-1">Visibilidad de Externos</label>
              <select value={visibilidad} onChange={(e) => setVisibilidad(e.target.value as any)} className="w-full bg-cream border border-borderSoft p-2.5 rounded-lg text-xs">
                <option value="interno">Solo Abogados Internos (Confidencial)</option>
                <option value="externo">Solo Invitado Externo</option>
                <option value="compartido">Compartido de forma mutua</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={() => setShowAddEvent(false)}
                className="bg-cream border border-borderSoft px-4 py-2 rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="bg-charcoal text-cream hover:bg-charcoalSoft px-5 py-2 rounded-lg cursor-pointer"
              >
                Inscribir Evento
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VIEWMODE: PLANNER HORIZON LANES */}
      {viewMode === "planner" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* LANE 1: HOY */}
          <div className="bg-paper border border-borderSoft rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-borderSoft pb-2">
              <h3 className="font-serif font-bold text-lg text-charcoal">Límite: Hoy</h3>
              <span className="bg-dangerSoft text-danger text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                {hoy.length} Urgentes
              </span>
            </div>
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {hoy.length === 0 ? (
                <div className="text-center py-12 text-charcoalMuted text-xs font-sans italic">Sin compromisos para hoy.</div>
              ) : (
                hoy.map((ev) => (
                  <div key={ev.id} className="bg-cream p-4 border border-borderSoft rounded-xl space-y-2.5 transition-shadow hover:shadow-sm">
                    <div className="flex justify-between items-start gap-1">
                      <span className={`px-2 py-0.5 rounded font-sans text-[8px] font-bold uppercase tracking-wider ${
                        ev.tipo === "vencimiento_matriz" 
                          ? "bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20" 
                          : "bg-danger/10 text-danger"
                      }`}>
                        {ev.tipo === "vencimiento_matriz" ? "Cumplimiento Matriz 🛡️" : ev.tipo}
                      </span>
                    </div>
                    <h4 className="font-serif font-bold text-charcoal text-sm leading-snug">{ev.titulo}</h4>
                    <div className="flex items-center gap-1 text-[10px] text-charcoalMuted font-mono">
                      <Clock className="w-3.5 h-3.5 text-roseOld" />
                      <span>{ev.fecha_inicio.replace("T", " ")}</span>
                    </div>

                    {/* Assigned Participants detail */}
                    <div className="text-[10px] pt-1.5 border-t border-borderSoft/40 space-y-0.5 font-sans leading-relaxed">
                      {ev.creado_por_nombre && (
                        <div>
                          <span className="text-charcoalMuted">Asignado por:</span> <strong className="text-charcoal">{ev.creado_por_nombre}</strong>
                        </div>
                      )}
                      {ev.participantes && ev.participantes.length > 0 && (
                        <div>
                          <span className="text-charcoalMuted">Responsable(s):</span> <strong className="text-sidebarRose">{ev.participantes.join(", ")}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* LANE 2: ESTA SEMANA */}
          <div className="bg-paper border border-borderSoft rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-borderSoft pb-2">
              <h3 className="font-serif font-bold text-lg text-charcoal">Esta Semana (May 28 - Jun 05)</h3>
              <span className="bg-warningSoft text-warning text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                {estaSemana.length} Items
              </span>
            </div>
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {estaSemana.length === 0 ? (
                <div className="text-center py-12 text-charcoalMuted text-xs font-sans italic">Sin compromisos esta semana.</div>
              ) : (
                estaSemana.map((ev) => (
                  <div key={ev.id} className="bg-cream p-4 border border-borderSoft rounded-xl space-y-2.5 transition-shadow hover:shadow-sm">
                    <div className="flex justify-between items-start gap-1">
                      <span className={`px-2 py-0.5 rounded font-sans text-[8px] font-bold uppercase tracking-wider ${
                        ev.tipo === "vencimiento_matriz" 
                          ? "bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20" 
                          : "bg-sidebarRose/10 text-sidebarRose"
                      }`}>
                        {ev.tipo === "vencimiento_matriz" ? "Cumplimiento Matriz 🛡️" : ev.tipo}
                      </span>
                    </div>
                    <h4 className="font-serif font-bold text-charcoal text-sm leading-snug">{ev.titulo}</h4>
                    <div className="flex items-center gap-1 text-[10px] text-charcoalMuted font-mono">
                      <Clock className="w-3.5 h-3.5 text-roseOld" />
                      <span>{ev.fecha_inicio.replace("T", " ")}</span>
                    </div>

                    {/* Assigned Participants detail */}
                    <div className="text-[10px] pt-1.5 border-t border-borderSoft/40 space-y-0.5 font-sans leading-relaxed">
                      {ev.creado_por_nombre && (
                        <div>
                          <span className="text-charcoalMuted">Asignado por:</span> <strong className="text-charcoal">{ev.creado_por_nombre}</strong>
                        </div>
                      )}
                      {ev.participantes && ev.participantes.length > 0 && (
                        <div>
                          <span className="text-charcoalMuted">Responsable(s):</span> <strong className="text-sidebarRose">{ev.participantes.join(", ")}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* LANE 3: PROXIMOS 30 DIAS */}
          <div className="bg-paper border border-borderSoft rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-borderSoft pb-2">
              <h3 className="font-serif font-bold text-lg text-charcoal">Siguientes 30 Días</h3>
              <span className="bg-charcoal/10 text-charcoalMuted text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                {proximos30Dias.length} Pendientes
              </span>
            </div>
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {proximos30Dias.length === 0 ? (
                <div className="text-center py-12 text-charcoalMuted text-xs font-sans italic">Sin compromisos en este período.</div>
              ) : (
                proximos30Dias.map((ev) => (
                  <div key={ev.id} className="bg-cream p-4 border border-borderSoft rounded-xl space-y-2.5 transition-shadow hover:shadow-sm">
                    <div className="flex justify-between items-start gap-1">
                      <span className={`px-2 py-0.5 rounded font-sans text-[8px] font-bold uppercase tracking-wider ${
                        ev.tipo === "vencimiento_matriz" 
                          ? "bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/20" 
                          : "bg-charcoal/5 text-charcoalMuted"
                      }`}>
                        {ev.tipo === "vencimiento_matriz" ? "Cumplimiento Matriz 🛡️" : ev.tipo}
                      </span>
                    </div>
                    <h4 className="font-serif font-bold text-charcoal text-sm leading-snug">{ev.titulo}</h4>
                    <div className="flex items-center gap-1 text-[10px] text-charcoalMuted font-mono">
                      <Clock className="w-3.5 h-3.5 text-roseOld" />
                      <span>{ev.fecha_inicio.substring(0, 10)}</span>
                    </div>

                    {/* Assigned Participants detail */}
                    <div className="text-[10px] pt-1.5 border-t border-borderSoft/40 space-y-0.5 font-sans leading-relaxed">
                      {ev.creado_por_nombre && (
                        <div>
                          <span className="text-charcoalMuted">Asignado por:</span> <strong className="text-charcoal">{ev.creado_por_nombre}</strong>
                        </div>
                      )}
                      {ev.participantes && ev.participantes.length > 0 && (
                        <div>
                          <span className="text-charcoalMuted">Responsable(s):</span> <strong className="text-sidebarRose">{ev.participantes.join(", ")}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* VIEWMODE: GRID CALENDAR MONTH OVERVIEW */}
      {viewMode === "grid" && (
        <div className="bg-paper border border-borderSoft rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-borderSoft pb-4">
            <h3 className="font-serif font-semibold text-lg text-charcoal">Cuadrícula General de Fechas</h3>
            <span className="text-xs uppercase font-mono tracking-wider font-bold text-charcoalMuted">Evaluación Mayo - Julio 2026</span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-sans font-bold text-[10px] uppercase text-charcoalMuted tracking-wider mb-2">
            <div>Dom</div><div>Lun</div><div>Mar</div><div>Mie</div><div>Jue</div><div>Vie</div><div>Sab</div>
          </div>

          {/* Simple grid mapping of days for mock representation matches exact Ecuador litigation schedule */}
          <div className="grid grid-cols-7 gap-1">
            {/* Blank padding days for May 2026 start */}
            <div className="min-h-[80px] bg-cream/20 border border-borderSoft/30 rounded p-1 text-[10px] opacity-20">26</div>
            <div className="min-h-[80px] bg-cream/20 border border-borderSoft/30 rounded p-1 text-[10px] opacity-20">27</div>
            <div className="min-h-[80px] bg-cream/20 border border-borderSoft/30 rounded p-1 text-[10px] opacity-20">28</div>
            <div className="min-h-[80px] bg-cream/20 border border-borderSoft/30 rounded p-1 text-[10px] opacity-20">29</div>
            <div className="min-h-[80px] bg-cream/20 border border-borderSoft/30 rounded p-1 text-[10px] opacity-20">30</div>
            
            {/* Real May 2026 Grid days */}
            <div className="min-h-[80px] bg-cream border border-borderSoft/40 rounded p-1 text-[10px] text-charcoalSoft flex flex-col justify-between">
              <span>01</span>
            </div>
            <div className="min-h-[80px] bg-cream border border-borderSoft/40 rounded p-1 text-[10px] text-charcoalSoft flex flex-col justify-between">
              <span>02</span>
            </div>
            
            {/* Other days */}
            {Array.from({ length: 28 }).map((_, di) => {
              const dayNum = di + 3;
              // Check if any event falls in this day
              // We seek simple simulated markers for 24-may (Batalla), etc.
              const is24May = dayNum === 24;
              const is27May = dayNum === 27;

              return (
                <div key={di} className={`min-h-[80px] border border-borderSoft/40 rounded p-1 text-[10px] text-charcoalSoft flex flex-col justify-between transition-colors ${
                  is27May ? "bg-roseSoft" : "bg-cream"
                }`}>
                  <span className="font-bold">{dayNum}</span>
                  
                  {is24May && (
                    <span className="bg-dangerSoft text-danger text-[8px] p-0.5 rounded leading-none block font-sans truncate">
                      🔒 Feriado Batalla
                    </span>
                  )}

                  {is27May && (
                    <span className="bg-sidebarRose text-cream text-[8px] p-0.5 rounded leading-none block font-sans truncate">
                      📢 Lanzamiento LexControl
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
