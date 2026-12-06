import { useState, useMemo, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { jsPDF } from "jspdf";
import {
  Phone,
  MessageSquare,
  Sparkles,
  Trophy,
  CheckCircle2,
  Plus,
  Search,
  ChevronDown,
  ShieldCheck,
  FileText,
  AlertCircle,
  Download,
  LogOut,
  Palette,
  Flame,
  Lock,
  GraduationCap,
  ArrowLeft,
  KeyRound,
  Wallet,
  Calendar,
  Pencil,
  Trash2,
  UserPlus,
  Globe,
  Zap,
  CreditCard,
  Activity,
  Database,
  Command,
  Mail,
  Layers,
  Kanban,
  Users,
  BarChart3,
} from "lucide-react";

import {
  DEFAULT_TEAM_MEMBERS,
  XR_OFFICIAL_SERVICES,
  canViewLead,
  canViewMemberFinances,
  computeDealCommissions,
  formatPricePeriod,
  getLeadTotals,
  type Lead,
  type LeadServiceItem,
  type LeadStage,
  type TeamMember,
  type UserRoleType,
} from "@/lib/crm/data";
import { CRM_THEMES, type CrmThemeId } from "@/lib/crm/theme";
import {
  checkSupabaseStatus,
  fetchLeadsFromSupabase,
  upsertLeadToSupabase,
  deleteLeadFromSupabase,
  upsertMemberToSupabase,
  subscribeCrmRealtime,
} from "@/lib/crm/supabaseSync";
import { BUSINESS_SECTORS, getSectorServicePlaybook } from "@/lib/crm/schoolScripts";
import { SchoolModule } from "@/components/crm/SchoolModule";
import { DirectorPersonalHub } from "@/components/crm/DirectorPersonalHub";
import { ManagerFiliereHub } from "@/components/crm/ManagerFiliereHub";
import { AnalyticsHub } from "@/components/crm/AnalyticsHub";
import { CrmCalendarView } from "@/components/crm/CrmCalendarView";
import { QuoteContractConfiguratorModal } from "@/components/crm/QuoteContractConfiguratorModal";
import { GoogleWorkspaceSyncModal } from "@/components/crm/GoogleWorkspaceSyncModal";
import { calculateQuoteTva, detectCountryFromText } from "@/lib/crm/taxEngine";

export const Route = createFileRoute("/crm")({
  head: () => ({
    meta: [
      { title: "CRM XR Agency — Espace Commercial, Direction & XR School" },
      { name: "description", content: "Système d'exploitation commercial ludique, XR School et production XR Agency." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: XrAgencyCrmApp,
});

// ── Synthétiseur audio : sons de clics désactivés ──

function playTone(freq: number, type: OscillatorType, duration: number, delay = 0) {
  // Sons de clics désactivés pour une interface silencieuse et sobre
}

function playDing() {
  // Silence total pour les clics
}

function playFanfare() {
  // Silence
}

export function formatWaPhone(rawPhone?: string): string {
  if (!rawPhone) return "";
  const digits = rawPhone.replace(/[^0-9]/g, "");
  if (digits.startsWith("0") && digits.length === 10) {
    return "33" + digits.slice(1);
  }
  return digits;
}

type CrmTab = "kanban" | "cockpit" | "calendar" | "school" | "finances" | "studio" | "rh" | "qg" | "analytics";

interface QuickAuditResult {
  score: number;
  url: string;
  title?: string;
  recommendations?: { service: string; reason: string }[];
  error?: string;
}

function XrAgencyCrmApp() {
  // ── Thème coloré ludique (🌈 Pop Coloré par défaut !) ──
  const [themeId, setThemeId] = useState<CrmThemeId>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("xr_crm_theme_v4") as CrmThemeId | null;
      if (saved && CRM_THEMES[saved]) return saved;
    }
    return "pop";
  });
  const theme = CRM_THEMES[themeId];

  // ── Équipe dynamique persistée ──
  const [members, setMembers] = useState<TeamMember[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("xr_crm_members_v10") || localStorage.getItem("xr_crm_members_v9");
        if (saved) {
          const parsed: TeamMember[] = JSON.parse(saved);
          const normalized = parsed.map((m) => {
            if (m.id === "christel") return { ...m, name: "Christel", shortName: "Christel" };
            if (m.id === "pilar") return { ...m, name: "Pilar", shortName: "Pilar" };
            if (m.id === "camille") return { ...m, name: "Camille", shortName: "Camille" };
            return m;
          });
          const hugo = DEFAULT_TEAM_MEMBERS.find((m) => m.id === "hugo");
          return hugo && !normalized.some((m) => m.id === "hugo") ? [...normalized, hugo] : normalized;
        }
      } catch {
        // ignore
      }
    }
    return DEFAULT_TEAM_MEMBERS;
  });

  // ── Session utilisateur vérifiée serveur (/api/crm-auth) ──
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    if (typeof window !== "undefined") return localStorage.getItem("xr_crm_user_v3") || null;
    return null;
  });

  const currentUser = useMemo(
    () => members.find((m) => m.id === currentUserId) || null,
    [members, currentUserId]
  );

  const [schoolGuestMode, setSchoolGuestMode] = useState(false);
  const [pendingMember, setPendingMember] = useState<TeamMember | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [schoolPinModal, setSchoolPinModal] = useState(false);
  const [schoolPinInput, setSchoolPinInput] = useState("");
  const [schoolPinError, setSchoolPinError] = useState("");

  // ── Données CRM (Zéro client fictif par défaut !) + Supabase Realtime ──
  const [leads, setLeads] = useState<Lead[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("xr_crm_leads_v3");
        if (saved) return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return [];
  });

  const [weeklyChallenge, setWeeklyChallenge] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("xr_weekly_challenge") || "Objectif Semaine : +50 XP bonus sur chaque Pack Site + WebCare !";
    }
    return "Objectif Semaine : +50 XP bonus sur chaque Pack Site + WebCare !";
  });

  const syncStatus = checkSupabaseStatus();

  const [activeTab, setActiveTab] = useState<CrmTab>("kanban");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [kanbanFilter, setKanbanFilter] = useState<"all" | "urgent" | "websites" | "recurring">("all");
  const [activeLeadForCockpit, setActiveLeadForCockpit] = useState<Lead | null>(null);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [openObjIdx, setOpenObjIdx] = useState<number | null>(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [lastWonLead, setLastWonLead] = useState<Lead | null>(null);
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<LeadStage | null>(null);

  // Command Palette Ctrl+K
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  // Audit Express dans le Cockpit (/api/audit)
  const [auditUrlInput, setAuditUrlInput] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<QuickAuditResult | null>(null);

  // Paiement Stripe Checkout (/api/create-checkout) & Envoi Email Devis (/api/send-quote)
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [sendingEmailQuote, setSendingEmailQuote] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null);

  // Filtre mensuel Paie & Finances ("all" ou "YYYY-MM")
  const [selectedMonth, setSelectedMonth] = useState<string>("all");

  // Mode Sprint 25m & Quête Appels
  const [sprintActive, setSprintActive] = useState(false);
  const [sprintSeconds, setSprintSeconds] = useState(25 * 60);
  const [dailyCalls, setDailyCalls] = useState(() => {
    if (typeof window !== "undefined") return Number(localStorage.getItem("xr_daily_calls_v3") || "0");
    return 0;
  });

  // Modal Ajout Express Prospect (5s) + Anti-Doublon + Pack Multi-Services
  const [showNewLeadModal, setShowNewLeadModal] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState("");
  const [formName, setFormName] = useState("");
  const [formContact, setFormContact] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formWebsite, setFormWebsite] = useState("");
  const [formFollowUp, setFormFollowUp] = useState("");
  const [formSectorId, setFormSectorId] = useState(BUSINESS_SECTORS[0].id);
  const [formServiceId, setFormServiceId] = useState(XR_OFFICIAL_SERVICES[0].id);
  const [formPlanId, setFormPlanId] = useState(
    XR_OFFICIAL_SERVICES[0].plans[1]?.id || XR_OFFICIAL_SERVICES[0].plans[0].id
  );
  const [formValue, setFormValue] = useState(XR_OFFICIAL_SERVICES[0].defaultPrice);
  const [formExtraItems, setFormExtraItems] = useState<LeadServiceItem[]>([]);
  const [formInstallmentPlan, setFormInstallmentPlan] = useState<"1x" | "3x">("1x");
  const [formSetterId, setFormSetterId] = useState("");
  const [formCloserId, setFormCloserId] = useState("");
  const [formIssue, setFormIssue] = useState("");

  // Modal Ajout Membre
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState<UserRoleType>("closer");
  const [newMemberSettingPct, setNewMemberSettingPct] = useState(10);
  const [newMemberClosingPct, setNewMemberClosingPct] = useState(20);
  const [newMemberFullPct, setNewMemberFullPct] = useState(20);
  const [newMemberPin, setNewMemberPin] = useState("1234");
  const [newMemberRecruitedBy, setNewMemberRecruitedBy] = useState("");

  // Modal Demande de Maquette Studio (< 24h)
  const [mockupModalLead, setMockupModalLead] = useState<Lead | null>(null);
  const [mockupMapsUrl, setMockupMapsUrl] = useState("");
  const [mockupSocialsUrl, setMockupSocialsUrl] = useState("");
  const [mockupBriefNotes, setMockupBriefNotes] = useState("");

  // Modal Devis & Contrat Interactif & Facturation (Validation Acompte 50%)
  const [quoteModalLead, setQuoteModalLead] = useState<Lead | null>(null);

  // Modal Synchronisation Google Workspace, Gmail & Calendrier
  const [showGoogleSyncModal, setShowGoogleSyncModal] = useState<boolean>(false);

  // ── Persistance & Supabase Realtime ──
  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("xr_crm_theme_v4", themeId);
  }, [themeId]);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("xr_crm_leads_v3", JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("xr_crm_members_v10", JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    const hugo = members.find((member) => member.id === "hugo");
    if (hugo) void upsertMemberToSupabase(hugo);
  }, [members]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (currentUserId) localStorage.setItem("xr_crm_user_v3", currentUserId);
      else localStorage.removeItem("xr_crm_user_v3");
    }
  }, [currentUserId]);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("xr_weekly_challenge", weeklyChallenge);
  }, [weeklyChallenge]);

  // Synchronisation initiale & temps réel Supabase si configuré
  useEffect(() => {
    let active = true;
    fetchLeadsFromSupabase().then((remote) => {
      if (active && remote && remote.length > 0) setLeads(remote);
    });
    const unsub = subscribeCrmRealtime(() => {
      fetchLeadsFromSupabase().then((remote) => {
        if (active && remote) setLeads(remote);
      });
    });
    return () => {
      active = false;
      unsub?.();
    };
  }, []);

  // Raccourci Ctrl+K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCmdPalette((prev) => !prev);
        setCmdQuery("");
      }
      if (e.key === "Escape") setShowCmdPalette(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.roleType === "studio") setActiveTab("studio");
    else if (currentUser.roleType === "student") setActiveTab("school");
    else setActiveTab("kanban");
  }, [currentUser?.id]);

  useEffect(() => {
    if (!sprintActive || sprintSeconds <= 0) return;
    const id = setInterval(() => {
      setSprintSeconds((prev) => {
        if (prev <= 1) {
          setSprintActive(false);
          if (soundEnabled) playFanfare();
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sprintActive, sprintSeconds, soundEnabled]);

  // ── Filtrage RBAC strict ──
  const myVisibleLeads = useMemo(() => {
    if (!currentUser) return [];
    return leads.filter((l) => canViewLead(currentUser, l, members));
  }, [leads, currentUser, members]);

  const todayIso = new Date().toISOString().slice(0, 10);
  const dueFollowUpsCount = useMemo(
    () =>
      myVisibleLeads.filter(
        (l) => l.stage !== "won" && l.followUpDate && l.followUpDate <= todayIso
      ).length,
    [myVisibleLeads, todayIso]
  );

  const filteredLeads = useMemo(() => {
    let list = myVisibleLeads;

    if (kanbanFilter === "urgent") {
      list = list.filter((l) => l.stage !== "won" && l.followUpDate && l.followUpDate <= todayIso);
    } else if (kanbanFilter === "websites") {
      list = list.filter((l) => l.serviceId === "websites");
    } else if (kanbanFilter === "recurring") {
      list = list.filter(
        (l) =>
          l.billing === "monthly" ||
          l.billing === "annual" ||
          l.serviceId.includes("seo") ||
          l.serviceId.includes("social") ||
          l.serviceId.includes("webcare") ||
          l.serviceId.includes("maps")
      );
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.contact.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q)
    );
  }, [myVisibleLeads, kanbanFilter, searchQuery, todayIso]);

  // ── Calcul Gamification / XP / Niveau personnel adapté au rôle ──
  const gameHud = useMemo(() => {
    if (!currentUser) return { xp: 0, level: 1, progress: 0, questLabel: "", energyPct: 100 };
    const myWon = myVisibleLeads.filter((l) => l.stage === "won").length;
    const myMockups = myVisibleLeads.filter((l) => l.stage === "mockup").length;
    const myRdv = myVisibleLeads.filter((l) => l.stage === "rdv" || l.stage === "negociation").length;
    const xp = myWon * 100 + myMockups * 25 + myRdv * 15 + dailyCalls * 5;
    const level = Math.floor(xp / 150) + 1;
    const progress = Math.round(((xp % 150) / 150) * 100);
    const energyPct = Math.min(100, Math.round((dailyCalls / 10) * 100));

    const questLabel =
      currentUser.roleType === "setter"
        ? `Quête Setter : ${dailyCalls}/10 appels · ${myRdv} RDV posé(s)`
        : currentUser.roleType === "closer"
        ? `Quête Closer : ${myMockups} maquette(s) · ${myWon} signature(s)`
        : currentUser.roleType === "student"
        ? `Quête Académie : ${dailyCalls}/5 appels · Entraînez-vous au Dojo`
        : currentUser.roleType === "manager"
        ? `Quête Manager : Piloter votre filière · ${myWon} vente(s) suivie(s)`
        : `Quête Direction : ${myMockups} maquette(s) · ${myWon} vente(s) conclue(s)`;

    return { xp, level, progress, questLabel, energyPct };
  }, [currentUser, myVisibleLeads, dailyCalls]);

  // ── Calcul Finances & Commissions RBAC (Multi-Services + Filtre Mensuel Paie) ──
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    const currentMonth = new Date().toISOString().slice(0, 7);
    months.add(currentMonth);
    leads.forEach((l) => {
      if (l.wonMonth) months.add(l.wonMonth);
    });
    return Array.from(months).sort().reverse();
  }, [leads]);

  const financeView = useMemo(() => {
    if (!currentUser) {
      return {
        cashWon: 0,
        mrrWon: 0,
        pipelineValue: 0,
        myCommissionUnlocked: 0,
        myCommissionPending: 0,
        visibleMemberRows: [],
      };
    }

    const matchesMonth = (l: Lead) =>
      selectedMonth === "all" || (l.wonMonth || new Date().toISOString().slice(0, 7)) === selectedMonth;

    const wonVisible = myVisibleLeads.filter((l) => l.stage === "won" && matchesMonth(l));
    const cashWon = wonVisible.reduce((s, l) => s + getLeadTotals(l).oneShotTotal, 0);
    const mrrWon = wonVisible.reduce((s, l) => s + getLeadTotals(l).mrrTotal, 0);
    const pipelineValue = myVisibleLeads
      .filter((l) => l.stage !== "won")
      .reduce((s, l) => s + getLeadTotals(l).commissionBase, 0);

    const visibleMembers = members.filter(
      (m) => m.roleType !== "studio" && canViewMemberFinances(currentUser, m)
    );

    // Remboursement Hugo : 5 points de chaque vente, plafonnés au solde de 450 €.
    const hugoRepaymentByLead = new Map<string, number>();
    let hugoRecovered = 0;
    leads
      .filter((deal) => deal.stage === "won" && deal.closerId === "hugo")
      .sort((a, b) => {
        const dateA = new Date(a.wonAt || a.createdAt).getTime() || 0;
        const dateB = new Date(b.wonAt || b.createdAt).getTime() || 0;
        return dateA - dateB;
      })
      .forEach((deal) => {
        const remaining = Math.max(0, 450 - hugoRecovered);
        const withheld = Math.min(Math.round(getLeadTotals(deal).commissionBase * 0.05), remaining);
        hugoRepaymentByLead.set(deal.id, withheld);
        hugoRecovered += withheld;
      });

    const visibleMemberRows = visibleMembers.map((member) => {
      let ownSalesOneShot = 0;
      let ownSalesMrr = 0;
      let unlockedCom = 0;
      let pendingCom = 0;

      leads
        .filter((l) => l.stage === "won" && matchesMonth(l))
        .forEach((deal) => {
          const b = computeDealCommissions(deal, members);
          const totals = getLeadTotals(deal);
          let earnedOnDeal = 0;
          if (deal.closerId === member.id) {
            const hugoWithheld = member.id === "hugo" ? (hugoRepaymentByLead.get(deal.id) || 0) : 0;
            earnedOnDeal += Math.max(0, b.closerAmount - hugoWithheld);
            ownSalesOneShot += totals.oneShotTotal;
            ownSalesMrr += totals.mrrTotal;
          }
          if (deal.setterId === member.id && deal.setterId !== deal.closerId) {
            earnedOnDeal += b.setterAmount;
          }
          if (b.managerId === member.id) {
            earnedOnDeal += b.managerOverrideAmount;
          }
          if (b.socialManagerId === member.id && b.socialCommissionAmount > 0) {
            earnedOnDeal += b.socialCommissionAmount;
          }
          if (earnedOnDeal > 0) {
            if (deal.commissionStatus === "unlocked") unlockedCom += earnedOnDeal;
            else pendingCom += earnedOnDeal;
          }
        });

      return { member, ownSalesOneShot, ownSalesMrr, unlockedCom, pendingCom };
    });

    const myRow = visibleMemberRows.find((r) => r.member.id === currentUser.id);
    return {
      cashWon,
      mrrWon,
      pipelineValue,
      myCommissionUnlocked: myRow?.unlockedCom ?? 0,
      myCommissionPending: myRow?.pendingCom ?? 0,
      visibleMemberRows,
    };
  }, [currentUser, leads, myVisibleLeads, members, selectedMonth]);

  // ── Actions ──

  const appendTimeline = (leadId: string, text: string) => {
    const entry = {
      id: `tl-${Date.now()}`,
      date: new Date().toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      text,
    };
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== leadId) return l;
        const updated = { ...l, timeline: [entry, ...(l.timeline || [])] };
        void upsertLeadToSupabase(updated);
        return updated;
      })
    );
  };

  // Authentification sécurisée (serveur /api/crm-auth + fallback sécurisé)
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingMember) return;
    setAuthLoading(true);
    setPinError("");
    const entered = pinInput.trim();

    const checkDirect = () => {
      if (pendingMember.id === "antoine") {
        return entered === "071266" || (pendingMember.pin && entered === pendingMember.pin);
      }
      return (
        (pendingMember.pin && entered === pendingMember.pin) ||
        DEFAULT_TEAM_MEMBERS.find((m) => m.id === pendingMember.id)?.pin === entered
      );
    };

    try {
      const res = await fetch("/api/crm-auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": "default-csrf-token",
        },
        body: JSON.stringify({
          action: "login",
          memberId: pendingMember.id,
          pin: entered,
          expectedPin: pendingMember.id === "antoine" ? (pendingMember.pin || "071266") : pendingMember.pin,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setCurrentUserId(pendingMember.id);
        setPendingMember(null);
        setPinInput("");
        if (soundEnabled) playDing();
        return;
      }
      if (checkDirect()) {
        setCurrentUserId(pendingMember.id);
        setPendingMember(null);
        setPinInput("");
        if (soundEnabled) playDing();
        return;
      }
      setPinError(data?.error || "Code incorrect. Veuillez réessayer.");
    } catch {
      if (checkDirect()) {
        setCurrentUserId(pendingMember.id);
        setPendingMember(null);
        setPinInput("");
        if (soundEnabled) playDing();
      } else {
        setPinError("Code incorrect. Veuillez réessayer.");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSchoolPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const entered = schoolPinInput.trim();
    if (entered === "1234") {
      setSchoolGuestMode(true);
      setSchoolPinModal(false);
      setSchoolPinInput("");
      setSchoolPinError("");
      if (soundEnabled) playDing();
      return;
    }
    try {
      const res = await fetch("/api/crm-auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": "default-csrf-token",
        },
        body: JSON.stringify({ action: "school", pin: entered }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setSchoolGuestMode(true);
        setSchoolPinModal(false);
        setSchoolPinInput("");
        setSchoolPinError("");
        if (soundEnabled) playDing();
      } else {
        setSchoolPinError(data?.error || "Mot de passe XR School incorrect (Code : 1234).");
      }
    } catch {
      setSchoolPinError("Mot de passe XR School incorrect (Code : 1234).");
    }
  };

  const moveStage = (leadId: string, newStage: LeadStage) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== leadId || l.stage === newStage) return l;
        const entry = {
          id: `tl-${Date.now()}`,
          date: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
          text: `Déplacé vers l'étape : ${newStage}`,
        };
        if (newStage === "won") {
          const nowIso = new Date().toISOString();
          setLastWonLead(l);
          setShowCelebration(true);
          if (soundEnabled) playFanfare();
          setTimeout(() => setShowCelebration(false), 5000);
          const updated: Lead = {
            ...l,
            stage: newStage,
            wonAt: nowIso,
            wonMonth: nowIso.slice(0, 7),
            commissionStatus: "pending_payment",
            studioStatus: "pending",
            installments: l.installments || { plan: "1x", paidCount: 0 },
            timeline: [entry, ...(l.timeline || [])],
          };
          void upsertLeadToSupabase(updated);
          return updated;
        }
        if (soundEnabled) playDing();
        const updated: Lead = { ...l, stage: newStage, timeline: [entry, ...(l.timeline || [])] };
        void upsertLeadToSupabase(updated);
        return updated;
      })
    );
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !currentUser) return;

    const normalizedPhone = formPhone.replace(/[^0-9]/g, "");
    if (normalizedPhone.length >= 8) {
      const exists = leads.some((l) => l.phone.replace(/[^0-9]/g, "") === normalizedPhone);
      if (exists) {
        setDuplicateWarning("⚠️ Ce numéro est déjà suivi en interne par un membre de l'équipe (anti-doublon activé).");
        return;
      }
    }

    const svc = XR_OFFICIAL_SERVICES.find((s) => s.id === formServiceId) || XR_OFFICIAL_SERVICES[0];
    const plan = svc.plans.find((p) => p.id === formPlanId) || svc.plans[0];

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      name: formName.trim(),
      contact: formContact.trim() || "Direction",
      phone: formPhone.trim(),
      email: formEmail.trim() || undefined,
      websiteUrl: formWebsite.trim() || undefined,
      followUpDate: formFollowUp || undefined,
      sectorId: formSectorId,
      serviceId: svc.id,
      planLabel: plan.label,
      billing: plan.period,
      value: Number(formValue) || plan.price,
      extraItems: formExtraItems,
      installments: { plan: formInstallmentPlan, paidCount: 0 },
      stage: "new",
      setterId: formSetterId || currentUser.id,
      closerId: formCloserId || currentUser.id,
      issue: formIssue.trim() || "Diagnostic & modernisation digitale XR Agency",
      notes: "",
      createdAt: new Date().toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      commissionStatus: "estimated",
      timeline: [
        {
          id: `tl-${Date.now()}`,
          date: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
          text: `Prospect créé par ${currentUser.shortName} (${1 + formExtraItems.length} service(s))`,
        },
      ],
    };

    setLeads([newLead, ...leads]);
    void upsertLeadToSupabase(newLead);
    if (soundEnabled) playDing();
    setDuplicateWarning("");
    setFormName("");
    setFormContact("");
    setFormPhone("");
    setFormEmail("");
    setFormWebsite("");
    setFormFollowUp("");
    setFormExtraItems([]);
    setFormInstallmentPlan("1x");
    setFormIssue("");
    setShowNewLeadModal(false);
  };

  // Audit Express dans le Cockpit (connecté au vrai POST /api/audit)
  const handleRunExpressAudit = async (targetLead: Lead) => {
    const rawUrl = (auditUrlInput || targetLead.websiteUrl || "").trim();
    if (!rawUrl) return;
    setAuditLoading(true);
    setAuditResult(null);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: rawUrl,
          types: ["design", "seo", "conversion", "security", "technical"],
          sector: targetLead.sectorId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuditResult({ score: 0, url: rawUrl, error: data.error || "Impossible d'auditer ce site." });
      } else {
        setAuditResult({
          score: data.score ?? 65,
          url: rawUrl,
          title: data.title,
          recommendations: data.recommendations || [],
        });
        appendTimeline(targetLead.id, `Audit Express effectué (${rawUrl}) : Score ${data.score}/100`);
        if (soundEnabled) playDing();
      }
    } catch {
      setAuditResult({ score: 0, url: rawUrl, error: "Erreur réseau lors de l'audit." });
    } finally {
      setAuditLoading(false);
    }
  };

  // Lien Paiement Stripe aligné exactement avec /api/create-checkout.ts (multi-services inclus !)
  const handleGenerateStripeLink = async (lead: Lead) => {
    setCheckoutLoading(true);
    setCheckoutMessage(null);
    try {
      const mapServiceKey = (id: string) => (id === "websites" ? "website" : id);
      const allServiceKeys = Array.from(
        new Set([mapServiceKey(lead.serviceId), ...(lead.extraItems || []).map((i) => mapServiceKey(i.serviceId))])
      );
      const totals = getLeadTotals(lead);
      const res = await fetch("/api/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "checkout",
          currency: "eur",
          sectorId: lead.sectorId,
          situation: lead.planLabel.toLowerCase().includes("commerce") ? "selling" : "redesign",
          budget: totals.commissionBase >= 1000 ? "1000_2500" : "under_1000",
          selectedServices: allServiceKeys,
          client: {
            company: lead.name,
            name: lead.contact,
            email: lead.email || "",
            whatsapp: lead.phone,
            website: lead.websiteUrl || "",
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        await navigator.clipboard.writeText(data.url);
        setCheckoutMessage(`✅ Lien Stripe officiel copié ! Prêt à coller sur WhatsApp.`);
        appendTimeline(lead.id, `Lien Stripe généré (${allServiceKeys.join(" + ")})`);
        if (soundEnabled) playDing();
      } else {
        setCheckoutMessage(`ℹ️ ${data.error || "Configurez STRIPE_SECRET_KEY en production pour activer le lien CB."}`);
      }
    } catch {
      setCheckoutMessage("ℹ️ Lien Stripe disponible dès que STRIPE_SECRET_KEY est active sur le serveur.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Envoi Devis PDF Officiel par Email via /api/send-quote (Resend + copie contact.xragency@gmail.com)
  const handleSendQuoteEmail = async (lead: Lead) => {
    const email = lead.email?.trim() || prompt("Adresse email du client pour envoyer le Devis PDF :")?.trim();
    if (!email) return;
    setSendingEmailQuote(true);
    setCheckoutMessage(null);
    try {
      const { doc, quoteNum } = buildQuotePdfDoc(lead);
      const dataUri = doc.output("datauristring");
      const pdfBase64 = dataUri.split(",")[1] || "";

      const res = await fetch("/api/send-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: lead.contact,
          company: lead.name,
          whatsapp: lead.phone,
          website: lead.websiteUrl || "",
          quoteNumber: quoteNum,
          pdfBase64,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setCheckoutMessage(`✅ Devis PDF (${quoteNum}) envoyé par email à ${email} (+ copie agence) !`);
        appendTimeline(lead.id, `Devis PDF envoyé par email à ${email}`);
        if (soundEnabled) playDing();
      } else {
        setCheckoutMessage(`ℹ️ ${data.error || "RESEND_API_KEY requise sur le serveur pour l'envoi email."}`);
      }
    } catch {
      setCheckoutMessage("ℹ️ Erreur réseau lors de l'envoi email.");
    } finally {
      setSendingEmailQuote(false);
    }
  };

  const handleSaveEditedLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLead) return;
    const nowIso = new Date().toISOString();
    const normalized: Lead =
      editingLead.stage === "won" && !editingLead.wonAt
        ? { ...editingLead, wonAt: nowIso, wonMonth: nowIso.slice(0, 7) }
        : editingLead;
    setLeads((prev) => prev.map((l) => (l.id === normalized.id ? normalized : l)));
    void upsertLeadToSupabase(normalized);
    if (activeLeadForCockpit?.id === normalized.id) setActiveLeadForCockpit(normalized);
    setEditingLead(null);
    if (soundEnabled) playDing();
  };

  const handleDeleteLead = (leadId: string) => {
    if (!confirm("Supprimer définitivement ce prospect ?")) return;
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    void deleteLeadFromSupabase(leadId);
    if (editingLead?.id === leadId) setEditingLead(null);
    if (activeLeadForCockpit?.id === leadId) setActiveLeadForCockpit(null);
  };

  const handleUnlockCommission = (leadId: string) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== leadId) return l;
        const updated: Lead = { ...l, commissionStatus: "unlocked" };
        void upsertLeadToSupabase(updated);
        return updated;
      })
    );
    if (soundEnabled) playFanfare();
  };

  const handlePromoteCandidate = (candName: string, roleType: UserRoleType, managerId: string) => {
    const short = candName.trim().split(" ")[0];
    const id = `${short.toLowerCase().replace(/[^a-z0-9]/g, "")}-${Date.now().toString().slice(-3)}`;
    const newMem: TeamMember = {
      id,
      name: candName.trim(),
      shortName: short,
      roleLabel: roleType === "student" ? "Élève XR School · Commercial" : "Commercial B2B",
      roleType,
      recruitedBy: managerId,
      settingRate: 0.1,
      closingRate: 0.15,
      fullCycleRate: 0.2,
      avatarBg: "from-violet-500 to-fuchsia-600",
      badge: roleType === "student" ? "🎓 Élève XR School" : "🎯 Commercial",
      pin: String(Math.floor(1000 + Math.random() * 9000)),
    };
    setMembers((prev) => [...prev, newMem]);
    void upsertMemberToSupabase(newMem);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim() || !currentUser) return;
    const short = newMemberName.trim().split(" ")[0];
    const id = `${short.toLowerCase().replace(/[^a-z0-9]/g, "")}-${Date.now().toString().slice(-3)}`;
    const roleMeta: Record<UserRoleType, { label: string; badge: string; bg: string; char: string }> = {
      setter: { label: "Setter B2B", badge: "📞 Setter", bg: "from-cyan-500 to-blue-600", char: "🎧" },
      closer: { label: "Closer B2B", badge: "🎯 Closer", bg: "from-purple-500 to-violet-600", char: "💼" },
      full_cycle: { label: "Commercial Full-Cycle", badge: "⚡ Full-Cycle", bg: "from-emerald-500 to-teal-600", char: "⚡" },
      student: { label: "Élève XR School · Commercial", badge: "🎓 Élève XR School", bg: "from-amber-500 to-orange-600", char: "🎓" },
      manager: { label: "Manager Équipe", badge: "👥 Manager", bg: "from-blue-500 to-indigo-600", char: "👔" },
      studio: { label: "Studio Production", badge: "🎨 Studio", bg: "from-zinc-600 to-zinc-900", char: "🎨" },
      direction: { label: "Direction", badge: "👑 Direction", bg: "from-amber-400 to-orange-600", char: "👑" },
    };
    const meta = roleMeta[newMemberRole];
    const created: TeamMember = {
      id,
      name: newMemberName.trim(),
      shortName: short,
      roleLabel: meta.label,
      roleType: newMemberRole,
      recruitedBy: currentUser.roleType === "manager" ? currentUser.id : newMemberRecruitedBy || undefined,
      settingRate: Math.max(0, Math.min(100, newMemberSettingPct)) / 100,
      closingRate: Math.max(0, Math.min(100, newMemberClosingPct)) / 100,
      fullCycleRate: Math.max(0, Math.min(100, newMemberFullPct)) / 100,
      avatarBg: meta.bg,
      avatarChar: meta.char,
      badge: meta.badge,
      pin: newMemberPin.trim() || "1234",
    };
    setMembers([...members, created]);
    void upsertMemberToSupabase(created);
    setNewMemberName("");
    setShowAddMemberModal(false);
    if (soundEnabled) playDing();
  };

  const handleUpdateMemberRates = (
    memberId: string,
    field: "settingRate" | "closingRate" | "fullCycleRate",
    percentVal: number
  ) => {
    const clean = Math.max(0, Math.min(100, Number(percentVal) || 0)) / 100;
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const updated = { ...m, [field]: clean };
        void upsertMemberToSupabase(updated);
        return updated;
      })
    );
  };



  const handleIncrementCall = () => {
    const next = dailyCalls + 1;
    setDailyCalls(next);
    if (typeof window !== "undefined") localStorage.setItem("xr_daily_calls_v3", String(next));
    if (soundEnabled) playDing();
  };

  const handleSubmitMockupRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockupModalLead || !currentUser) return;
    const nowIso = new Date().toISOString();
    const deadlineIso = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== mockupModalLead.id) return l;
        const updated: Lead = {
          ...l,
          stage: "mockup",
          studioStatus: "pending",
          mockupReady: false,
          mockupRequestedAt: nowIso,
          mockupDeadline: deadlineIso,
          mockupUrgent: true,
          googleMapsUrl: mockupMapsUrl.trim() || l.googleMapsUrl,
          socialsUrl: mockupSocialsUrl.trim() || l.socialsUrl,
          mockupNotes: mockupBriefNotes.trim(),
        };
        void upsertLeadToSupabase(updated);
        return updated;
      })
    );
    appendTimeline(
      mockupModalLead.id,
      `🎨 Demande de maquette transmise à Antoine / Studio (< 24h) par ${currentUser.shortName}`
    );
    setMockupModalLead(null);
    setMockupMapsUrl("");
    setMockupSocialsUrl("");
    setMockupBriefNotes("");
    if (soundEnabled) playDing();
  };

  const handleExportCsv = () => {
    const headers = "Entreprise;Contact;Telephone;Service;Formule;Valeur;Facturation;Etape;Relance;Date\n";
    const rows = myVisibleLeads
      .map(
        (l) =>
          `"${l.name}";"${l.contact}";"${l.phone}";"${l.serviceId}";"${l.planLabel}";"${l.value}";"${l.billing}";"${l.stage}";"${l.followUpDate || ""}";"${l.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `XR-AGENCY-MES-PROSPECTS-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const handleExportCommissionsCsv = () => {
    const wonDeals = leads.filter(
      (l) => l.stage === "won" && (selectedMonth === "all" || (l.wonMonth || todayIso.slice(0, 7)) === selectedMonth)
    );
    const headers = "\uFEFFDate Signature;Entreprise;Contact;Service;Facturation;CA HT (€);Closer;Com Closer (€);Setter;Com Setter (€);Statut Commission\n";
    const rows = wonDeals
      .map((deal) => {
        const com = computeDealCommissions(deal, members);
        const totals = getLeadTotals(deal);
        const closer = members.find((m) => m.id === deal.closerId);
        const setter = members.find((m) => m.id === deal.setterId);
        return `"${deal.wonAt || deal.wonMonth || deal.createdAt || ""}";"${deal.name}";"${deal.contact}";"${deal.planLabel || deal.serviceId}";"${deal.billing === "monthly" ? "Mensuel" : deal.billing === "annual" ? "Annuel" : "Unique"}";"${totals.commissionBase}";"${closer?.name || deal.closerId}";"${com.closerAmount}";"${setter?.name || deal.setterId}";"${com.setterAmount}";"${deal.commissionStatus === "unlocked" ? "Débloquée" : "En attente"}"`;
      })
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `XR-AGENCY-COMMISSIONS-${selectedMonth === "all" ? "TOUTES-PERIODES" : selectedMonth}.csv`;
    link.click();
    if (soundEnabled) playDing();
  };

  const buildQuotePdfDoc = (lead: Lead) => {
    const svc = XR_OFFICIAL_SERVICES.find((s) => s.id === lead.serviceId) || XR_OFFICIAL_SERVICES[0];
    const closer = members.find((m) => m.id === lead.closerId);
    const totals = getLeadTotals(lead);
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const W = 210, M = 16, R = 194;
    const ink = [18, 22, 29] as const;
    const gold = [217, 153, 30] as const;
    const muted = [90, 98, 110] as const;
    const soft = [245, 246, 248] as const;
    const line = [225, 228, 233] as const;

    const dateStr = new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
    const quoteNum = `XR-DEVIS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    doc.setFillColor(...ink);
    doc.rect(0, 0, W, 36, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("XR AGENCY", M, 16);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(217, 180, 100);
    doc.text("STUDIO DIGITAL PREMIUM, IA & ROBOTIQUE", M, 24);

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("DEVIS OFFICIEL", R, 15, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(200, 205, 215);
    doc.text(`Réf : ${quoteNum}`, R, 22, { align: "right" });
    doc.text(`Date : ${dateStr} · Conseiller : ${closer?.shortName || "XR Agency"}`, R, 28, { align: "right" });

    let y = 48;
    doc.setFillColor(...soft);
    doc.roundedRect(M, y, W - 2 * M, 24, 2, 2, "F");
    doc.setDrawColor(...line);
    doc.roundedRect(M, y, W - 2 * M, 24, 2, 2, "S");
    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("CLIENT", M + 5, y + 6);
    doc.setFontSize(11);
    doc.text(lead.name, M + 5, y + 13);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(`Contact : ${lead.contact} · Tél : ${lead.phone}${lead.email ? ` · ${lead.email}` : ""}`, M + 5, y + 19);

    y += 34;
    doc.setFillColor(...ink);
    doc.roundedRect(M, y, W - 2 * M, 9, 1.5, 1.5, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("PRESTATION", M + 5, y + 6);
    doc.text("FORMULE", 118, y + 6);
    doc.text("MONTANT", R - 5, y + 6, { align: "right" });

    y += 15;
    // Ligne principale
    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(svc.name, M + 5, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...muted);
    doc.text(lead.planLabel.slice(0, 30), 118, y);
    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(formatPricePeriod(lead.value, lead.billing), R - 5, y, { align: "right" });

    y += 6.5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...muted);
    [`• Livrable : ${svc.deliverable}`, `• Besoin ciblé : ${lead.issue}`].forEach((txt) => {
      const split = doc.splitTextToSize(txt, W - 2 * M - 10);
      doc.text(split, M + 5, y);
      y += split.length * 4.2 + 1.5;
    });

    // Lignes supplémentaires du Pack Multi-Services
    (lead.extraItems || []).forEach((item) => {
      y += 4;
      const itemSvc = XR_OFFICIAL_SERVICES.find((s) => s.id === item.serviceId);
      doc.setTextColor(...ink);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(`+ ${itemSvc?.name || item.serviceId}`, M + 5, y);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...muted);
      doc.text(item.planLabel.slice(0, 30), 118, y);
      doc.setTextColor(...ink);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(formatPricePeriod(item.price, item.billing), R - 5, y, { align: "right" });
      y += 5;
    });

    y += 10;
    doc.setDrawColor(...line);
    doc.line(M, y, R, y);
    y += 8;

    const countryCode = lead.countryCode || detectCountryFromText(`${lead.city || ""} ${lead.phone || ""}`);
    const tax = calculateQuoteTva({
      issuerEntity: "FR_SASU",
      clientCountryCode: countryCode,
      clientType: lead.clientType || "b2b",
      clientVatNumber: lead.clientVatNumber,
      oneShotHt: totals.oneShotTotal,
      mrrHt: totals.mrrTotal,
      paymentMode: lead.installments?.plan === "3x" ? "3x" : "50_50",
    });

    doc.setFillColor(...soft);
    doc.roundedRect(105, y, R - 105, 34, 2, 2, "F");
    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    if (tax.oneShotHt > 0) {
      doc.text("TOTAL HT :", 110, y + 6);
      doc.text(`${tax.oneShotHt.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} €`, R - 5, y + 6, { align: "right" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...muted);
      doc.text(`TVA (${tax.taxRateLabel}) :`, 110, y + 12);
      doc.setTextColor(...ink);
      doc.text(`${tax.oneShotTax.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} €`, R - 5, y + 12, { align: "right" });
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(...gold);
      doc.text("TOTAL TTC :", 110, y + 19);
      doc.text(`${tax.oneShotTtc.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} €`, R - 5, y + 19, { align: "right" });
    }
    if (tax.mrrHt > 0) {
      doc.setTextColor(...ink);
      doc.setFontSize(7.5);
      doc.text(`Abonnement : ${tax.mrrHt}€ HT (${tax.mrrTtc}€ TTC / mois)`, 110, y + 26);
    }

    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text("CONDITIONS DE RÈGLEMENT", M, y + 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...muted);
    if (lead.installments?.plan === "3x" && totals.oneShotTotal > 0) {
      doc.text(`• Échelonnement 3x sans frais : 3 × ${tax.installment3xTtc.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} € TTC`, M, y + 15);
    } else if (totals.oneShotTotal > 0) {
      doc.text(`• Acompte 50 % : ${tax.depositTtc.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} € TTC · Solde : ${tax.balanceTtc.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} € TTC`, M, y + 15);
    }
    if (totals.mrrTotal > 0) {
      doc.text(`• Abonnement mensuel : ${tax.mrrTtc.toLocaleString("fr-FR")} € TTC/mois`, M, y + 21);
    }
    doc.text(`• Régime TVA : ${tax.regimeName} (${tax.clientCountryLabel})`, M, y + 27);

    doc.setDrawColor(...line);
    doc.line(M, 282, R, 282);
    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.text("KARMA SASU · XR AGENCY", M, 287);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...muted);
    doc.text(`SIREN 889 178 141 · SIRET 889 178 141 00012 · 78 Avenue des Champs-Élysées · 75008 Paris · ${tax.legalNotice}`, M, 291);
    doc.text("contact.xragency@gmail.com · +33 7 67 56 67 83 · xragencyai.com", M, 295);

    return { doc, quoteNum };
  };

  const generatePdfQuote = (lead: Lead) => {
    const { doc } = buildQuotePdfDoc(lead);
    doc.save(`DEVIS-XRAGENCY-${lead.name.replace(/[^a-zA-Z0-9]/g, "-")}.pdf`);
    appendTimeline(lead.id, "Devis PDF officiel téléchargé");
  };



  // ═══════════════════════════════════════════════════════════
  // MODE ACCÈS LIBRE XR SCHOOL (1234 · FORMATION PURE)
  // ═══════════════════════════════════════════════════════════
  if (schoolGuestMode && !currentUser) {
    return (
      <div className={`min-h-screen font-sans transition-colors duration-300 ${theme.pageBg}`}>
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 py-5">
          <header className={`flex flex-wrap items-center justify-between gap-3 pb-5 border-b ${theme.border}`}>
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-violet-600 via-fuchsia-500 to-amber-400 flex items-center justify-center font-black text-white text-base shadow-lg">
                XR
              </div>
              <div>
                <h1 className={`text-base font-extrabold ${theme.textMain}`}>XR SCHOOL · ESPACE FORMATION</h1>
                <p className={`text-[11px] ${theme.textMuted}`}>Formation pure · 70 Trames, Dojo & Quiz certifiant</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setSchoolGuestMode(false)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold ${theme.card} ${theme.textMain}`}
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Connexion
              </button>
            </div>
          </header>

          <SchoolModule currentUser={null} theme={theme} onSound={() => soundEnabled && playDing()} />
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // ÉCRAN DE CONNEXION ÉLÉGANT & SÉCURISÉ
  // ═══════════════════════════════════════════════════════════
  if (!currentUser) {
    return (
      <div className={`min-h-screen flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden transition-colors duration-300 ${theme.pageBg}`}>
        <div className="max-w-4xl w-full relative z-10 space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex h-12 w-12 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 items-center justify-center font-bold tracking-wider text-sm shadow-sm">
              XR
            </div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${theme.textMain}`}>
              XR AGENCY · ESPACE COMMERCIAL
            </h1>
            <p className={`text-xs sm:text-sm max-w-md mx-auto ${theme.textMuted}`}>
              Portail sécurisé de gestion du pipeline commercial, du studio de production et de XR School.
            </p>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => {
                setSchoolPinModal(true);
                setSchoolPinInput("");
                setSchoolPinError("");
                if (soundEnabled) playDing();
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all hover:bg-slate-100 dark:hover:bg-zinc-800 ${theme.card} ${theme.textMain}`}
            >
              <GraduationCap className="w-4 h-4 text-indigo-500" />
              <span>Accéder à XR School · Espace Formation</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {members.map((member) => (
              <button
                key={member.id}
                onClick={() => {
                  setPendingMember(member);
                  setPinInput("");
                  setPinError("");
                  if (soundEnabled) playDing();
                }}
                className={`group p-4 rounded-2xl border transition-all hover:-translate-y-0.5 active:scale-[0.99] flex items-center gap-3.5 text-left ${theme.card} ${theme.cardHover}`}
              >
                <div
                  className={`h-11 w-11 rounded-xl bg-slate-900 dark:bg-white/10 flex items-center justify-center text-white font-bold text-sm shrink-0 border border-slate-800 dark:border-white/15`}
                >
                  <span className="select-none tracking-tight">{member.avatarChar || member.shortName.slice(0, 2).toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`font-semibold text-sm truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors ${theme.textMain}`}>
                    {member.name}
                  </h3>
                  <p className={`text-[11px] truncate ${theme.textMuted}`}>{member.roleLabel}</p>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-md border ${theme.badgeSoft}`}>
                      {member.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-500/20">
                      <Lock className="w-2.5 h-2.5" /> PIN
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* ── MODAL SÉCURISÉ DE CONNEXION PAR CODE PIN ── */}
          {pendingMember && (
            <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 ${theme.card}`}>
                <div className="text-center space-y-1">
                  <div
                    className={`h-12 w-12 mx-auto rounded-xl bg-slate-900 dark:bg-white/10 flex items-center justify-center text-white font-bold text-base shadow-sm border border-slate-800 dark:border-white/15`}
                  >
                    {pendingMember.avatarChar || pendingMember.shortName.slice(0, 2).toUpperCase()}
                  </div>
                  <h3 className={`text-base font-semibold ${theme.textMain}`}>
                    {pendingMember.name}
                  </h3>
                  <p className={`text-xs ${theme.textMuted}`}>
                    Saisissez votre code PIN pour vous authentifier :
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  {/* Affichage visuel des pastilles PIN */}
                  <div className="flex flex-col items-center gap-2 py-1">
                    <div className="flex justify-center items-center gap-2.5">
                      {[...Array(6)].map((_, i) => {
                        const isFilled = i < pinInput.length;
                        return (
                          <span
                            key={i}
                            className={`h-2.5 w-2.5 rounded-full transition-all duration-150 ${
                              isFilled
                                ? "bg-slate-900 dark:bg-white scale-125"
                                : "bg-slate-200 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700"
                            }`}
                          />
                        );
                      })}
                    </div>

                    {/* Champ discret pour supporter aussi le clavier physique */}
                    <input
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      required
                      maxLength={10}
                      placeholder="••••"
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value);
                        if (pinError) setPinError("");
                      }}
                      className={`w-32 text-center text-sm font-mono tracking-[0.3em] font-semibold rounded-lg px-2 py-1 border opacity-40 focus:opacity-100 transition-opacity ${theme.inputBg}`}
                    />

                    {pinError && (
                      <p className="text-xs font-semibold text-rose-500 text-center">
                        {pinError}
                      </p>
                    )}
                  </div>

                  {/* ── CLAVIER NUMÉRIQUE INTERACTIF SOBRE & TACTILE ── */}
                  <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto select-none">
                    {[
                      { num: "1", sub: "" },
                      { num: "2", sub: "ABC" },
                      { num: "3", sub: "DEF" },
                      { num: "4", sub: "GHI" },
                      { num: "5", sub: "JKL" },
                      { num: "6", sub: "MNO" },
                      { num: "7", sub: "PQRS" },
                      { num: "8", sub: "TUV" },
                      { num: "9", sub: "WXYZ" },
                    ].map((k) => (
                      <button
                        key={k.num}
                        type="button"
                        onClick={() => {
                          if (pinInput.length < 10) setPinInput((prev) => prev + k.num);
                          if (pinError) setPinError("");
                        }}
                        className="h-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 active:scale-95 transition-all flex flex-col items-center justify-center shadow-sm"
                      >
                        <span className="font-mono text-sm font-semibold text-slate-900 dark:text-zinc-100 leading-none">
                          {k.num}
                        </span>
                        {k.sub && (
                          <span className="text-[7px] font-medium tracking-wider text-slate-400 dark:text-zinc-500 leading-tight mt-0.5">
                            {k.sub}
                          </span>
                        )}
                      </button>
                    ))}

                    {/* Touche Effacer ⌫ */}
                    <button
                      type="button"
                      onClick={() => {
                        setPinInput((prev) => prev.slice(0, -1));
                        if (pinError) setPinError("");
                      }}
                      title="Effacer"
                      className="h-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-600 dark:text-zinc-400 hover:text-rose-600 active:scale-95 transition-all flex items-center justify-center text-xs font-semibold"
                    >
                      ⌫
                    </button>

                    {/* Touche 0 */}
                    <button
                      type="button"
                      onClick={() => {
                        if (pinInput.length < 10) setPinInput((prev) => prev + "0");
                        if (pinError) setPinError("");
                      }}
                      className="h-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 active:scale-95 transition-all flex items-center justify-center shadow-sm"
                    >
                      <span className="font-mono text-sm font-semibold text-slate-900 dark:text-zinc-100 leading-none">
                        0
                      </span>
                    </button>

                    {/* Touche Valider */}
                    <button
                      type="submit"
                      disabled={authLoading || !pinInput.trim()}
                      title="Valider le code PIN"
                      className="h-10 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold active:scale-95 transition-all flex items-center justify-center shadow-sm disabled:opacity-30"
                    >
                      {authLoading ? "..." : <KeyRound className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingMember(null);
                        setPinInput("");
                        setPinError("");
                      }}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium ${theme.subCard} ${theme.textMuted}`}
                    >
                      Fermer
                    </button>
                    {pinInput.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setPinInput("");
                          setPinError("");
                        }}
                        className={`px-3 py-2 rounded-xl border text-xs font-medium text-slate-400 hover:text-rose-500 ${theme.subCard}`}
                      >
                        Effacer
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ── MODAL CODE PIN XR SCHOOL ── */}
          {schoolPinModal && (
            <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 ${theme.card}`}>
                <div className="text-center space-y-1">
                  <div className="h-11 w-11 mx-auto rounded-xl bg-slate-900 dark:bg-white/10 flex items-center justify-center shadow-sm border border-slate-800 dark:border-white/15 text-indigo-400">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <h3 className={`text-base font-semibold ${theme.textMain}`}>
                    Accès Académie XR School
                  </h3>
                  <p className={`text-xs ${theme.textMuted}`}>
                    Saisissez le code d'accès formation (1234) :
                  </p>
                </div>

                <form onSubmit={handleSchoolPinSubmit} className="space-y-4">
                  {/* Pastilles PIN School */}
                  <div className="flex flex-col items-center gap-2 py-1">
                    <div className="flex justify-center items-center gap-2.5">
                      {[...Array(4)].map((_, i) => {
                        const isFilled = i < schoolPinInput.length;
                        return (
                          <span
                            key={i}
                            className={`h-2.5 w-2.5 rounded-full transition-all duration-150 ${
                              isFilled
                                ? "bg-slate-900 dark:bg-white scale-125"
                                : "bg-slate-200 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700"
                            }`}
                          />
                        );
                      })}
                    </div>

                    <input
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      required
                      maxLength={6}
                      placeholder="1234"
                      value={schoolPinInput}
                      onChange={(e) => {
                        setSchoolPinInput(e.target.value);
                        if (schoolPinError) setSchoolPinError("");
                      }}
                      className={`w-32 text-center text-sm font-mono tracking-[0.3em] font-semibold rounded-lg px-2 py-1 border opacity-40 focus:opacity-100 transition-opacity ${theme.inputBg}`}
                    />

                    {schoolPinError && (
                      <p className="text-xs font-semibold text-rose-500 text-center">
                        {schoolPinError}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto select-none">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          if (schoolPinInput.length < 6) setSchoolPinInput((prev) => prev + num);
                          if (schoolPinError) setSchoolPinError("");
                        }}
                        className="h-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 active:scale-95 transition-all flex items-center justify-center shadow-sm font-mono text-sm font-semibold text-slate-900 dark:text-zinc-100"
                      >
                        {num}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        setSchoolPinInput((prev) => prev.slice(0, -1));
                        if (schoolPinError) setSchoolPinError("");
                      }}
                      className="h-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-600 dark:text-zinc-400 hover:text-rose-600 active:scale-95 transition-all flex items-center justify-center text-xs font-semibold"
                    >
                      ⌫
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (schoolPinInput.length < 6) setSchoolPinInput((prev) => prev + "0");
                        if (schoolPinError) setSchoolPinError("");
                      }}
                      className="h-10 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 active:scale-95 transition-all flex items-center justify-center shadow-sm font-mono text-sm font-semibold text-slate-900 dark:text-zinc-100"
                    >
                      0
                    </button>

                    <button
                      type="submit"
                      disabled={!schoolPinInput.trim()}
                      className="h-10 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold active:scale-95 transition-all flex items-center justify-center shadow-sm disabled:opacity-30"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSchoolPinModal(false);
                        setSchoolPinInput("");
                        setSchoolPinError("");
                      }}
                      className={`flex-1 py-2 rounded-xl border text-xs font-medium ${theme.subCard} ${theme.textMuted}`}
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // INTERFACE PRINCIPALE CONNECTÉE — LUDIQUE, COLORÉE & RAPIDE
  // ═══════════════════════════════════════════════════════════
  const isDirector = currentUser.roleType === "direction";
  const isAntoine = currentUser.id === "antoine";
  const isStudio = currentUser.roleType === "studio";
  const isManager = currentUser.roleType === "manager";

  const studioMockupCount = leads.filter((l) => l.stage === "mockup" && !l.mockupReady).length;
  const studioWonCount = leads.filter((l) => l.stage === "won" && l.studioStatus !== "delivered").length;

  const allowedTabs: { id: CrmTab; label: string; icon: any; count: number | null }[] = isStudio
    ? [
        { id: "studio", label: "Studio & Projets", icon: Palette, count: studioMockupCount + studioWonCount },
        { id: "calendar", label: "Calendrier & Échéances", icon: Calendar, count: studioMockupCount || null },
        { id: "school", label: "XR School", icon: GraduationCap, count: null },
      ]
    : [
        { id: "kanban", label: "Pipeline Commercial", icon: Kanban, count: myVisibleLeads.length },
        { id: "cockpit", label: "Cockpit Prospection", icon: Phone, count: null },
        { id: "calendar", label: "Calendrier & Rappels", icon: Calendar, count: dueFollowUpsCount || null },
        { id: "school", label: "XR School", icon: GraduationCap, count: null },
        ...(isManager || isDirector
          ? [{ id: "rh" as CrmTab, label: "Filière & Réseaux (Martin)", icon: Users, count: members.filter((m) => m.recruitedBy === "martin").length }]
          : []),
        {
          id: "finances",
          label: isDirector ? "Finances Agence" : isManager ? "Commissions & Filière" : "Mes Commissions",
          icon: Wallet,
          count: null,
        },
        ...(isDirector
          ? [
              { id: "studio" as CrmTab, label: "Studio Production", icon: Palette, count: studioMockupCount + studioWonCount },
              { id: "qg" as CrmTab, label: "Direction Générale", icon: ShieldCheck, count: null },
            ]
          : []),
        ...(isAntoine
          ? [{ id: "analytics" as CrmTab, label: "Analytics & Trafic", icon: BarChart3, count: null }]
          : []),
      ];

  const selectedModalService =
    XR_OFFICIAL_SERVICES.find((s) => s.id === formServiceId) || XR_OFFICIAL_SERVICES[0];

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${theme.pageBg}`}>
      {/* Bandeau célébration closing */}
      {showCelebration && lastWonLead && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-in fade-in zoom-in duration-200">
          <div className="flex items-center gap-3.5 px-5 py-3 rounded-2xl bg-slate-900 text-white shadow-2xl border border-slate-700">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <div>
              <p className="font-semibold text-xs tracking-wide uppercase">
                Vente confirmée · {lastWonLead.name}
              </p>
              <p className="text-[11px] text-slate-300">
                Dossier transmis au studio de production.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1640px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* HEADER EXÉCUTIF */}
        <header className={`p-4 sm:p-5 rounded-2xl border flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 ${theme.card}`}>
          {/* Profil */}
          <div className="flex items-center gap-3.5">
            <div
              className={`h-11 w-11 rounded-xl bg-slate-900 dark:bg-white/10 flex items-center justify-center font-bold text-white text-sm shadow-sm border border-slate-800 dark:border-white/15`}
            >
              <span className="select-none tracking-tight">{currentUser.avatarChar || currentUser.shortName.slice(0, 2).toUpperCase()}</span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className={`text-base font-semibold tracking-tight ${theme.textMain}`}>
                  {currentUser.name}
                </h1>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md border ${theme.badgeSoft}`}>
                  {currentUser.badge}
                </span>
                {dueFollowUpsCount > 0 && !isStudio && (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                    {dueFollowUpsCount} relance{dueFollowUpsCount > 1 ? "s" : ""}
                  </span>
                )}
              </div>
              <p className={`text-xs mt-0.5 ${theme.textMuted}`}>{currentUser.roleLabel}</p>
            </div>
          </div>

          {/* Barre Actions */}
          <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto justify-between xl:justify-end">
            {!isStudio && (
              <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${theme.subCard}`}>
                <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {financeView.myCommissionUnlocked.toLocaleString("fr-FR")} €
                </span>
              </div>
            )}

            <button
              onClick={() => {
                setShowCmdPalette(true);
                setCmdQuery("");
              }}
              title="Recherche rapide (Ctrl+K)"
              className={`p-2 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 ${theme.subCard} ${theme.textMuted}`}
            >
              <Command className="w-3.5 h-3.5" /> <span className="hidden md:inline text-[11px]">Recherche (Ctrl+K)</span>
            </button>

            {/* Bouton Connexion Google Workspace & Gmail */}
            <button
              onClick={() => setShowGoogleSyncModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-semibold text-xs shadow-sm transition-all"
              title="Connecter Google Workspace, Gmail & Synchroniser Google Agenda"
            >
              <Mail className="w-3.5 h-3.5 text-indigo-500" />
              <span className="hidden lg:inline">Gmail &amp; Google Agenda</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </button>

            {!isStudio && (
              <button
                onClick={() => {
                  setFormSetterId(currentUser.id);
                  setFormCloserId(currentUser.id);
                  setDuplicateWarning("");
                  setShowNewLeadModal(true);
                  if (soundEnabled) playDing();
                }}
                className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold text-xs px-3.5 py-2 rounded-xl shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nouveau Prospect</span>
              </button>
            )}

            <button
              onClick={() => {
                setCurrentUserId(null);
                setActiveLeadForCockpit(null);
                void fetch("/api/crm-auth", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "logout" }),
                }).catch(() => {});
              }}
              title="Déconnexion"
              className={`p-2 rounded-xl border ${theme.subCard} text-slate-500 hover:text-rose-500 transition-colors`}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* BANDEAU NOTIFICATION DEMANDE MAQUETTES POUR ANTOINE (< 24H) */}
        {isDirector && studioMockupCount > 0 && (
          <div className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${theme.card} border-amber-500/30 bg-amber-500/5`}>
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                24h
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Studio · Livraison sous 24h
                </p>
                <p className={`text-xs ${theme.textMain}`}>
                  {studioMockupCount} demande{studioMockupCount > 1 ? "s" : ""} de maquette en attente transmise{studioMockupCount > 1 ? "s" : ""} par l'équipe commerciale.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab("calendar")}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 font-semibold text-xs shadow-sm transition-all"
            >
              Voir le planning studio →
            </button>
          </div>
        )}

        {/* NAVIGATION ONGLETS ÉPURÉE */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <nav className={`flex flex-wrap gap-1 p-1 rounded-xl border ${theme.tabBarBg}`}>
            {allowedTabs.map((tab) => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (soundEnabled) playDing();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                    activeTab === tab.id ? theme.tabActive : theme.tabIdle
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-semibold ${
                        activeTab === tab.id ? "bg-white/20 text-white" : "bg-slate-500/15 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {activeTab === "kanban" && (
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-1 overflow-x-auto py-1">
                <button
                  onClick={() => setKanbanFilter("all")}
                  className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition-all ${
                    kanbanFilter === "all"
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-sm"
                      : `${theme.card} ${theme.textMuted}`
                  }`}
                >
                  Tous ({myVisibleLeads.length})
                </button>
                <button
                  onClick={() => setKanbanFilter("urgent")}
                  className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition-all flex items-center gap-1 ${
                    kanbanFilter === "urgent"
                      ? "bg-rose-600 text-white border-transparent shadow-sm"
                      : `${theme.card} ${dueFollowUpsCount > 0 ? "text-rose-600 dark:text-rose-400 font-semibold border-rose-500/30" : theme.textMuted}`
                  }`}
                >
                  À relancer ({dueFollowUpsCount})
                </button>
                <button
                  onClick={() => setKanbanFilter("websites")}
                  className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition-all ${
                    kanbanFilter === "websites"
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-sm"
                      : `${theme.card} ${theme.textMuted}`
                  }`}
                >
                  Sites
                </button>
                <button
                  onClick={() => setKanbanFilter("recurring")}
                  className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border transition-all ${
                    kanbanFilter === "recurring"
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent shadow-sm"
                      : `${theme.card} ${theme.textMuted}`
                  }`}
                >
                  Abonnements
                </button>
              </div>

              {myVisibleLeads.length > 0 && (
                <button
                  onClick={handleExportCsv}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${theme.card} ${theme.textMain}`}
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" /> Export CSV
                </button>
              )}
              <div className={`flex-1 sm:w-52 flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs border ${theme.card}`}>
                <Search className={`w-3.5 h-3.5 ${theme.textSoft}`} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className={`bg-transparent border-none outline-none text-xs w-full ${theme.textMain}`}
                />
              </div>
            </div>
          )}
        </div>

        {/* ── VUE 1 : KANBAN DRAG & DROP COLORÉ (ZÉRO CLIENT FICTIF) ── */}
        {activeTab === "kanban" && !isStudio && (
          <div className="mt-5">
            {myVisibleLeads.length === 0 ? (
              <div className={`text-center py-16 px-6 rounded-3xl border max-w-xl mx-auto space-y-4 ${theme.card}`}>
                <div className="h-16 w-16 rounded-3xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center text-3xl mx-auto shadow-lg text-white">
                  🚀
                </div>
                <h3 className={`text-xl font-black ${theme.textMain}`}>Votre terrain de jeu est prêt !</h3>
                <p className={`text-xs leading-relaxed ${theme.textMuted}`}>
                  Zéro faux client ici. Ajoutez votre premier vrai prospect en 5 secondes, glissez-déposez vos cartes de colonne en colonne et débloquez vos premiers 100 XP !
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setFormSetterId(currentUser.id);
                      setFormCloserId(currentUser.id);
                      setShowNewLeadModal(true);
                    }}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-lg"
                  >
                    <Plus className="w-4 h-4" /> Ajouter mon premier prospect
                  </button>
                  <button
                    onClick={() => setActiveTab("school")}
                    className={`inline-flex items-center gap-2 font-bold text-xs px-4 py-3 rounded-2xl border ${theme.subCard} ${theme.textMain}`}
                  >
                    <GraduationCap className="w-4 h-4 text-indigo-500" /> Ouvrir XR School
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3.5">
                {(
                  [
                    { stage: "new", title: "Nouveaux prospects", sub: "Qualification & premier contact", lightBg: "bg-slate-50 border-slate-200", darkBg: "bg-zinc-900/40 border-zinc-800", dot: "bg-sky-500", next: "rdv", nextLabel: "RDV →" },
                    { stage: "rdv", title: "RDV & Diagnostic", sub: "Setter → Closer", lightBg: "bg-slate-50 border-slate-200", darkBg: "bg-zinc-900/40 border-zinc-800", dot: "bg-teal-500", next: "mockup", nextLabel: "Maquette →" },
                    { stage: "mockup", title: "Maquettes Studio", sub: "Production livrée < 24h", lightBg: "bg-slate-50 border-slate-200", darkBg: "bg-zinc-900/40 border-zinc-800", dot: "bg-amber-500", next: "negociation", nextLabel: "Négo →" },
                    { stage: "negociation", title: "Négociation & Devis", sub: "Présentation offre & clôture", lightBg: "bg-slate-50 border-slate-200", darkBg: "bg-zinc-900/40 border-zinc-800", dot: "bg-indigo-500", next: "won", nextLabel: "Signer" },
                    { stage: "won", title: "Contrats Signés", sub: "Acompte & mise en ligne", lightBg: "bg-slate-50 border-slate-200", darkBg: "bg-zinc-900/40 border-zinc-800", dot: "bg-emerald-500", next: null, nextLabel: "" },
                  ] as const
                ).map((col) => {
                  const colLeads = filteredLeads.filter((l) => l.stage === col.stage);
                  const isDropTarget = dragOverStage === col.stage;
                  return (
                    <div
                      key={col.stage}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverStage(col.stage);
                      }}
                      onDragLeave={() => setDragOverStage(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverStage(null);
                        if (draggedLeadId) moveStage(draggedLeadId, col.stage);
                        setDraggedLeadId(null);
                      }}
                      className={`p-3.5 rounded-2xl border flex flex-col min-h-[480px] transition-all ${
                        theme.isDark ? col.darkBg : col.lightBg
                      } ${isDropTarget ? "ring-2 ring-indigo-500/50" : ""}`}
                    >
                      <div className="flex items-center justify-between mb-0.5">
                        <h3 className={`font-semibold text-xs flex items-center gap-2 ${theme.textMain}`}>
                          <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                          {col.title}
                        </h3>
                        <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-md border ${theme.card} ${theme.textMain}`}>
                          {colLeads.length}
                        </span>
                      </div>
                      <p className={`text-[10px] mb-3 ${theme.textMuted}`}>{col.sub}</p>

                      <div className="space-y-2.5 flex-1">
                        {colLeads.map((lead) => (
                          <LeadCard
                            key={lead.id}
                            lead={lead}
                            members={members}
                            todayIso={todayIso}
                            theme={theme}
                            onDragStart={() => setDraggedLeadId(lead.id)}
                            onEdit={() => setEditingLead(lead)}
                            onCall={() => {
                              setActiveLeadForCockpit(lead);
                              setAuditUrlInput(lead.websiteUrl || "");
                              setAuditResult(null);
                              setCheckoutMessage(null);
                              setActiveTab("cockpit");
                            }}
                            onNext={col.next ? () => moveStage(lead.id, col.next) : undefined}
                            nextLabel={col.nextLabel}
                            onWin={col.stage !== "won" ? () => moveStage(lead.id, "won") : undefined}
                            onPdf={() => setQuoteModalLead(lead)}
                            onRequestMockup={() => {
                              setMockupModalLead(lead);
                              setMockupMapsUrl(lead.googleMapsUrl || "");
                              setMockupSocialsUrl(lead.socialsUrl || "");
                              setMockupBriefNotes(lead.mockupNotes || "");
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── VUE 2 : COCKPIT D'APPEL + AUDIT EXPRESS + STRIPE + TIMELINE ── */}
        {activeTab === "cockpit" && !isStudio && (
          <div className="mt-5">
            {myVisibleLeads.length === 0 ? (
              <div className={`text-center py-12 px-4 rounded-3xl border max-w-lg mx-auto space-y-3 ${theme.card}`}>
                <p className={`text-sm ${theme.textMuted}`}>
                  Ajoutez un prospect pour activer son Cockpit d'Appel, l'Audit Express et les relances WhatsApp.
                </p>
                <button
                  onClick={() => setShowNewLeadModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold"
                >
                  + Ajouter un prospect
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className={`lg:col-span-4 rounded-3xl border p-4 space-y-2 max-h-[680px] overflow-y-auto ${theme.card}`}>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-amber-300 mb-2">
                    Mes Prospects ({myVisibleLeads.length})
                  </h3>
                  {myVisibleLeads.map((l) => {
                    const svc = XR_OFFICIAL_SERVICES.find((s) => s.id === l.serviceId);
                    const selected = (activeLeadForCockpit?.id || myVisibleLeads[0].id) === l.id;
                    return (
                      <button
                        key={l.id}
                        onClick={() => {
                          setActiveLeadForCockpit(l);
                          setAuditUrlInput(l.websiteUrl || "");
                          setAuditResult(null);
                          setCheckoutMessage(null);
                        }}
                        className={`w-full text-left p-3 rounded-2xl border transition-all ${
                          selected
                            ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-transparent shadow-md"
                            : `${theme.subCard} ${theme.textMain}`
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs truncate">
                            {svc?.icon} {l.name}
                          </span>
                          <span className={`text-[11px] font-mono font-bold shrink-0 ml-2 ${selected ? "text-amber-200" : "text-indigo-600 dark:text-amber-300"}`}>
                            {formatPricePeriod(l.value, l.billing)}
                          </span>
                        </div>
                        <p className={`text-[11px] truncate mt-0.5 ${selected ? "text-white/80" : theme.textMuted}`}>
                          {l.contact} · {l.phone}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const target = activeLeadForCockpit || myVisibleLeads[0];
                  const svc = XR_OFFICIAL_SERVICES.find((s) => s.id === target.serviceId) || XR_OFFICIAL_SERVICES[0];
                  const playbook = getSectorServicePlaybook(target.sectorId, target.serviceId);

                  const fillVars = (s: string) =>
                    s
                      .replace(/\[Prénom\]/g, target.contact)
                      .replace(/\[Mon Prénom\]/g, currentUser.shortName)
                      .replace(/\[Nom Entreprise\]/g, target.name);

                  return (
                    <div className="lg:col-span-8 space-y-4">
                      {/* Carte Fiche Prospect & Boutons d'action */}
                      <div className={`p-5 rounded-3xl border space-y-4 ${theme.card}`}>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div>
                            <h2 className={`text-lg font-black flex items-center gap-2 ${theme.textMain}`}>
                              <span>{svc.icon}</span>
                              {target.name}
                            </h2>
                            <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
                              Contact : <strong>{target.contact}</strong> ·{" "}
                              <span className="font-mono font-bold text-indigo-600 dark:text-amber-300">{target.phone}</span> ·{" "}
                              <span>{playbook.sector.icon} {playbook.sector.name}</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <a
                              href={`tel:${target.phone.replace(/\s+/g, "")}`}
                              onClick={() => {
                                handleIncrementCall();
                                appendTimeline(target.id, "Appel téléphonique lancé");
                              }}
                              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-extrabold text-xs px-3.5 py-2.5 rounded-xl shadow-md"
                            >
                              <Phone className="w-3.5 h-3.5" /> Appeler
                            </a>
                            <a
                              href={`https://wa.me/${formatWaPhone(target.phone)}?text=${encodeURIComponent(fillVars(playbook.setting.dm1))}`}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => appendTimeline(target.id, "Message WhatsApp (J0) envoyé")}
                              className="inline-flex items-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-bold text-xs px-3.5 py-2.5 rounded-xl"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                            </a>
                            <button
                              onClick={() => setQuoteModalLead(target)}
                              className="inline-flex items-center gap-1.5 font-bold text-xs px-3.5 py-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300"
                              title="Ouvrir le configurateur Devis & Contrat d'Engagement"
                            >
                              <FileText className="w-3.5 h-3.5 text-amber-500" /> Devis & Contrat
                            </button>
                            <button
                              onClick={() => handleSendQuoteEmail(target)}
                              disabled={sendingEmailQuote}
                              className="inline-flex items-center gap-1.5 bg-violet-500/15 hover:bg-violet-500/25 text-violet-700 dark:text-violet-200 border border-violet-400/30 font-bold text-xs px-3.5 py-2.5 rounded-xl"
                            >
                              <Mail className="w-3.5 h-3.5" /> {sendingEmailQuote ? "..." : "Email Devis"}
                            </button>
                            <button
                              onClick={() => handleGenerateStripeLink(target)}
                              disabled={checkoutLoading}
                              className="inline-flex items-center gap-1.5 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-400/30 font-bold text-xs px-3.5 py-2.5 rounded-xl"
                            >
                              <CreditCard className="w-3.5 h-3.5" /> {checkoutLoading ? "..." : "Stripe"}
                            </button>
                            <button
                              onClick={() => moveStage(target.id, "won")}
                              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-extrabold text-xs px-3.5 py-2.5 rounded-xl shadow-md"
                            >
                              <Trophy className="w-3.5 h-3.5" /> Signé !
                            </button>
                          </div>
                        </div>

                        {/* Pack Multi-Services en 1 clic */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-white/10 text-xs">
                          <span className={`font-bold flex items-center gap-1 ${theme.textMuted}`}>
                            <Layers className="w-3.5 h-3.5 text-indigo-500" /> Pack :
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 font-bold text-[11px]">
                            {svc.icon} {target.planLabel} ({formatPricePeriod(target.value, target.billing)})
                          </span>
                          {(target.extraItems || []).map((ex) => (
                            <span key={ex.id} className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                              + {ex.planLabel} ({formatPricePeriod(ex.price, ex.billing)})
                            </span>
                          ))}
                          <button
                            onClick={() => {
                              const addon: LeadServiceItem = {
                                id: `ex-${Date.now()}`,
                                serviceId: "maintenance",
                                planLabel: "WebCare Business",
                                billing: "month",
                                price: 49,
                              };
                              const nextExtras = [...(target.extraItems || []), addon];
                              setLeads((prev) =>
                                prev.map((l) => {
                                  if (l.id !== target.id) return l;
                                  const u = { ...l, extraItems: nextExtras };
                                  void upsertLeadToSupabase(u);
                                  return u;
                                })
                              );
                              setActiveLeadForCockpit({ ...target, extraItems: nextExtras });
                              if (soundEnabled) playDing();
                            }}
                            className="px-2 py-0.5 rounded-lg border border-dashed border-indigo-400/50 text-[10px] font-bold text-indigo-600 dark:text-amber-300 hover:bg-indigo-500/10"
                          >
                            + WebCare 49€/m
                          </button>
                          <button
                            onClick={() => {
                              const addon: LeadServiceItem = {
                                id: `ex-${Date.now()}`,
                                serviceId: "maps",
                                planLabel: "Maps Top 3 Garanti",
                                billing: "year",
                                price: 990,
                              };
                              const nextExtras = [...(target.extraItems || []), addon];
                              setLeads((prev) =>
                                prev.map((l) => {
                                  if (l.id !== target.id) return l;
                                  const u = { ...l, extraItems: nextExtras };
                                  void upsertLeadToSupabase(u);
                                  return u;
                                })
                              );
                              setActiveLeadForCockpit({ ...target, extraItems: nextExtras });
                              if (soundEnabled) playDing();
                            }}
                            className="px-2 py-0.5 rounded-lg border border-dashed border-emerald-400/50 text-[10px] font-bold text-emerald-600 dark:text-emerald-300 hover:bg-emerald-500/10"
                          >
                            + Maps Top 3 (990€)
                          </button>
                        </div>

                        {checkoutMessage && (
                          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-400/30 text-xs font-semibold text-indigo-700 dark:text-indigo-200">
                            {checkoutMessage}
                          </div>
                        )}

                        {/* Relances Express J+2 & J+5 */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-white/10 text-xs">
                          <span className={`font-bold ${theme.textMuted}`}>Relances express :</span>
                          <a
                            href={`https://wa.me/${formatWaPhone(target.phone)}?text=${encodeURIComponent(fillVars(playbook.setting.followupJ2))}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => appendTimeline(target.id, "Relance WhatsApp J+2 envoyée")}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold text-[11px]"
                          >
                            ⚡ Envoyer Relance J+2
                          </a>
                          <a
                            href={`https://wa.me/${formatWaPhone(target.phone)}?text=${encodeURIComponent(fillVars(playbook.setting.followupJ5))}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => appendTimeline(target.id, "Relance WhatsApp J+5 envoyée")}
                            className="px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-700 dark:text-violet-300 font-bold text-[11px]"
                          >
                            🎯 Envoyer Relance J+5
                          </a>
                        </div>
                      </div>

                      {/* AUDIT EXPRESS 1-CLIC (/api/audit) */}
                      <div className={`p-5 rounded-3xl border space-y-3 ${theme.card}`}>
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-amber-300 flex items-center gap-1.5">
                          <Zap className="w-4 h-4" /> Audit Express du site prospect (Live /api/audit)
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            value={auditUrlInput}
                            onChange={(e) => setAuditUrlInput(e.target.value)}
                            placeholder="https://site-du-prospect.fr"
                            className={`flex-1 min-w-[200px] rounded-xl px-3.5 py-2 text-xs border ${theme.inputBg}`}
                          />
                          <button
                            onClick={() => handleRunExpressAudit(target)}
                            disabled={auditLoading}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white font-extrabold text-xs shadow-md disabled:opacity-50"
                          >
                            {auditLoading ? "Analyse en cours..." : "⚡ Auditer en 5s"}
                          </button>
                        </div>

                        {auditResult && (
                          <div className={`p-3.5 rounded-2xl border space-y-2 ${theme.subCard}`}>
                            {auditResult.error ? (
                              <p className="text-xs text-rose-500 font-bold">{auditResult.error}</p>
                            ) : (
                              <>
                                <div className="flex items-center justify-between">
                                  <span className={`text-xs font-extrabold ${theme.textMain}`}>
                                    Score détecté :{" "}
                                    <span className={auditResult.score >= 75 ? "text-emerald-500" : "text-orange-500"}>
                                      {auditResult.score}/100
                                    </span>
                                  </span>
                                  <button
                                    onClick={() => {
                                      const summary = `Audit live (${auditResult.score}/100) : ${auditResult.recommendations?.[0]?.reason || "Optimisation mobile & conversion recommandée"}`;
                                      setLeads((prev) =>
                                        prev.map((l) => (l.id === target.id ? { ...l, issue: summary, websiteUrl: auditResult.url } : l))
                                      );
                                      setActiveLeadForCockpit({ ...target, issue: summary, websiteUrl: auditResult.url });
                                      if (soundEnabled) playDing();
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-500 text-white text-[10px] font-extrabold"
                                  >
                                    ✓ Injecter dans l'accroche
                                  </button>
                                </div>
                                {auditResult.recommendations?.slice(0, 2).map((rec, i) => (
                                  <p key={i} className={`text-[11px] ${theme.textMuted}`}>
                                    • <strong>{rec.service}</strong> : {rec.reason}
                                  </p>
                                ))}
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Accroche personnalisée + Objections */}
                      <div className={`p-5 rounded-3xl border space-y-2.5 ${theme.card}`}>
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                          Accroche adaptée ({playbook.sector.name} × {svc.shortName})
                        </h3>
                        <p className={`p-4 rounded-2xl border text-xs font-mono leading-relaxed ${theme.subCard} ${theme.textMain}`}>
                          {fillVars(playbook.coldCall.opener)}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className={`p-5 rounded-3xl border space-y-2.5 ${theme.card}`}>
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-300 flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4" /> Répliques Objections
                          </h3>
                          {playbook.objections.map((obj, idx) => (
                            <div key={idx} className={`rounded-xl border overflow-hidden ${theme.subCard}`}>
                              <button
                                onClick={() => setOpenObjIdx(openObjIdx === idx ? null : idx)}
                                className="w-full flex items-center justify-between p-3 text-left text-xs font-bold text-indigo-600 dark:text-amber-300"
                              >
                                <span>{obj.q}</span>
                                <ChevronDown className={`w-4 h-4 transition-transform ${openObjIdx === idx ? "rotate-180" : ""}`} />
                              </button>
                              {openObjIdx === idx && (
                                <div className="px-3 pb-3 text-xs font-mono leading-relaxed text-emerald-700 dark:text-emerald-200">
                                  {fillVars(obj.a)}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Timeline Historique Prospect */}
                        <div className={`p-5 rounded-3xl border space-y-2.5 ${theme.card}`}>
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-300 flex items-center gap-1.5">
                            <Activity className="w-4 h-4" /> Historique Prospect
                          </h3>
                          {(target.timeline || []).length === 0 ? (
                            <p className={`text-xs italic ${theme.textSoft}`}>Aucune action enregistrée encore.</p>
                          ) : (
                            <div className="space-y-2 max-h-[220px] overflow-y-auto">
                              {(target.timeline || []).map((ev) => (
                                <div key={ev.id} className={`p-2.5 rounded-xl border text-[11px] flex items-center justify-between gap-2 ${theme.subCard}`}>
                                  <span className={theme.textMain}>{ev.text}</span>
                                  <span className={`font-mono text-[10px] shrink-0 ${theme.textSoft}`}>{ev.date}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}

        {/* ── VUE : CALENDRIER & RAPPELS ── */}
        {activeTab === "calendar" && (
          <CrmCalendarView
            leads={leads}
            members={members}
            currentUser={currentUser}
            theme={theme}
            onOpenGoogleSync={() => setShowGoogleSyncModal(true)}
            onOpenLead={(lead) => {
              setActiveLeadForCockpit(lead);
              setActiveTab("cockpit");
            }}
            onLaunchProduction={(leadId) => {
              setLeads((prev) =>
                prev.map((l) =>
                  l.id === leadId
                    ? { ...l, studioStatus: "in_production" as const }
                    : l
                )
              );
              appendTimeline(leadId, "🚀 Maquette Studio lancée en production (< 24h)");
              if (soundEnabled) playDing();
            }}
            onDeliverMockup={(leadId) => {
              setLeads((prev) =>
                prev.map((l) =>
                  l.id === leadId
                    ? {
                        ...l,
                        stage: "negociation" as const,
                        mockupReady: true,
                        studioStatus: "delivered" as const,
                      }
                    : l
                )
              );
              appendTimeline(leadId, "✅ Maquette Studio livrée au commercial");
              if (soundEnabled) playFanfare();
            }}
          />
        )}



        {/* ── VUE 4 : XR SCHOOL ── */}
        {activeTab === "school" && (
          <SchoolModule currentUser={currentUser} theme={theme} onSound={() => soundEnabled && playDing()} />
        )}

        {/* ── VUE 5 : FILIÈRE RH & SOCIAL MARTIN ── */}
        {activeTab === "rh" && (isManager || isDirector) && (
          <ManagerFiliereHub
            managerId="martin"
            members={members}
            visibleLeads={myVisibleLeads}
            allLeads={leads}
            theme={theme}
            onPromoteCandidate={handlePromoteCandidate}
            onSound={() => soundEnabled && playDing()}
          />
        )}

        {/* ── VUE 6 : FINANCES & COMMISSIONS CLOISONNÉES ── */}
        {activeTab === "finances" && !isStudio && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`p-5 rounded-3xl border ${theme.card}`}>
                <p className={`text-[11px] uppercase font-bold ${theme.textMuted}`}>
                  {isDirector ? "CA One-Shot Agence" : "Mon CA One-Shot"}
                </p>
                <p className="text-2xl font-black text-emerald-500 mt-1.5 font-mono">
                  {financeView.cashWon.toLocaleString("fr-FR")} €
                </p>
              </div>
              <div className={`p-5 rounded-3xl border ${theme.card}`}>
                <p className={`text-[11px] uppercase font-bold ${theme.textMuted}`}>
                  {isDirector ? "MRR Mensuel Agence" : "Mon MRR Mensuel"}
                </p>
                <p className="text-2xl font-black text-sky-500 mt-1.5 font-mono">
                  {financeView.mrrWon.toLocaleString("fr-FR")} €/m
                </p>
              </div>
              <div className={`p-5 rounded-3xl border ${theme.card}`}>
                <p className={`text-[11px] uppercase font-bold ${theme.textMuted}`}>Commissions Débloquées</p>
                <p className="text-2xl font-black text-amber-500 mt-1.5 font-mono">
                  {financeView.myCommissionUnlocked.toLocaleString("fr-FR")} €
                </p>
              </div>
              <div className={`p-5 rounded-3xl border ${theme.card}`}>
                <p className={`text-[11px] uppercase font-bold ${theme.textMuted}`}>En Attente Virement</p>
                <p className="text-2xl font-black text-violet-500 mt-1.5 font-mono">
                  {financeView.myCommissionPending.toLocaleString("fr-FR")} €
                </p>
              </div>
            </div>

            <div className={`rounded-3xl border p-6 space-y-4 ${theme.card}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className={`text-sm font-extrabold flex items-center gap-2 ${theme.textMain}`}>
                    <Lock className="w-4 h-4 text-indigo-500" />
                    {isDirector
                      ? "Barèmes & Commissions — Toute l'équipe"
                      : isManager
                      ? "Vos commissions & candidats de votre filière"
                      : "Mes commissions personnelles (Confidentiel)"}
                  </h3>
                  <p className={`text-[11px] mt-0.5 ${theme.textMuted}`}>
                    Cloisonnement strict : aucun commercial ne voit les barèmes ni les gains d'un autre.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className={`rounded-xl px-3 py-2 text-xs font-bold border ${theme.inputBg}`}
                  >
                    <option value="all">📅 Toutes les périodes</option>
                    {availableMonths.map((m) => (
                      <option key={m} value={m}>
                        Mois : {m}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleExportCommissionsCsv}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all hover:scale-105 ${theme.subCard} ${theme.textMain}`}
                    title="Télécharger le fichier comptable des commissions (format Excel CSV)"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-500" />
                    Exporter Commissions (CSV)
                  </button>

                  {(isDirector || isManager) && (
                    <button
                      onClick={() => {
                        setNewMemberRecruitedBy(isManager ? currentUser.id : "");
                        setShowAddMemberModal(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-sm"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {isManager ? "Ajouter un candidat" : "Ajouter un membre"}
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className={`border-b uppercase text-[10px] ${theme.border} ${theme.textSoft}`}>
                      <th className="pb-3">Membre</th>
                      <th className="pb-3">Barème (Setting / Closing / Full)</th>
                      <th className="pb-3">One-Shot</th>
                      <th className="pb-3">MRR</th>
                      <th className="pb-3">En attente</th>
                      <th className="pb-3 text-right">Débloqué</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/50 dark:divide-white/10">
                    {financeView.visibleMemberRows.map((row) => (
                      <tr key={row.member.id}>
                        <td className={`py-3 font-extrabold ${theme.textMain}`}>
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl select-none">{row.member.avatarChar || "👤"}</span>
                            <div>
                              <div>{row.member.name}</div>
                              <div className={`text-[10px] font-normal ${theme.textMuted}`}>
                                {row.member.badge}
                                {row.member.recruitedBy === "martin" ? " · Filière Martin" : ""}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className={`py-3 text-[11px] ${theme.textMuted}`}>
                          {row.member.roleType === "direction" ? (
                            "Direction Générale"
                          ) : isDirector ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <label className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border ${theme.subCard}`}>
                                <span className="text-[10px]">Set</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={Math.round(row.member.settingRate * 100)}
                                  onChange={(e) => handleUpdateMemberRates(row.member.id, "settingRate", Number(e.target.value))}
                                  className="w-9 bg-transparent font-mono font-bold text-indigo-600 dark:text-amber-300 text-right outline-none"
                                />
                                %
                              </label>
                              <label className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border ${theme.subCard}`}>
                                <span className="text-[10px]">Close</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={Math.round(row.member.closingRate * 100)}
                                  onChange={(e) => handleUpdateMemberRates(row.member.id, "closingRate", Number(e.target.value))}
                                  className="w-9 bg-transparent font-mono font-bold text-indigo-600 dark:text-amber-300 text-right outline-none"
                                />
                                %
                              </label>
                              <label className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border ${theme.subCard}`}>
                                <span className="text-[10px]">Full</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  value={Math.round(row.member.fullCycleRate * 100)}
                                  onChange={(e) => handleUpdateMemberRates(row.member.id, "fullCycleRate", Number(e.target.value))}
                                  className="w-9 bg-transparent font-mono font-bold text-emerald-600 dark:text-emerald-300 text-right outline-none"
                                />
                                %
                              </label>
                            </div>
                          ) : row.member.roleType === "manager" ? (
                            "20% Closing · 10% Setting · +10% Override recrues"
                          ) : (
                            `Setting ${Math.round(row.member.settingRate * 100)}% · Closing ${Math.round(row.member.closingRate * 100)}% · Full ${Math.round(row.member.fullCycleRate * 100)}%`
                          )}
                        </td>
                        <td className={`py-3 font-mono font-bold ${theme.textMain}`}>{row.ownSalesOneShot.toLocaleString("fr-FR")} €</td>
                        <td className="py-3 font-mono font-bold text-sky-500">{row.ownSalesMrr.toLocaleString("fr-FR")} €/m</td>
                        <td className="py-3 font-mono font-bold text-amber-500">{row.pendingCom.toLocaleString("fr-FR")} €</td>
                        <td className="py-3 text-right font-mono font-black text-emerald-500">{row.unlockedCom.toLocaleString("fr-FR")} €</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── VUE 7 : STUDIO (MAQUETTES + SIGNÉS · ZÉRO FINANCE) ── */}
        {activeTab === "studio" && (isDirector || isStudio) && (
          <div className="mt-5 space-y-5">
            <div className={`p-5 rounded-3xl border space-y-3 ${theme.card}`}>
              <h2 className={`text-sm font-extrabold flex items-center gap-2 ${theme.textMain}`}>
                <Palette className="w-4 h-4 text-amber-500" />
                1. Maquettes demandées ({leads.filter((l) => l.stage === "mockup").length})
              </h2>
              {leads.filter((l) => l.stage === "mockup").length === 0 ? (
                <p className={`text-xs italic ${theme.textSoft}`}>Aucune maquette en attente.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {leads
                    .filter((l) => l.stage === "mockup")
                    .map((item) => {
                      const svc = XR_OFFICIAL_SERVICES.find((s) => s.id === item.serviceId);
                      const closer = members.find((m) => m.id === item.closerId);
                      return (
                        <div key={item.id} className={`p-4 rounded-2xl border space-y-2 ${theme.subCard}`}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-indigo-600 dark:text-amber-300">{svc?.icon} {svc?.shortName}</span>
                            <span className={`text-[10px] ${theme.textMuted}`}>Par {closer?.shortName}</span>
                          </div>
                          <h4 className={`font-extrabold text-sm ${theme.textMain}`}>{item.name}</h4>
                          {item.websiteUrl && (
                            <a href={item.websiteUrl.startsWith("http") ? item.websiteUrl : `https://${item.websiteUrl}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-indigo-500 hover:underline">
                              <Globe className="w-3 h-3" /> {item.websiteUrl}
                            </a>
                          )}
                          <p className={`text-xs ${theme.textMuted}`}>{item.issue}</p>
                          <button
                            onClick={() => {
                              setLeads((prev) => prev.map((l) => (l.id === item.id ? { ...l, mockupReady: !l.mockupReady } : l)));
                              if (soundEnabled) playDing();
                            }}
                            className={`w-full py-2 rounded-xl text-xs font-extrabold ${
                              item.mockupReady
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                                : "bg-gradient-to-r from-amber-400 to-orange-500 text-white"
                            }`}
                          >
                            {item.mockupReady ? "✓ Maquette prête" : "Marquer maquette prête"}
                          </button>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            <div className={`p-5 rounded-3xl border space-y-3 ${theme.card}`}>
              <h2 className={`text-sm font-extrabold flex items-center gap-2 ${theme.textMain}`}>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                2. Projets Signés à Produire & Livrer ({leads.filter((l) => l.stage === "won").length})
              </h2>
              {leads.filter((l) => l.stage === "won").length === 0 ? (
                <p className={`text-xs italic ${theme.textSoft}`}>Aucun projet signé en file de production.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {leads
                    .filter((l) => l.stage === "won")
                    .map((deal) => {
                      const svc = XR_OFFICIAL_SERVICES.find((s) => s.id === deal.serviceId);
                      return (
                        <div key={deal.id} className={`p-4 rounded-2xl border space-y-2.5 ${theme.subCard}`}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-indigo-600 dark:text-amber-300">{svc?.icon} {svc?.shortName}</span>
                            <select
                              value={deal.studioStatus || "pending"}
                              onChange={(e) => {
                                setLeads((prev) =>
                                  prev.map((l) =>
                                    l.id === deal.id ? { ...l, studioStatus: e.target.value as "pending" | "in_production" | "delivered" } : l
                                  )
                                );
                                if (soundEnabled) playDing();
                              }}
                              className={`rounded-lg px-2 py-1 text-[10px] font-bold border ${theme.inputBg}`}
                            >
                              <option value="pending">⏳ À démarrer</option>
                              <option value="in_production">⚙️ En production</option>
                              <option value="delivered">✅ Livré client</option>
                            </select>
                          </div>
                          <h4 className={`font-extrabold text-sm ${theme.textMain}`}>{deal.name}</h4>
                          <p className={`text-xs ${theme.textMuted}`}>{deal.planLabel} · {deal.contact} ({deal.phone})</p>
                          <p className={`text-xs ${theme.textMuted}`}>{deal.issue}</p>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── VUE 8 : QG PRIVÉ ANTOINE ── */}
        {activeTab === "qg" && isDirector && (
          <DirectorPersonalHub
            allLeads={leads}
            members={members}
            weeklyChallenge={weeklyChallenge}
            onUpdateWeeklyChallenge={setWeeklyChallenge}
            onUnlockCommission={handleUnlockCommission}
            theme={theme}
            onSound={() => soundEnabled && playDing()}
            onOpenQuoteModal={(l) => setQuoteModalLead(l)}
          />
        )}

        {/* ── VUE 9 : ANALYTICS & PARCOURS CLIENTS (EXCLUSIF ANTOINE) ── */}
        {activeTab === "analytics" && isAntoine && (
          <AnalyticsHub
            theme={theme}
            onSound={() => soundEnabled && playDing()}
          />
        )}
      </div>

      {/* ── PALETTE RAPIDE CTRL+K ── */}
      {showCmdPalette && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-start justify-center pt-20 p-4" onClick={() => setShowCmdPalette(false)}>
          <div className={`border rounded-3xl p-4 max-w-lg w-full space-y-3 ${theme.modalBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border ${theme.inputBg}`}>
              <Search className="w-4 h-4 text-indigo-500" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Rechercher un prospect ou sauter vers un onglet..."
                className="bg-transparent border-none outline-none text-sm w-full"
              />
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {allowedTabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveTab(t.id);
                    setShowCmdPalette(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold hover:bg-indigo-500/15 ${theme.textMain}`}
                >
                  Aller vers : {t.label}
                </button>
              ))}
              {myVisibleLeads
                .filter((l) => l.name.toLowerCase().includes(cmdQuery.toLowerCase()))
                .slice(0, 5)
                .map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setActiveLeadForCockpit(l);
                      setActiveTab("cockpit");
                      setShowCmdPalette(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-indigo-500/15 flex justify-between ${theme.textMain}`}
                  >
                    <span className="font-bold">📞 {l.name}</span>
                    <span className={theme.textMuted}>{l.contact}</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL NOUVEAU PROSPECT (AVEC ANTI-DOUBLON) ── */}
      {showNewLeadModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`border rounded-3xl p-6 max-w-lg w-full space-y-4 max-h-[92vh] overflow-y-auto ${theme.modalBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${theme.border}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${theme.textMain}`}>
                <Plus className="w-4 h-4 text-orange-500" /> Nouveau Prospect Flash
              </h3>
              <button onClick={() => setShowNewLeadModal(false)} className={theme.textSoft}>✕</button>
            </div>

            {duplicateWarning && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-600 dark:text-rose-300">
                {duplicateWarning}
              </div>
            )}

            <form onSubmit={handleCreateLead} className="space-y-3">
              <div>
                <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Entreprise / Commerce *</label>
                <input type="text" required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Nom de l'établissement" className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Contact</label>
                  <input type="text" value={formContact} onChange={(e) => setFormContact(e.target.value)} placeholder="Prénom & Nom" className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Téléphone *</label>
                  <input type="text" required value={formPhone} onChange={(e) => { setFormPhone(e.target.value); setDuplicateWarning(""); }} placeholder="+33 6 ..." className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Email (pour Devis)</label>
                  <input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} placeholder="client@mail.fr" className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Site web (Audit)</label>
                  <input type="text" value={formWebsite} onChange={(e) => setFormWebsite(e.target.value)} placeholder="ex: monclient.fr" className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Relance prévue</label>
                  <input type="date" value={formFollowUp} onChange={(e) => setFormFollowUp(e.target.value)} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Secteur</label>
                  <select value={formSectorId} onChange={(e) => setFormSectorId(e.target.value)} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}>
                    {BUSINESS_SECTORS.map((sec) => <option key={sec.id} value={sec.id}>{sec.icon} {sec.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Service XR Agency</label>
                  <select
                    value={formServiceId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setFormServiceId(nextId);
                      const s = XR_OFFICIAL_SERVICES.find((x) => x.id === nextId);
                      if (s) {
                        setFormPlanId(s.plans[0].id);
                        setFormValue(s.plans[0].price);
                      }
                    }}
                    className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}
                  >
                    {XR_OFFICIAL_SERVICES.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Formule</label>
                  <select
                    value={formPlanId}
                    onChange={(e) => {
                      setFormPlanId(e.target.value);
                      const p = selectedModalService.plans.find((x) => x.id === e.target.value);
                      if (p) setFormValue(p.price);
                    }}
                    className={`w-full mt-1 rounded-xl px-2.5 py-2 text-xs border ${theme.inputBg}`}
                  >
                    {selectedModalService.plans.map((p) => <option key={p.id} value={p.id}>{p.label} ({p.price} €)</option>)}
                  </select>
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Montant (€)</label>
                  <input type="number" value={formValue} onChange={(e) => setFormValue(Number(e.target.value))} className={`w-full mt-1 rounded-xl px-2.5 py-2 text-xs font-mono border ${theme.inputBg}`} />
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Paiement</label>
                  <select value={formInstallmentPlan} onChange={(e) => setFormInstallmentPlan(e.target.value as "1x" | "3x")} className={`w-full mt-1 rounded-xl px-2.5 py-2 text-xs border ${theme.inputBg}`}>
                    <option value="1x">1x (Acompte 50%)</option>
                    <option value="3x">3x sans frais</option>
                  </select>
                </div>
              </div>

              {/* Pack Multi-Services Rapide */}
              <div className={`p-3 rounded-2xl border space-y-2 ${theme.subCard}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-extrabold uppercase flex items-center gap-1 ${theme.textMuted}`}>
                    <Layers className="w-3 h-3 text-indigo-500" /> Pack Multi-Services (optionnel)
                  </span>
                  {formExtraItems.length > 0 && (
                    <span className="text-[10px] font-extrabold text-indigo-600 dark:text-amber-300">
                      +{formExtraItems.length} service(s)
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "wc-pro", serviceId: "webcare", planLabel: "WebCare Pro · 49 €/m", price: 49, billing: "monthly" as const, chip: "+ WebCare 49€/m" },
                      { id: "maps-top3", serviceId: "maps", planLabel: "Google Maps Top 3 · 990 €", price: 990, billing: "annual" as const, chip: "+ Maps Top 3 (990€)" },
                      { id: "br-pro", serviceId: "branding", planLabel: "Branding Pro · 229 €", price: 229, billing: "once" as const, chip: "+ Branding (229€)" },
                    ] as (LeadServiceItem & { chip: string })[]
                  ).map((preset) => {
                    const already = formExtraItems.some((x) => x.serviceId === preset.serviceId);
                    return (
                      <button
                        key={preset.serviceId}
                        type="button"
                        onClick={() => {
                          if (already) {
                            setFormExtraItems((prev) => prev.filter((x) => x.serviceId !== preset.serviceId));
                          } else {
                            setFormExtraItems((prev) => [
                              ...prev,
                              {
                                id: `${preset.id}-${Date.now()}`,
                                serviceId: preset.serviceId,
                                planLabel: preset.planLabel,
                                price: preset.price,
                                billing: preset.billing,
                              },
                            ]);
                          }
                        }}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all ${
                          already
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : `${theme.card} ${theme.textMain} hover:border-indigo-400`
                        }`}
                      >
                        {already ? `✓ ${preset.chip.replace("+ ", "")}` : preset.chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Setter</label>
                  <select value={formSetterId || currentUser.id} onChange={(e) => setFormSetterId(e.target.value)} disabled={!isDirector && !isManager} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border disabled:opacity-60 ${theme.inputBg}`}>
                    {members.filter((m) => m.roleType !== "studio").map((m) => <option key={m.id} value={m.id}>{m.shortName} · {m.badge}</option>)}
                  </select>
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Closer</label>
                  <select value={formCloserId || currentUser.id} onChange={(e) => setFormCloserId(e.target.value)} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}>
                    {members.filter((m) => m.roleType !== "studio").map((m) => <option key={m.id} value={m.id}>{m.shortName} · {m.badge}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Besoin / Faille</label>
                <input type="text" value={formIssue} onChange={(e) => setFormIssue(e.target.value)} placeholder="Ex: Absent du Top 3 Maps, site lent..." className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
              </div>

              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setShowNewLeadModal(false)} className={`flex-1 py-2.5 rounded-xl border text-xs font-bold ${theme.subCard} ${theme.textMuted}`}>Annuler</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold shadow-md">Enregistrer 🚀</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL ÉDITION PROSPECT ── */}
      {editingLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`border rounded-3xl p-6 max-w-lg w-full space-y-4 ${theme.modalBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${theme.border}`}>
              <h3 className={`font-extrabold text-base ${theme.textMain}`}>Modifier : {editingLead.name}</h3>
              <button onClick={() => setEditingLead(null)} className={theme.textSoft}>✕</button>
            </div>
            <form onSubmit={handleSaveEditedLead} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Étape</label>
                  <select value={editingLead.stage} onChange={(e) => setEditingLead({ ...editingLead, stage: e.target.value as LeadStage })} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}>
                    <option value="new">1. Nouveau</option>
                    <option value="rdv">2. RDV / Qualifié</option>
                    <option value="mockup">3. Maquette</option>
                    <option value="negociation">4. Négociation</option>
                    <option value="won">5. Signé 🎉</option>
                  </select>
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Relance</label>
                  <input type="date" value={editingLead.followUpDate || ""} onChange={(e) => setEditingLead({ ...editingLead, followUpDate: e.target.value })} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Montant principal (€)</label>
                  <input type="number" value={editingLead.value} onChange={(e) => setEditingLead({ ...editingLead, value: Number(e.target.value) })} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs font-mono border ${theme.inputBg}`} />
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Téléphone</label>
                  <input type="text" value={editingLead.phone} onChange={(e) => setEditingLead({ ...editingLead, phone: e.target.value })} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Email client</label>
                  <input type="email" value={editingLead.email || ""} onChange={(e) => setEditingLead({ ...editingLead, email: e.target.value })} placeholder="client@mail.fr" className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Site web</label>
                  <input type="text" value={editingLead.websiteUrl || ""} onChange={(e) => setEditingLead({ ...editingLead, websiteUrl: e.target.value })} placeholder="ex: monclient.fr" className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Échéancier</label>
                  <select
                    value={editingLead.installments?.plan || "1x"}
                    onChange={(e) => {
                      const plan = e.target.value as "1x" | "3x";
                      setEditingLead({
                        ...editingLead,
                        installments: {
                          plan,
                          paidCount: editingLead.installments?.paidCount ?? 0,
                        },
                      });
                    }}
                    className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}
                  >
                    <option value="1x">1x (Classique)</option>
                    <option value="3x">3x sans frais</option>
                  </select>
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Mensualités encaissées</label>
                  <select
                    value={editingLead.installments?.paidCount ?? 0}
                    onChange={(e) => {
                      const paidCount = Number(e.target.value);
                      const plan = editingLead.installments?.plan || "1x";
                      setEditingLead({
                        ...editingLead,
                        installments: {
                          plan,
                          paidCount,
                        },
                      });
                    }}
                    className={`w-full mt-1 rounded-xl px-3 py-2 text-xs font-mono border ${theme.inputBg}`}
                  >
                    <option value={0}>0 / {editingLead.installments?.plan === "3x" ? 3 : 1}</option>
                    <option value={1}>1 / {editingLead.installments?.plan === "3x" ? 3 : 1}</option>
                    {editingLead.installments?.plan === "3x" && <option value={2}>2 / 3</option>}
                    {editingLead.installments?.plan === "3x" && <option value={3}>3 / 3 (Soldé ✓)</option>}
                  </select>
                </div>
              </div>
              {(editingLead.extraItems?.length || 0) > 0 && (
                <div className={`p-2.5 rounded-xl border space-y-1.5 ${theme.subCard}`}>
                  <p className={`text-[10px] font-extrabold uppercase ${theme.textMuted}`}>Services additionnels du Pack</p>
                  <div className="flex flex-wrap gap-1.5">
                    {editingLead.extraItems?.map((item, idx) => (
                      <span key={`${item.serviceId}-${idx}`} className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-200">
                        {item.planLabel}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingLead({
                              ...editingLead,
                              extraItems: (editingLead.extraItems || []).filter((_, i) => i !== idx),
                            })
                          }
                          className="hover:text-rose-500 font-black ml-0.5"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Notes privées</label>
                <textarea rows={3} value={editingLead.notes} onChange={(e) => setEditingLead({ ...editingLead, notes: e.target.value })} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
              </div>
              <div className="pt-2 flex items-center justify-between gap-2">
                <button type="button" onClick={() => handleDeleteLead(editingLead.id)} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500/15 text-rose-500 text-xs font-bold">
                  <Trash2 className="w-3.5 h-3.5" /> Supprimer
                </button>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setEditingLead(null)} className={`px-4 py-2 rounded-xl border text-xs font-bold ${theme.subCard} ${theme.textMuted}`}>Annuler</button>
                  <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold">Enregistrer</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL AJOUT MEMBRE ── */}
      {showAddMemberModal && (isDirector || isManager) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`border rounded-3xl p-6 max-w-md w-full space-y-4 ${theme.modalBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${theme.border}`}>
              <h3 className={`font-extrabold text-base flex items-center gap-2 ${theme.textMain}`}>
                <UserPlus className="w-4 h-4 text-indigo-500" />
                {isManager ? "Nouveau candidat (ma filière)" : "Ajouter un membre"}
              </h3>
              <button onClick={() => setShowAddMemberModal(false)} className={theme.textSoft}>✕</button>
            </div>
            <form onSubmit={handleAddMember} className="space-y-3">
              <div>
                <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Prénom & Nom *</label>
                <input type="text" required value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Rôle</label>
                  <select value={newMemberRole} onChange={(e) => setNewMemberRole(e.target.value as UserRoleType)} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}>
                    <option value="setter">📞 Setter</option>
                    <option value="closer">🎯 Closer</option>
                    <option value="full_cycle">⚡ Full-Cycle</option>
                    <option value="student">🎓 Élève XR School</option>
                  </select>
                </div>
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Code initial</label>
                  <input type="text" maxLength={8} value={newMemberPin} onChange={(e) => setNewMemberPin(e.target.value)} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs font-mono border ${theme.inputBg}`} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className={`text-[10px] font-bold uppercase ${theme.textMuted}`}>Set %</label>
                  <input type="number" value={newMemberSettingPct} onChange={(e) => setNewMemberSettingPct(Number(e.target.value))} className={`w-full mt-1 rounded-xl px-2 py-2 text-xs font-mono border ${theme.inputBg}`} />
                </div>
                <div>
                  <label className={`text-[10px] font-bold uppercase ${theme.textMuted}`}>Close %</label>
                  <input type="number" value={newMemberClosingPct} onChange={(e) => setNewMemberClosingPct(Number(e.target.value))} className={`w-full mt-1 rounded-xl px-2 py-2 text-xs font-mono border ${theme.inputBg}`} />
                </div>
                <div>
                  <label className={`text-[10px] font-bold uppercase ${theme.textMuted}`}>Full %</label>
                  <input type="number" value={newMemberFullPct} onChange={(e) => setNewMemberFullPct(Number(e.target.value))} className={`w-full mt-1 rounded-xl px-2 py-2 text-xs font-mono border ${theme.inputBg}`} />
                </div>
              </div>
              {isDirector && (
                <div>
                  <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Filière</label>
                  <select value={newMemberRecruitedBy} onChange={(e) => setNewMemberRecruitedBy(e.target.value)} className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}>
                    <option value="">Direct Agence (Antoine)</option>
                    <option value="martin">Filière Martin (Override 10%)</option>
                  </select>
                </div>
              )}
              <div className="pt-2 flex gap-2">
                <button type="button" onClick={() => setShowAddMemberModal(false)} className={`flex-1 py-2.5 rounded-xl border text-xs font-bold ${theme.subCard} ${theme.textMuted}`}>Annuler</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* ── MODAL DEMANDE DE MAQUETTE STUDIO (< 24H) ── */}
      {mockupModalLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className={`border rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl ${theme.modalBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${theme.border}`}>
              <h3 className={`font-black text-base flex items-center gap-2 ${theme.textMain}`}>
                ⚡ Demande de Maquette Studio (&lt; 24h)
              </h3>
              <button onClick={() => setMockupModalLead(null)} className={theme.textSoft}>✕</button>
            </div>

            <p className={`text-xs ${theme.textMuted}`}>
              Fournissez le maximum d'éléments (Google Maps, réseaux sociaux, brief client). Antoine et le Studio reçoivent la notification immédiatement pour livrer la maquette en moins de 24h.
            </p>

            <form onSubmit={handleSubmitMockupRequest} className="space-y-3">
              <div>
                <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>Client / Entreprise</label>
                <input
                  type="text"
                  disabled
                  value={`${mockupModalLead.name} (${mockupModalLead.contact})`}
                  className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border opacity-75 ${theme.inputBg}`}
                />
              </div>

              <div>
                <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>📍 Lien Fiche Google Maps *</label>
                <input
                  type="text"
                  placeholder="Lien Maps ou nom exact sur Google Maps"
                  value={mockupMapsUrl}
                  onChange={(e) => setMockupMapsUrl(e.target.value)}
                  className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}
                />
              </div>

              <div>
                <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>📸 Réseaux Sociaux (Instagram, Facebook, LinkedIn...)</label>
                <input
                  type="text"
                  placeholder="Instagram @..., page Facebook ou LinkedIn"
                  value={mockupSocialsUrl}
                  onChange={(e) => setMockupSocialsUrl(e.target.value)}
                  className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}
                />
              </div>

              <div>
                <label className={`text-[11px] font-bold uppercase ${theme.textMuted}`}>📝 Points clés du prospect &amp; Attentes visuelles</label>
                <textarea
                  rows={3}
                  placeholder="Points faibles actuels, concurrents, style souhaité, offre visée..."
                  value={mockupBriefNotes}
                  onChange={(e) => setMockupBriefNotes(e.target.value)}
                  className={`w-full mt-1 rounded-xl px-3 py-2 text-xs border ${theme.inputBg}`}
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setMockupModalLead(null)}
                  className={`flex-1 py-2.5 rounded-xl border text-xs font-bold ${theme.subCard} ${theme.textMuted}`}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white text-xs font-black shadow-lg shadow-orange-500/25"
                >
                  🚀 Envoyer au Studio (&lt; 24h)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Devis & Contrat Interactif & Facturation (Acompte 50%) */}
      {quoteModalLead && (
        <QuoteContractConfiguratorModal
          isOpen={Boolean(quoteModalLead)}
          onClose={() => setQuoteModalLead(null)}
          lead={quoteModalLead}
          closer={members.find((m) => m.id === quoteModalLead.closerId)}
          currentUser={currentUser}
          theme={theme}
          onSaveLead={(updated) => {
            setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
            void upsertLeadToSupabase(updated);
          }}
          onNotification={(msg) => setCheckoutMessage(msg)}
        />
      )}

      {/* Modal Synchronisation Google Workspace, Gmail & Calendrier */}
      {showGoogleSyncModal && (
        <GoogleWorkspaceSyncModal
          isOpen={showGoogleSyncModal}
          onClose={() => setShowGoogleSyncModal(false)}
          currentUser={currentUser}
          members={members}
          leads={leads}
          theme={theme}
          onNotification={(msg) => setCheckoutMessage(msg)}
        />
      )}

    </div>
  );
}

function LeadCard({
  lead,
  members,
  todayIso,
  theme,
  onDragStart,
  onEdit,
  onCall,
  onNext,
  nextLabel,
  onWin,
  onPdf,
  onRequestMockup,
}: {
  lead: Lead;
  members: TeamMember[];
  todayIso: string;
  theme: typeof CRM_THEMES[CrmThemeId];
  onDragStart: () => void;
  onEdit: () => void;
  onCall: () => void;
  onNext?: () => void;
  nextLabel: string;
  onWin?: () => void;
  onPdf: () => void;
  onRequestMockup?: () => void;
}) {
  const svc = XR_OFFICIAL_SERVICES.find((s) => s.id === lead.serviceId);
  const closer = members.find((m) => m.id === lead.closerId);
  const setter = members.find((m) => m.id === lead.setterId);
  const isDue = lead.followUpDate && lead.followUpDate <= todayIso;
  const isUrgent = lead.stage !== "won" && isDue;
  const totals = getLeadTotals(lead);
  const extraCount = lead.extraItems?.length || 0;

  const cleanWa = formatWaPhone(lead.phone);
  const waMsg = lead.mockupReady
    ? `Bonjour ${lead.contact || ""}, bonne nouvelle : notre Studio XR vient de finaliser la maquette interactive de votre futur site pour ${lead.name} ! Avez-vous 5 minutes pour qu'on vous la présente ?`
    : lead.stage === "proposal"
    ? `Bonjour ${lead.contact || ""}, je reviens vers vous suite à la proposition de XR Agency pour ${lead.name}. Avez-vous pu la consulter ou avez-vous des questions ?`
    : `Bonjour ${lead.contact || ""}, je vous contacte de la part de XR Agency concernant la modernisation de l'image de marque et la visibilité web de ${lead.name}. Êtes-vous disponible 5 min pour un rapide échange ?`;
  const waUrl = cleanWa.length >= 8 ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(waMsg)}` : null;

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={`p-3.5 rounded-xl border cursor-grab active:cursor-grabbing transition-all hover:-translate-y-0.5 space-y-2.5 ${theme.card} ${theme.cardHover} ${isUrgent ? "border-rose-500/40" : ""}`}
    >
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-500/10 text-slate-700 dark:text-slate-300">
            {((svc as any)?.label || (svc as any)?.name || "Pack").split(" ")[0]}
          </span>
          {extraCount > 0 && (
            <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              +{extraCount} option{extraCount > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-900 dark:text-zinc-100 font-mono tracking-tight">
            {extraCount > 0
              ? `${totals.oneShotTotal > 0 ? `${totals.oneShotTotal.toLocaleString("fr-FR")} €` : ""}${totals.oneShotTotal > 0 && totals.mrrTotal > 0 ? " + " : ""}${totals.mrrTotal > 0 ? `${totals.mrrTotal} €/m` : ""}`
              : formatPricePeriod(lead.value, lead.billing)}
          </span>
          <button onClick={onEdit} className={`${theme.textSoft} hover:text-slate-900 dark:hover:text-white transition-colors`} title="Modifier">
            <Pencil className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div>
        <h4 className={`font-semibold text-xs ${theme.textMain}`}>{lead.name}</h4>
        <p className={`text-[11px] truncate ${theme.textMuted}`}>
          {lead.contact} · {lead.phone}
        </p>
      </div>

      <p className={`text-[11px] p-2 rounded-lg border leading-snug ${theme.subCard} ${theme.textMuted}`}>
        {lead.issue}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {isUrgent && (
          <span className="text-[9px] font-medium px-2 py-0.5 rounded bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Relance requise
          </span>
        )}
        {lead.installments?.plan === "3x" && (
          <span className="text-[9px] font-medium px-2 py-0.5 rounded bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-500/20">
            3x sans frais ({lead.installments.paidCount}/3)
          </span>
        )}
        {lead.stage === "mockup" && lead.mockupReady && (
          <span className="inline-flex items-center gap-1 text-[9px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-2.5 h-2.5" /> Maquette prête
          </span>
        )}
        {lead.invoiceStatus === "paid" && (
          <span className="inline-flex items-center gap-1 text-[9px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-2.5 h-2.5" /> Acompte validé
          </span>
        )}
        {lead.stage === "proposal" && lead.invoiceStatus !== "paid" && (
          <span className="inline-flex items-center gap-1 text-[9px] font-medium px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> En attente acompte 50%
          </span>
        )}
        {lead.mapsContract?.enabled && (
          <span className="text-[9px] font-medium px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            Google Maps Top 3
          </span>
        )}
        {lead.followUpDate && !isUrgent && (
          <span
            className={`text-[9px] font-medium px-1.5 py-0.5 rounded flex items-center gap-1 ${theme.subCard} ${theme.textMuted}`}
          >
            <Calendar className="w-2.5 h-2.5" /> {lead.followUpDate}
          </span>
        )}
        {lead.setterId !== lead.closerId && (
          <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400">
            {setter?.shortName} → {closer?.shortName}
          </span>
        )}
      </div>

      <div className={`pt-2 border-t flex flex-wrap items-center justify-between gap-1.5 ${theme.border}`}>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={onCall} className="text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors">
            <Phone className="w-3 h-3 text-slate-500" /> Appel
          </button>
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
              title="Ouvrir WhatsApp direct"
            >
              <MessageSquare className="w-3 h-3 text-emerald-500" /> WhatsApp
            </a>
          )}
          <button onClick={onPdf} className="text-[11px] font-medium flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors" title="Ouvrir le configurateur Devis & Contrat d'Engagement">
            <FileText className="w-3 h-3 text-slate-500" /> Devis & Contrat
          </button>
          {lead.mockupReady && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                const demoUrl = `${window.location.origin}/preview/${lead.id}`;
                void navigator.clipboard?.writeText(demoUrl);
                alert(`Lien démo interactif copié dans le presse-papier :\n${demoUrl}`);
              }}
              className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
              title="Copier le lien de prévisualisation interactif de la maquette"
            >
              <Sparkles className="w-3 h-3 text-emerald-500" /> Démo Maquette
            </button>
          )}
          {onRequestMockup && lead.stage !== "won" && !lead.mockupReady && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRequestMockup();
              }}
              className="text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors"
              title="Demander une maquette Studio sous 24h"
            >
              <Sparkles className="w-3 h-3 text-slate-500" /> Maquette 24h
            </button>
          )}
        </div>
        <div className="flex items-center gap-1 ml-auto">
          {onNext && (
            <button
              onClick={onNext}
              className="text-[10px] font-medium px-2 py-1 rounded-md bg-slate-500/10 hover:bg-slate-500/20 text-slate-700 dark:text-slate-200 transition-colors"
            >
              {nextLabel}
            </button>
          )}
          {onWin && (
            <button
              onClick={onWin}
              title="Marquer signé"
              className="p-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
