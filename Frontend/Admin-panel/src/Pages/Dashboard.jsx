import { useEffect, useState, useMemo, useCallback } from "react";
import { getAuthRole } from "../Utils/authStorage";

import {
  Users,
  Pill,
  Clock,
  AlertTriangle,
  BellRing,
  Activity,
  Droplets,
  Heart,
  FileBarChart,
  ArrowRight,
  Plus,
  TrendingUp,
  TrendingDown,
  Calendar,
  ChevronDown,
  Sparkles,
  Shield,
  Stethoscope,
  ChevronRight,
  Loader2,
  Inbox,
  Zap,
  Check,
  X,
  Phone,
  Building2,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Crown,
  IndianRupee,
  BarChart3,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import api from "../Api/axios.js";
import { notify } from "../Components/Notification";
import { normalizeApiError } from "../Utils/apiErrorHandler";

export default function Dashboard() {
  const [dashboard, setDashboard] = useState({
    medications: [],
    reports: [],
    today: [],
    vitals: [],
    patients: [],
    hospitals: [],
    churnEvents: [],
    prescriptions: [],
    adherence: {},
    loading: true,
  });

  const [chartData, setChartData] = useState([]);
  const [joiningRange, setJoiningRange] = useState("6m"); // "6m" | "7d"
  const [actionLoading, setActionLoading] = useState({});

  const role = (getAuthRole() || "").toLowerCase();
  const isSuperAdmin = role === "superadmin";

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Listen for connection events from header or other components
  useEffect(() => {
    const handleSync = () => fetchDashboardData();
    window.addEventListener("hospital_link_updated", handleSync);
    return () => window.removeEventListener("hospital_link_updated", handleSync);
  }, []);

  const normalizeArray = (response, key) => {
    if (Array.isArray(response?.data)) {
      return response.data;
    }

    if (Array.isArray(response?.data?.[key])) {
      return response.data[key];
    }

    return [];
  };

  const fetchDashboardData = async () => {
    try {
      const [
        medicationsRes,
        reportsRes,
        todayRes,
        vitalsRes,
        prescriptionsRes,
        adherenceRes,
        patientsRes,
        hospitalsRes,
        churnRes,
      ] = await Promise.all([
        api.get("/medications").catch(() => ({ data: [] })),
        api.get("/reports").catch(() => ({ data: [] })),
        api.get("/today").catch(() => ({ data: [] })),
        api.get("/vitals").catch(() => ({ data: [] })),
        api.get("/prescriptions").catch(() => ({ data: [] })),
        api.get("/adherence").catch(() => ({ data: {} })),
        api.get("/users").catch(() => ({ data: [] })),
        isSuperAdmin ? api.get("/hospitals").catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
        isSuperAdmin ? api.get("/superadmin/patient-churn").catch(() => ({ data: { events: [] } })) : Promise.resolve({ data: { events: [] } }),
      ]);

      const medications = normalizeArray(medicationsRes, "medications");
      const reports = normalizeArray(reportsRes, "reports");
      const today = normalizeArray(todayRes, "schedules");
      const vitals = normalizeArray(vitalsRes, "vitals");
      const prescriptions = normalizeArray(prescriptionsRes, "prescriptions");
      const adherence = adherenceRes?.data || {};
      const patients = normalizeArray(patientsRes, "users").filter(
        (user) => user.role === "patient" || user.role === "user"
      );
      const hospitals = normalizeArray(hospitalsRes, "hospitals");
      const churnEvents = normalizeArray(churnRes, "events");

      const adherenceChart = adherence?.data?.length
        ? adherence.data.slice(0, 7).map((item, index) => ({
            day: `D${index + 1}`,
            value: item?.taken ? 92 : 74,
          }))
        : [
            { day: "Mon", value: 80 },
            { day: "Tue", value: 85 },
            { day: "Wed", value: 78 },
            { day: "Thu", value: 90 },
            { day: "Fri", value: 88 },
            { day: "Sat", value: 91 },
            { day: "Sun", value: 86 },
          ];

      setChartData(adherenceChart);

      setDashboard({
        medications,
        reports,
        today,
        vitals,
        patients,
        hospitals,
        churnEvents,
        prescriptions,
        adherence,
        loading: false,
      });
    } catch (error) {
      console.log("Dashboard Error:", error);

      setDashboard({
        medications: [],
        reports: [],
        today: [],
        vitals: [],
        patients: [],
        hospitals: [],
        churnEvents: [],
        prescriptions: [],
        adherence: {},
        loading: false,
      });
    }
  };

  // Pending patient connection requests
  const pendingRequests = useMemo(() => {
    return (dashboard.patients || []).filter(
      (p) => p.role === "patient" && Boolean(p.otpCode)
    );
  }, [dashboard.patients]);

  // Relative time formatter
  const formatRelativeTime = (isoString) => {
    if (!isoString) return "Just now";
    const diffMs = Date.now() - new Date(isoString).getTime();
    if (diffMs < 0) return "Just now";
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };

  // Handle Accept Connection Request
  const handleAcceptRequest = async (patient) => {
    const patientId = patient._id;
    const patientName = patient.firstName || patient.name || "Patient";
    const phone = patient.phone;

    if (!phone) {
      notify.error("Validation error", "Patient phone number is missing.");
      return;
    }

    setActionLoading((prev) => ({ ...prev, [patientId]: "accept" }));
    try {
      const res = await api.post("/hospitals/approve-link", { phone });
      if (res.data?.success) {
        // Remove pending card immediately from view
        setDashboard((prev) => ({
          ...prev,
          patients: prev.patients.map((p) =>
            p._id === patientId
              ? { ...p, otpCode: null, isPendingConnection: false }
              : p
          ),
        }));

        notify.success("Connection approved", `${patientName} connected successfully!`);

        // Notify Header & refresh dashboard in background
        window.dispatchEvent(new Event("hospital_link_updated"));
        fetchDashboardData();
      } else {
        notify.error("Connection failed", res.data?.message || "Failed to approve connection.");
      }
    } catch (err) {
      const { title, description } = normalizeApiError(err, "Failed to approve connection");
      notify.error(title, description);
      if (err?.response?.status === 400 || err?.response?.status === 404) {
        fetchDashboardData();
      }
    } finally {
      setActionLoading((prev) => ({ ...prev, [patientId]: null }));
    }
  };

  // Handle Reject Connection Request
  const handleRejectRequest = async (patient) => {
    const patientId = patient._id;
    const patientName = patient.firstName || patient.name || "Patient";
    const phone = patient.phone;

    if (!phone) {
      notify.error("Validation error", "Patient phone number is missing.");
      return;
    }

    setActionLoading((prev) => ({ ...prev, [patientId]: "reject" }));
    try {
      const res = await api.post("/hospitals/reject-link", { phone });
      if (res.data?.success) {
        // Remove pending card immediately from view
        setDashboard((prev) => ({
          ...prev,
          patients: prev.patients.filter((p) => p._id !== patientId),
        }));

        notify.info("Connection rejected", `Connection request from ${patientName} rejected.`);

        // Notify Header & refresh dashboard in background
        window.dispatchEvent(new Event("hospital_link_updated"));
        fetchDashboardData();
      } else {
        notify.error("Action failed", res.data?.message || "Failed to reject connection.");
      }
    } catch (err) {
      const { title, description } = normalizeApiError(err, "Failed to reject connection");
      notify.error(title, description);
      if (err?.response?.status === 400 || err?.response?.status === 404) {
        fetchDashboardData();
      }
    } finally {
      setActionLoading((prev) => ({ ...prev, [patientId]: null }));
    }
  };

  // Super Admin subscription & patient joining analytics
  const isPatientPremium = useCallback((p) => {
    return (
      (p?.subscription || "").toLowerCase() === "premium" ||
      (p?.subscriptionDetails?.plan || "").toLowerCase() === "premium" ||
      p?.subscriptionDetails?.isPremium === true
    );
  }, []);

  const superAdminStats = useMemo(() => {
    const PREMIUM_PRICE_INR = 199;
    const activePatients = (dashboard.patients || []).filter((p) => !p.otpCode);
    const premiumPatients = activePatients.filter(isPatientPremium);
    const basicPatients = activePatients.filter((p) => !isPatientPremium(p));

    const trialCount = premiumPatients.filter(
      (p) => (p.subscriptionDetails?.status || "").toLowerCase() === "trial"
    ).length;
    const adminGrantedCount = premiumPatients.filter(
      (p) =>
        (p.subscriptionDetails?.status || "").toLowerCase() !== "trial" &&
        p.subscriptionDetails?.grantType === "admin_grant"
    ).length;
    const paidCount = Math.max(0, premiumPatients.length - trialCount - adminGrantedCount);

    const loggedRazorpayTotal = activePatients.reduce(
      (sum, p) => sum + (Number(p.subscriptionDetails?.totalAmountPaid) || 0),
      0
    );
    const activePlanValue = premiumPatients.length * PREMIUM_PRICE_INR;
    const totalAccumulatedPrice = Math.max(loggedRazorpayTotal, activePlanValue);
    const premiumPercentage =
      activePatients.length > 0
        ? Math.round((premiumPatients.length / activePatients.length) * 100)
        : 0;

    return {
      totalHospitals: (dashboard.hospitals || []).length,
      totalPatients: activePatients.length,
      premiumCount: premiumPatients.length,
      basicCount: basicPatients.length,
      paidCount,
      trialCount,
      adminGrantedCount,
      loggedRazorpayTotal,
      totalAccumulatedPrice,
      premiumPercentage,
      pricePerMember: PREMIUM_PRICE_INR,
    };
  }, [dashboard.patients, dashboard.hospitals, isPatientPremium]);

  const joiningBarData = useMemo(() => {
    const activePatients = (dashboard.patients || []).filter((p) => !p.otpCode);
    const churnEvents = dashboard.churnEvents || [];
    const now = new Date();

    if (joiningRange === "7d") {
      const buckets = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() - i);
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        buckets.push({
          key,
          label: d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }),
          basic: 0,
          premium: 0,
          left: 0,
        });
      }
      const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
      activePatients.forEach((p) => {
        if (!p.createdAt) return;
        const d = new Date(p.createdAt);
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        if (map[key]) {
          if (isPatientPremium(p)) map[key].premium += 1;
          else map[key].basic += 1;
        }
        if ((p.accountStatus || "").toLowerCase() === "disabled" && p.updatedAt) {
          const ld = new Date(p.updatedAt);
          const lKey = `${ld.getFullYear()}-${ld.getMonth()}-${ld.getDate()}`;
          if (map[lKey]) map[lKey].left += 1;
        }
      });
      churnEvents.forEach((ev) => {
        if (!ev.leftAt) return;
        const d = new Date(ev.leftAt);
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        if (map[key]) map[key].left += 1;
      });
      return buckets;
    }

    // Default: Last 6 months
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      buckets.push({
        key,
        label: d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
        basic: 0,
        premium: 0,
        left: 0,
      });
    }
    const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
    activePatients.forEach((p) => {
      if (!p.createdAt) return;
      const d = new Date(p.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (map[key]) {
        if (isPatientPremium(p)) map[key].premium += 1;
        else map[key].basic += 1;
      }
      if ((p.accountStatus || "").toLowerCase() === "disabled" && p.updatedAt) {
        const ld = new Date(p.updatedAt);
        const lKey = `${ld.getFullYear()}-${ld.getMonth()}`;
        if (map[lKey]) map[lKey].left += 1;
      }
    });
    churnEvents.forEach((ev) => {
      if (!ev.leftAt) return;
      const d = new Date(ev.leftAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (map[key]) map[key].left += 1;
    });
    return buckets;
  }, [dashboard.patients, dashboard.churnEvents, joiningRange, isPatientPremium]);

  // JOINING & CHURN BAR CHART TOOLTIP
  const JoiningTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const basicVal = payload.find((p) => p.dataKey === "basic")?.value || 0;
      const premiumVal = payload.find((p) => p.dataKey === "premium")?.value || 0;
      const leftVal = payload.find((p) => p.dataKey === "left")?.value || 0;
      const net = basicVal + premiumVal - leftVal;
      return (
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-xl px-4 py-3 shadow-xl shadow-slate-900/10">
          <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider mb-1.5">
            {label}
          </p>
          <div className="space-y-1 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" />
                Premium Joined
              </span>
              <span className="font-bold text-slate-900">{premiumVal}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#2563EB]" />
                Basic Joined
              </span>
              <span className="font-bold text-slate-900">{basicVal}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444]" />
                Patients Left
              </span>
              <span className="font-bold text-red-600">{leftVal}</span>
            </div>
            <div className="pt-1 mt-1 border-t border-slate-100 flex items-center justify-between gap-4">
              <span className="text-slate-500 font-semibold">Net Growth</span>
              <span className={`font-bold ${net >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                {net >= 0 ? `+${net}` : net}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // PREMIUM TOOLTIP
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-xl px-4 py-3 shadow-xl shadow-slate-900/10">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-1">
            {label}
          </p>
          <p className="text-lg font-bold text-[#0F172A]">
            {payload[0].value}%
          </p>
          <p className="text-xs text-[#10B981] font-medium mt-0.5">
            Adherence Rate
          </p>
        </div>
      );
    }
    return null;
  };



  if (dashboard.loading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="h-8 sm:h-10 w-48 sm:w-56 bg-slate-200 rounded-xl animate-pulse mb-2.5" />
            <div className="h-4 sm:h-5 w-64 sm:w-80 bg-slate-200 rounded-lg animate-pulse" />
          </div>
        </div>

        {/* KPI Skeleton */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 ${isSuperAdmin ? "lg:grid-cols-3 gap-5 sm:gap-6" : "lg:grid-cols-4 gap-4 sm:gap-5"}`}>
          {(isSuperAdmin ? [1, 2, 3] : [1, 2, 3, 4]).map((i) => (
            <div
              key={i}
              className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-100 shadow-xs"
            >
              <div className="flex items-center justify-between mb-4 sm:mb-5">
                <div className="h-3 w-20 bg-slate-200 rounded animate-pulse" />
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-slate-200 animate-pulse" />
              </div>
              <div className="h-8 sm:h-10 w-16 bg-slate-200 rounded-xl animate-pulse mb-2" />
              <div className="h-4 w-28 bg-slate-200 rounded animate-pulse" />
            </div>
          ))}
        </div>

        {/* Chart + Alerts Skeleton */}
        <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-5">
          <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-6 shadow-xs">
            <div className="h-6 w-40 bg-slate-200 rounded-lg animate-pulse mb-2" />
            <div className="h-4 w-32 bg-slate-200 rounded animate-pulse mb-6" />
            <div className="h-[260px] sm:h-[320px] bg-slate-100 rounded-2xl animate-pulse" />
          </div>
          <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-6 shadow-xs">
            <div className="h-6 w-32 bg-slate-200 rounded-lg animate-pulse mb-6" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4 mb-4">
                <div className="w-10 h-10 rounded-xl bg-slate-200 animate-pulse flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="h-4 w-32 bg-slate-200 rounded animate-pulse mb-2" />
                  <div className="h-3 w-24 bg-slate-200 rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const totalPatients = (dashboard.patients || []).filter(
    (p) => p.role === "patient" && !p.otpCode
  ).length;

  const totalMedications = Array.isArray(dashboard.medications)
    ? dashboard.medications.length
    : 0;

  const totalToday =
    dashboard?.adherence?.totalDoses || 0;

  const completedToday =
    dashboard?.adherence?.takenDoses || 0;

  const todayPercentage =
    dashboard?.adherence?.weeklyAdherence || 0;

  const missedMedications =
    dashboard?.adherence?.missedDoses || 0;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/60 shadow-xs">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/[0.04] via-transparent to-[#10B981]/[0.04]" />
        <div className="absolute top-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-[#2563EB]/[0.06] rounded-full blur-3xl -translate-y-1/2 translate-x-1/4 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 sm:w-64 h-48 sm:h-64 bg-[#10B981]/[0.06] rounded-full blur-3xl translate-y-1/2 -translate-x-1/4 pointer-events-none" />

        <div className="relative px-5 sm:px-8 py-5 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
          <div>
            <div className="flex items-center gap-2.5 mb-2 sm:mb-2.5">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#2563EB]/10 flex items-center justify-center flex-shrink-0">
                <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5 text-[#2563EB]" />
              </div>
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#64748B]">
                {isSuperAdmin ? "Super Admin · Platform Overview" : "Healthcare Admin"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F172A] tracking-tight">
              Medikto Dashboard
            </h1>
            <p className="text-[#64748B] mt-1.5 text-xs sm:text-sm lg:text-base max-w-lg leading-relaxed">
              {isSuperAdmin
                ? "Track partner hospitals, patient growth, and Premium subscription revenue across Medikto."
                : "Monitor patients, medications and adherence analytics across your entire practice."}
            </p>
          </div>
        </div>
      </section>

      {/* PENDING CONNECTION REQUESTS SECTION */}
      {pendingRequests.length > 0 && (
        <section className="mb-8 animate-in fade-in slide-in-from-top-3 duration-300">
          <div className="bg-gradient-to-r from-amber-500/[0.08] via-blue-500/[0.04] to-emerald-500/[0.06] border border-amber-200/80 rounded-3xl p-6 sm:p-7 shadow-sm">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-amber-200/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-300/50 flex items-center justify-center text-amber-700">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
                      Pending Connection Requests
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-white shadow-sm shadow-amber-500/20">
                      {pendingRequests.length} {pendingRequests.length === 1 ? "Request" : "Requests"}
                    </span>
                  </div>
                  <p className="text-sm text-[#64748B] mt-0.5">
                    Review patient connection requests that require your approval.
                  </p>
                </div>
              </div>
            </div>

            {/* Request Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {pendingRequests.map((patient) => {
                const patientName = patient.firstName || patient.name || "Patient";
                const isAccepting = actionLoading[patient._id] === "accept";
                const isRejecting = actionLoading[patient._id] === "reject";
                const isBusy = Boolean(actionLoading[patient._id]);
                const initials = patientName.charAt(0).toUpperCase();

                return (
                  <div
                    key={patient._id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:border-amber-300/80 transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      {/* Top: Avatar, Name, Time */}
                      <div className="flex items-start justify-between gap-3 mb-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          {patient.profilePic ? (
                            <img
                              src={patient.profilePic}
                              alt={patientName}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-bold text-lg flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-500/20">
                              {initials}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-[#0F172A] truncate">
                              {patientName}
                            </h3>
                            <div className="flex items-center gap-1.5 text-xs text-[#64748B] mt-0.5">
                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-medium">{patient.phone || "No phone"}</span>
                            </div>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 flex-shrink-0">
                          <Clock className="w-3 h-3 text-amber-500" />
                          {formatRelativeTime(patient.linkCreatedAt || patient.createdAt)}
                        </span>
                      </div>

                      {/* Request summary text */}
                      <p className="text-xs text-[#64748B] mb-3 leading-relaxed">
                        <span className="font-semibold text-[#0F172A]">{patientName}</span> is requesting to connect with your hospital.
                      </p>

                      {/* Verification / OTP Code */}
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB]">
                            <KeyRound className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-xs font-semibold text-slate-600">
                            Verification Code
                          </span>
                        </div>
                        <span className="font-mono text-base font-bold tracking-[0.2em] text-[#0F172A] bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-2xs">
                          {patient.otpCode}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2.5 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleRejectRequest(patient)}
                        disabled={isBusy}
                        className="flex-1 h-10 px-4 rounded-xl border border-red-200 bg-white text-red-600 text-xs sm:text-sm font-semibold hover:bg-red-50 hover:border-red-300 transition-all duration-150 disabled:opacity-50 flex items-center justify-center gap-1.5 active:scale-[0.98]"
                      >
                        {isRejecting ? (
                          <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                        ) : (
                          <>
                            <X className="w-4 h-4" />
                            Reject
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAcceptRequest(patient)}
                        disabled={isBusy}
                        className="flex-1 h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#2563EB]/25 hover:shadow-md transition-all duration-150 disabled:opacity-60 flex items-center justify-center gap-1.5 active:scale-[0.98]"
                      >
                        {isAccepting ? (
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            Accept
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* KPI CARDS */}
      <section className={`grid grid-cols-1 sm:grid-cols-2 ${isSuperAdmin ? "lg:grid-cols-3 gap-5 sm:gap-6" : "xl:grid-cols-4 gap-5"} mb-8`}>
        {/* PATIENTS */}
        <div className="group relative bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm hover:shadow-lg hover:shadow-[#2563EB]/[0.08] transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="relative">
            <div className="flex items-center justify-between mb-5">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#64748B]">
                Patients
              </span>
              <div className="w-12 h-12 rounded-2xl bg-[#2563EB]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Users className="w-6 h-6 text-[#2563EB]" />
              </div>
            </div>
            <h2 className="text-4xl font-bold text-[#0F172A] tracking-tight">
              {totalPatients}
            </h2>
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <div className="flex items-center gap-1 text-emerald-600 text-sm font-semibold bg-emerald-50 px-2 py-1 rounded-lg">
                <TrendingUp className="w-3.5 h-3.5" />
                Active
              </div>
              <span className="text-[#64748B] text-sm">
                {isSuperAdmin
                  ? `${superAdminStats.premiumCount} Premium · ${superAdminStats.basicCount} Basic`
                  : "Total registered"}
              </span>
            </div>
          </div>
        </div>

        {/* HOSPITALS (Super Admin) OR MEDICATIONS (Hospital Admin) */}
        {isSuperAdmin ? (
          <div className="group relative bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm hover:shadow-lg hover:shadow-[#10B981]/[0.08] transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#10B981]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#64748B]">
                  Hospitals
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#10B981]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Building2 className="w-6 h-6 text-[#10B981]" />
                </div>
              </div>
              <h2 className="text-4xl font-bold text-[#0F172A] tracking-tight">
                {superAdminStats.totalHospitals}
              </h2>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-1 text-emerald-600 text-sm font-semibold bg-emerald-50 px-2 py-1 rounded-lg">
                  <Shield className="w-3.5 h-3.5" />
                  Partnered
                </div>
                <span className="text-[#64748B] text-sm">
                  Registered hospitals
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="group relative bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm hover:shadow-lg hover:shadow-[#10B981]/[0.08] transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#10B981]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#64748B]">
                  Medications
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#10B981]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Pill className="w-6 h-6 text-[#10B981]" />
                </div>
              </div>
              <h2 className="text-4xl font-bold text-[#0F172A] tracking-tight">
                {totalMedications}
              </h2>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-1 text-emerald-600 text-sm font-semibold bg-emerald-50 px-2 py-1 rounded-lg">
                  <Shield className="w-3.5 h-3.5" />
                  Tracked
                </div>
                <span className="text-[#64748B] text-sm">
                  Active prescriptions
                </span>
              </div>
            </div>
          </div>
        )}

        {/* PREMIUM PLAN & REVENUE KPI (Super Admin only) */}
        {isSuperAdmin && (
          <div className="group relative bg-white rounded-3xl p-6 border border-amber-200/70 shadow-sm hover:shadow-lg hover:shadow-amber-500/[0.10] transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#64748B]">
                  Premium Plan
                </span>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Crown className="w-6 h-6 text-amber-500" />
                </div>
              </div>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h2 className="text-4xl font-bold text-[#0F172A] tracking-tight">
                  ₹{superAdminStats.totalAccumulatedPrice.toLocaleString("en-IN")}
                </h2>
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-lg">
                  {superAdminStats.premiumCount} {superAdminStats.premiumCount === 1 ? "Member" : "Members"}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="text-[#64748B] text-xs font-medium">
                  {superAdminStats.premiumPercentage}% conversion
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ADHERENCE (Hidden for Super Admin) */}
        {!isSuperAdmin && (
          <div className="group relative bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm hover:shadow-lg hover:shadow-[#2563EB]/[0.08] transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#64748B]">
                  Adherence
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#2563EB]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <Clock className="w-6 h-6 text-[#2563EB]" />
                </div>
              </div>
              <h2 className="text-4xl font-bold text-[#0F172A] tracking-tight">
                {todayPercentage}%
              </h2>
              <div className="mt-4">
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    style={{ width: `${todayPercentage}%` }}
                    className="h-full bg-gradient-to-r from-[#2563EB] to-[#3B82F6] rounded-full transition-all duration-700 ease-out"
                  />
                </div>
                <p className="text-[#64748B] text-sm mt-2 font-medium">
                  {completedToday} of {totalToday} doses taken
                </p>
              </div>
            </div>
          </div>
        )}

        {/* MISSED DOSES (Hidden for Super Admin) */}
        {!isSuperAdmin && (
          <div className="group relative bg-white rounded-3xl p-6 border border-red-100/60 shadow-sm hover:shadow-lg hover:shadow-[#EF4444]/[0.08] transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#EF4444]/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="relative">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#64748B]">
                  Missed Doses
                </span>
                <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <AlertTriangle className="w-6 h-6 text-[#EF4444]" />
                </div>
              </div>
              <h2 className="text-4xl font-bold text-[#EF4444] tracking-tight">
                {missedMedications}
              </h2>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-1 text-red-600 text-sm font-semibold bg-red-50 px-2 py-1 rounded-lg">
                  <TrendingDown className="w-3.5 h-3.5" />
                  Alert
                </div>
                <span className="text-[#64748B] text-sm">
                  Requires attention
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* CHART + RIGHT PANEL */}
      <section className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-5 mb-8">
        {/* CHART: Super Admin sees Patients Joining (Basic vs Premium) BarChart; Hospital Admin sees Medication Adherence */}
        {isSuperAdmin ? (
          <div className="group relative bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="relative">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-[#2563EB]" />
                    Patients Joined vs. Left
                  </h3>
                  <p className="text-sm text-[#64748B] mt-1">
                    New registrations (Basic &amp; Premium) compared with patients leaving
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="inline-flex rounded-xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setJoiningRange("6m")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        joiningRange === "6m"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      6 Months
                    </button>
                    <button
                      type="button"
                      onClick={() => setJoiningRange("7d")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        joiningRange === "7d"
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      7 Days
                    </button>
                  </div>
                </div>
              </div>

              <div className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={joiningBarData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }} barGap={6}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }}
                      dy={8}
                    />
                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }}
                    />
                    <Tooltip content={<JoiningTooltip />} cursor={{ fill: "#F8FAFC" }} />
                    <Legend
                      iconType="circle"
                      wrapperStyle={{ paddingTop: "12px", fontSize: "12px", fontWeight: 600 }}
                    />
                    <Bar
                      dataKey="basic"
                      name="Basic Joined"
                      fill="#2563EB"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={26}
                    />
                    <Bar
                      dataKey="premium"
                      name="Premium Joined"
                      fill="#F59E0B"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={26}
                    />
                    <Bar
                      dataKey="left"
                      name="Patients Left"
                      fill="#EF4444"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={26}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="group relative bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/[0.02] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                    <Activity className="w-5 h-5 text-[#2563EB]" />
                    Medication Adherence
                  </h3>
                  <p className="text-sm text-[#64748B] mt-1">
                    Weekly analytics overview across all patients
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#2563EB]/5 text-[#2563EB] text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    {todayPercentage}% Avg
                  </div>
                  <button className="px-4 h-9 rounded-xl bg-slate-100 text-sm font-medium text-[#64748B] hover:bg-slate-200 transition-colors duration-200 flex items-center gap-1.5">
                    Weekly
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorStroke" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#2563EB" />
                        <stop offset="100%" stopColor="#3B82F6" />
                      </linearGradient>
                    </defs>

                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }}
                      dy={10}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }}
                      domain={[60, 100]}
                      dx={-5}
                    />

                    <Tooltip content={<CustomTooltip />} />

                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="url(#colorStroke)"
                      strokeWidth={3}
                      fill="url(#colorValue)"
                      animationDuration={1500}
                      animationEasing="ease-in-out"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* RIGHT PANEL: Super Admin sees Premium Plan & Revenue; Hospital Admin sees Critical Alerts */}
        {isSuperAdmin ? (
          <div className="group relative bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-[#0F172A] flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-500" />
                  Premium Plan Summary
                </h3>
              </div>

              {/* Accumulated Revenue Box */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 via-amber-50/60 to-orange-50/50 border border-amber-200/70 mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-800/80 mb-1">
                  Total Accumulated Price
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    ₹{superAdminStats.totalAccumulatedPrice.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Plan Split Bar */}
              <div className="mb-5">
                <div className="flex items-center justify-between text-xs font-semibold mb-2">
                  <span className="text-amber-700 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Premium ({superAdminStats.premiumCount})
                  </span>
                  <span className="text-blue-700 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                    Basic ({superAdminStats.basicCount})
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-blue-100 overflow-hidden flex">
                  <div
                    style={{ width: `${superAdminStats.premiumPercentage}%` }}
                    className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-700"
                  />
                  <div
                    style={{ width: `${100 - superAdminStats.premiumPercentage}%` }}
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-700"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5 text-right">
                  {superAdminStats.premiumPercentage}% Premium · {100 - superAdminStats.premiumPercentage}% Basic
                </p>
              </div>
            </div>

            {/* Premium Source Breakdown */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100">
              <div className="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
                <p className="text-base font-bold text-slate-900">{superAdminStats.paidCount}</p>
                <p className="text-[11px] text-slate-500 font-medium">Paid</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
                <p className="text-base font-bold text-slate-900">{superAdminStats.trialCount}</p>
                <p className="text-[11px] text-slate-500 font-medium">3-Mo Trial</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
                <p className="text-base font-bold text-slate-900">{superAdminStats.adminGrantedCount}</p>
                <p className="text-[11px] text-slate-500 font-medium">Admin Grant</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="group relative bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#EF4444]/[0.02] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-[#0F172A] flex items-center gap-2">
                  <BellRing className="w-5 h-5 text-[#EF4444]" />
                  Critical Alerts
                </h3>
                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[#EF4444] animate-pulse" />
                </div>
              </div>

              <div className="space-y-3">
                {Array.isArray(dashboard.patients) && dashboard.patients.length > 0 ? (
                  dashboard.patients.slice(0, 3).map((patient, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-2xl bg-red-50/60 border border-red-100/60 flex gap-4 hover:bg-red-50 hover:border-red-200 hover:shadow-sm transition-all duration-200 cursor-pointer group/alert"
                    >
                      <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-[#EF4444] shadow-sm flex-shrink-0 group-hover/alert:scale-105 transition-transform duration-200">
                        {index === 0 && <Activity className="w-5 h-5" />}
                        {index === 1 && <Droplets className="w-5 h-5" />}
                        {index === 2 && <Heart className="w-5 h-5" />}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-[#0F172A] text-sm truncate">
                          {patient.firstName || "Patient"}
                        </h4>
                        <p className="text-xs text-[#64748B] mt-1">
                          {patient.phone}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-100 px-2 py-0.5 rounded-md">
                            URGENT
                          </span>
                          <span className="text-[10px] text-[#94A3B8]">
                            2 min ago
                          </span>
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-300 self-center group-hover/alert:text-[#EF4444] transition-colors duration-200 flex-shrink-0" />
                    </div>
                  ))
                ) : (
                  <div className="py-10 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-7 h-7 text-emerald-500" />
                    </div>
                    <p className="text-sm font-semibold text-[#0F172A]">No Critical Alerts</p>
                    <p className="text-xs text-[#64748B] mt-1">All vitals within normal range</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* BOTTOM */}
      <section className={`grid grid-cols-1 ${isSuperAdmin ? "" : "md:grid-cols-2 xl:grid-cols-3"} gap-5`}>
        {/* REPORTS (Hidden for Super Admin) */}
        {!isSuperAdmin && (
          <div className="group relative bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/[0.02] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-[#0F172A] flex items-center gap-2">
                  <FileBarChart className="w-5 h-5 text-[#2563EB]" />
                  Pending Reports
                </h3>
                <span className="text-xs font-semibold text-[#64748B] bg-slate-100 px-2.5 py-1 rounded-lg">
                  {Array.isArray(dashboard.reports) ? dashboard.reports.length : 0} Total
                </span>
              </div>

              <div className="space-y-4">
                {Array.isArray(dashboard.reports) && dashboard.reports.length > 0 ? (
                  dashboard.reports.slice(0, 3).map((report, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F8FAFC] transition-all duration-200 cursor-pointer group/report"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#EF4444] mt-2 flex-shrink-0" />
                        <div className="min-w-0">
                          <h4 className="font-semibold text-[#0F172A] text-sm truncate">
                            {report?.title || "Medical Report"}
                          </h4>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {report?.type || "Pending Review"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                          Pending
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-300 group-hover/report:text-[#2563EB] group-hover/report:translate-x-0.5 transition-all duration-200" />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                      <Inbox className="w-6 h-6 text-[#94A3B8]" />
                    </div>
                    <p className="text-sm text-[#64748B]">No pending reports</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* COMPLIANCE (Hidden for Super Admin) */}
        {!isSuperAdmin && (
          <div className="group relative bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#10B981]/[0.02] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="relative flex flex-col items-center justify-center py-4">
              <h3 className="font-bold text-[#0F172A] mb-6 flex items-center gap-2 self-start">
                <Zap className="w-5 h-5 text-[#10B981]" />
                Daily Compliance
              </h3>

              <div className="relative w-44 h-44">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="url(#complianceGradient)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${todayPercentage * 2.64} 264`}
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="complianceGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-[#0F172A]">{todayPercentage}%</span>
                  <span className="text-xs text-[#64748B] font-medium mt-1">Adherence</span>
                </div>
              </div>

              <p className="text-[#64748B] text-sm text-center mt-6 leading-relaxed">
                Daily medication adherence rate across all active patients
              </p>

              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#2563EB]" />
                  <span className="text-xs text-[#64748B]">Taken</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-200" />
                  <span className="text-xs text-[#64748B]">Pending</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RECENT PATIENTS */}
        <div className="group relative bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/[0.02] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-[#0F172A] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#2563EB]" />
                Recent Patients
              </h3>
              <span className="text-xs font-semibold text-[#64748B] bg-slate-100 px-2.5 py-1 rounded-lg">
                {(dashboard.patients || []).filter((p) => !p.otpCode).length} Active
              </span>
            </div>

            <div className={isSuperAdmin ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" : "space-y-4"}>
              {Array.isArray(dashboard.patients) &&
              dashboard.patients.filter((p) => !p.otpCode).length > 0 ? (
                dashboard.patients
                  .filter((p) => !p.otpCode)
                  .slice(0, isSuperAdmin ? 6 : 3)
                  .map((patient, index) => {
                    const premium = isPatientPremium(patient);
                    return (
                      <div
                        key={patient._id || index}
                        className="flex items-center justify-between p-3 rounded-xl border border-transparent hover:border-slate-100 hover:bg-[#F8FAFC] transition-all duration-200 cursor-pointer group/patient"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative flex-shrink-0">
                            {patient.profilePic ? (
                              <img
                                src={patient.profilePic}
                                className="w-11 h-11 rounded-xl object-cover ring-2 ring-white shadow-sm group-hover/patient:ring-[#2563EB]/20 transition-all duration-200"
                                alt=""
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 font-bold text-sm flex items-center justify-center ring-2 ring-white shadow-sm">
                                {(patient?.firstName || "P").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#10B981] border-2 border-white" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-semibold text-[#0F172A] text-sm truncate">
                              {patient?.firstName || "Patient"}
                            </h4>
                            <p className="text-xs text-[#64748B] truncate">
                              {patient?.phone || "Medication Checkup"}
                            </p>
                          </div>
                        </div>

                        {isSuperAdmin ? (
                          <span
                            className={`px-2.5 py-1 rounded-xl text-xs font-semibold border flex-shrink-0 inline-flex items-center gap-1 ${
                              premium
                                ? "bg-amber-50 text-amber-700 border-amber-200/70"
                                : "bg-blue-50 text-blue-700 border-blue-200/70"
                            }`}
                          >
                            {premium && <Crown className="w-3 h-3 text-amber-500" />}
                            {premium ? "Premium" : "Basic"}
                          </span>
                        ) : (
                          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100/60 flex-shrink-0">
                            Active
                          </span>
                        )}
                      </div>
                    );
                  })
              ) : (
                <div className="py-8 text-center col-span-full">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-[#94A3B8]" />
                  </div>
                  <p className="text-sm text-[#64748B]">No recent patients</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
