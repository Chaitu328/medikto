import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthRole } from "../Utils/authStorage";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  Users,
  Activity,
  Crown,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Loader2,
  UserCircle,
  ChevronDown,
  Phone,
  Mail,
  Calendar,
  Eye,
  CheckCircle2,
  ShieldCheck,
  HeartPulse,
  Droplets,
  Ruler,
  Weight,
  Building2,
  Sparkles,
  ExternalLink,
  Pill,
  FileText,
  FileBarChart,
} from "lucide-react";
import api from "../Api/axios";
import { notify } from "../Components/Notification";
import { normalizeApiError } from "../Utils/apiErrorHandler";

export default function Patients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subscriptionFilter, setSubscriptionFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // PATIENT DETAILS DRAWER STATE
  const [selectedPatientForDetail, setSelectedPatientForDetail] = useState(null);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);

  // HOSPITAL LINK MODAL STATE
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [hospitalLinkModalOpen, setHospitalLinkModalOpen] = useState(false);
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState("");
  const [replaceHospitalMode, setReplaceHospitalMode] = useState(false);
  const [otpPhone, setOtpPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpSuccess, setOtpSuccess] = useState(false);
  const [otpError, setOtpError] = useState("");

  const role = (getAuthRole() || "").toLowerCase();
  const isGuardian = role === "guardian";
  const isAdmin = role === "admin";
  const isSuperAdmin = role === "superadmin";

  useEffect(() => {
    fetchPatients();
    if (isSuperAdmin) {
      fetchHospitals();
    }
  }, []);

  const fetchHospitals = async () => {
    try {
      const response = await api.get("/hospitals");
      const list = Array.isArray(response?.data?.hospitals)
        ? response.data.hospitals
        : Array.isArray(response?.data)
        ? response.data
        : [];
      setHospitals(list);
    } catch (err) {
      console.log("FETCH HOSPITALS ERROR:", err);
    }
  };

  // FETCH PATIENTS
  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await api.get("/users");
      const patientData = Array.isArray(response?.data?.users)
        ? response.data.users
        : Array.isArray(response?.data)
        ? response.data
        : [];
      setPatients(patientData);
    } catch (error) {
      console.log("FETCH ERROR:", error);
      const { title, description } = normalizeApiError(error, "Unable to load patients");
      notify.error(title, description);
    } finally {
      setLoading(false);
    }
  };

  const formatPhone10 = (rawPhone) => {
    if (!rawPhone) return "N/A";
    const digits = String(rawPhone).replace(/\D/g, "");
    if (digits.length > 10) return digits.slice(-10);
    return digits || "N/A";
  };

  const getNormalizedPlan = (patient) => {
    const isPrem =
      (patient?.subscription || "").toLowerCase() === "premium" ||
      (patient?.subscriptionDetails?.plan || "").toLowerCase() === "premium" ||
      patient?.subscriptionDetails?.isPremium === true;
    return isPrem ? "premium" : "basic";
  };

  const getComplianceStatus = (patient) => {
    const adherence = Number(patient?.adherence) || 0;
    if (adherence >= 80) return "High";
    if (adherence >= 50) return "Medium";
    return "Low";
  };

  // FILTERED PATIENTS
  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      if (patient.role !== "patient" && patient.role !== "user") return false;

      // SEARCH
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (patient?.firstName || "").toLowerCase().includes(q) ||
        (patient?.name || "").toLowerCase().includes(q) ||
        (patient?.email || "").toLowerCase().includes(q) ||
        (patient?.phone || "").toLowerCase().includes(q) ||
        formatPhone10(patient?.phone).includes(q);

      // SUBSCRIPTION (2 tiers: basic & premium)
      const normalizedPlan = getNormalizedPlan(patient);
      const selectedPlan = subscriptionFilter.toLowerCase();
      const matchesSubscription =
        subscriptionFilter === "All" || normalizedPlan === selectedPlan;

      // COMPLIANCE
      const compliance = getComplianceStatus(patient);
      const matchesStatus =
        statusFilter === "All" || compliance === statusFilter;

      return matchesSearch && matchesSubscription && matchesStatus;
    });
  }, [patients, search, subscriptionFilter, statusFilter]);

  // PAGINATION
  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / itemsPerPage));
  const paginatedPatients = filteredPatients.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, subscriptionFilter, statusFilter]);

  // STATS
  const patientList = patients.filter((p) => p.role === "patient");
  const totalPatients = patientList.length;
  const premiumPatients = patientList.filter(
    (p) => (p?.subscription || "").toLowerCase() === "premium"
  ).length;
  const highCompliance = patientList.filter(
    (p) => getComplianceStatus(p) === "High"
  ).length;
  const pendingReviews = patientList.filter(
    (p) => getComplianceStatus(p) === "Low"
  ).length;
  const compliancePercent =
    totalPatients > 0
      ? Math.round((highCompliance / totalPatients) * 100)
      : 0;

  // HOSPITAL LINK MODAL HANDLERS
  const openHospitalLinkModal = (patient, replaceMode = false) => {
    setSelectedPatient(patient);
    setReplaceHospitalMode(Boolean(replaceMode));
    const currentHospId =
      patient?.hospitals?.[0]?._id ||
      patient?.hospitals?.[0] ||
      patient?.hospital?._id ||
      patient?.hospital ||
      "";
    if (isSuperAdmin) {
      const defaultHosp =
        replaceMode && hospitals.length > 1
          ? hospitals.find((h) => (h._id || h.id) !== currentHospId) || hospitals[0]
          : hospitals[0];
      setSelectedHospitalId(defaultHosp ? defaultHosp._id || defaultHosp.id : "");
    } else {
      setSelectedHospitalId("");
    }
    setOtpPhone(patient?.phone || "");
    setOtpCode("");
    setOtpSent(false);
    setOtpSuccess(false);
    setOtpError("");
    setHospitalLinkModalOpen(true);
  };

  const closeHospitalLinkModal = () => {
    setHospitalLinkModalOpen(false);
    setSelectedPatient(null);
    setSelectedHospitalId("");
    setReplaceHospitalMode(false);
    setOtpPhone("");
    setOtpCode("");
    setOtpSent(false);
    setOtpSuccess(false);
    setOtpError("");
  };

  const sendLinkOTP = async () => {
    if (!otpPhone) {
      setOtpError("Phone number is required");
      return;
    }
    if (isSuperAdmin && !selectedHospitalId) {
      setOtpError("Please select a hospital from the dropdown");
      return;
    }
    try {
      setOtpLoading(true);
      setOtpError("");
      const payload = { phone: otpPhone };
      if (isSuperAdmin) {
        payload.hospitalId = selectedHospitalId;
        payload.replaceExisting = replaceHospitalMode;
      }
      const response = await api.post("/hospitals/send-link-otp", payload);
      if (response.data.success) {
        setOtpSent(true);
        notify.success("OTP Sent", response.data.message || "Verification code dispatched to patient.");
      } else {
        const msg = response.data.message || "Failed to dispatch verification code.";
        setOtpError(msg);
        notify.error("Failed to send OTP", msg);
      }
    } catch (err) {
      const { title, description } = normalizeApiError(err, "Failed to send code");
      setOtpError(description);
      notify.error(title, description);
    } finally {
      setOtpLoading(false);
    }
  };

  const verifyLinkOTP = async () => {
    if (!otpCode || otpCode.length < 4) {
      setOtpError("Please enter the 6-digit authorization code");
      return;
    }
    if (isSuperAdmin && !selectedHospitalId) {
      setOtpError("Please select a hospital from the dropdown");
      return;
    }
    try {
      setOtpLoading(true);
      setOtpError("");
      const payload = { phone: otpPhone, otp: otpCode };
      if (isSuperAdmin) {
        payload.hospitalId = selectedHospitalId;
        payload.replaceExisting = replaceHospitalMode;
      }
      const response = await api.post("/hospitals/verify-link", payload);
      if (response.data.success) {
        setOtpSuccess(true);
        notify.success(
          replaceHospitalMode ? "Hospital changed" : "Patient connected",
          response.data.message || "Hospital linkage successfully authorized."
        );
        fetchPatients();
        setTimeout(() => {
          closeHospitalLinkModal();
        }, 2000);
      } else {
        const msg = response.data.message || "Invalid or expired authorization code.";
        setOtpError(msg);
        notify.error("Verification failed", msg);
      }
    } catch (err) {
      const { title, description } = normalizeApiError(err, "Verification failed");
      setOtpError(description);
      notify.error(title, description);
    } finally {
      setOtpLoading(false);
    }
  };

  const openPatientDetail = (patient) => {
    setSelectedPatientForDetail(patient);
    setDetailDrawerOpen(true);
  };

  const getInitials = (patient) => {
    const name = patient?.firstName || patient?.name || "P";
    return name.charAt(0).toUpperCase();
  };

  // SKELETON LOADING
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 p-8 space-y-8 animate-pulse">
        <div className="h-28 bg-white rounded-3xl border border-slate-200/60 shadow-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-36 bg-white rounded-2xl border border-slate-200/60 shadow-sm" />
          ))}
        </div>
        <div className="h-16 bg-white rounded-2xl border border-slate-200/60 shadow-sm" />
        <div className="h-96 bg-white rounded-2xl border border-slate-200/60 shadow-sm" />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 w-full max-w-full overflow-hidden">
      {/* ── HEADER BANNER ────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl shadow-slate-900/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.18),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.12),transparent_40%)]" />

        <div className="relative px-5 sm:px-8 py-5 sm:py-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" />
                Clinical Practice Directory
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Patient Management
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm lg:text-base mt-1.5 max-w-xl leading-relaxed">
              Monitor connected patients, real-time medication adherence, clinical records, and hospital link status.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl border border-white/15 text-xs font-medium text-slate-200 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{totalPatients} Connected {totalPatients === 1 ? "Patient" : "Patients"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── METRIC STAT CARDS ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {/* Total Patients */}
        <div className="group relative bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl -mr-6 -mt-6 group-hover:bg-blue-500/10 transition-colors" />
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100/80 flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-105 transition-transform">
              <Users className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60">
              <ArrowUpRight className="w-3 h-3" />
              Active
            </span>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Patients
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {totalPatients}
            </span>
            <span className="text-xs text-slate-500 font-medium">on roster</span>
          </div>
        </div>

        {/* Adherence Rate */}
        <div className="group relative bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl -mr-6 -mt-6 group-hover:bg-emerald-500/10 transition-colors" />
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100/80 flex items-center justify-center text-emerald-600 shadow-sm group-hover:scale-105 transition-transform">
              <HeartPulse className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              {compliancePercent}% High
            </span>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Avg. Adherence
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {compliancePercent}%
            </span>
            <span className="text-xs text-slate-500 font-medium">overall rate</span>
          </div>
        </div>

        {/* Premium Subs */}
        <div className="group relative bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-violet-500/10 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full blur-2xl -mr-6 -mt-6 group-hover:bg-violet-500/10 transition-colors" />
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-violet-50 border border-violet-100/80 flex items-center justify-center text-violet-600 shadow-sm group-hover:scale-105 transition-transform">
              <Crown className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200/60">
              Premium Tier
            </span>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Premium Care
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {premiumPatients}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              ({totalPatients > 0 ? Math.round((premiumPatients / totalPatients) * 100) : 0}%)
            </span>
          </div>
        </div>

        {/* Pending Reviews */}
        <div className="group relative bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-xl hover:shadow-rose-500/10 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl -mr-6 -mt-6 group-hover:bg-rose-500/10 transition-colors" />
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100/80 flex items-center justify-center text-rose-600 shadow-sm group-hover:scale-105 transition-transform">
              <AlertCircle className="w-6 h-6" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/60">
              Attention
            </span>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pending Reviews
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {pendingReviews}
            </span>
            <span className="text-xs text-slate-500 font-medium">low adherence</span>
          </div>
        </div>
      </div>

      {/* ── SEARCH & FILTER CONTROLS ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 mb-6 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        {/* Search */}
        <div className="flex-1 relative group">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-blue-600 transition-colors" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, or email..."
            className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50/60 pl-11 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200/80 flex items-center justify-center hover:bg-slate-300 transition-colors"
            >
              <X className="w-3.5 h-3.5 text-slate-600" />
            </button>
          )}
        </div>

        {/* Subscription Dropdown */}
        <div className="relative min-w-[170px]">
          <select
            value={subscriptionFilter}
            onChange={(e) => setSubscriptionFilter(e.target.value)}
            className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-slate-50/60 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 cursor-pointer appearance-none transition-all"
          >
            <option value="All">Subscription: All</option>
            <option value="premium">Premium</option>
            <option value="basic">Basic</option>
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>

        {/* Status Dropdown */}
        <div className="relative min-w-[160px]">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-11 px-4 pr-10 rounded-xl border border-slate-200 bg-slate-50/60 text-sm font-medium text-slate-800 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 cursor-pointer appearance-none transition-all"
          >
            <option value="All">Adherence: All</option>
            <option value="High">High (80%+)</option>
            <option value="Medium">Medium (50-79%)</option>
            <option value="Low">Low (&lt;50%)</option>
          </select>
          <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>

        {/* Clear Filter Button */}
        {(search || subscriptionFilter !== "All" || statusFilter !== "All") && (
          <button
            onClick={() => {
              setSearch("");
              setSubscriptionFilter("All");
              setStatusFilter("All");
            }}
            className="h-11 px-4 rounded-xl border border-rose-200 text-rose-600 bg-rose-50/50 hover:bg-rose-100/60 font-semibold text-xs transition-all flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <X className="w-3.5 h-3.5" />
            Reset Filters
          </button>
        )}
      </div>

      {/* ── PATIENTS TABLE ──────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden w-full max-w-full">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[860px]">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-4 px-5">Patient</th>
                <th className="py-4 px-3">Contact</th>
                <th className="py-4 px-3">Plan</th>
                <th className="py-4 px-3">Adherence</th>
                <th className="py-4 px-3">Status</th>
                <th className="py-4 px-3 text-center">Patient Records</th>
                <th className="py-4 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedPatients.length > 0 ? (
                paginatedPatients.map((patient, index) => {
                  const patientName = patient?.firstName || patient?.name || "Patient";
                  const displayPhone = formatPhone10(patient?.phone);
                  const email = patient?.email || "";
                  const subPlan = getNormalizedPlan(patient);
                  const compliance = getComplianceStatus(patient);
                  const isLinked = Array.isArray(patient?.hospitals) && patient.hospitals.length > 0;
                  const adherenceValue = Number(patient?.adherence) || 0;

                  return (
                    <tr
                      key={patient?._id || index}
                      onClick={() => openPatientDetail(patient)}
                      className="hover:bg-blue-50/30 transition-colors group cursor-pointer"
                    >
                      {/* Patient Name + Avatar */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                            {getInitials(patient)}
                          </div>
                          <div className="min-w-0 max-w-[180px]">
                            <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors truncate">
                              {patientName}
                            </h3>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {email || "Medikto Member"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Contact (10-digit mobile number) */}
                      <td className="py-4 px-3">
                        <div className="text-xs font-medium text-slate-700 flex items-center gap-1.5 whitespace-nowrap font-mono">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{displayPhone}</span>
                        </div>
                      </td>

                      {/* Subscription (Basic / Premium) */}
                      <td className="py-4 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                            subPlan === "premium"
                              ? "bg-gradient-to-r from-amber-50 to-amber-100 text-amber-800 border border-amber-300/60 shadow-xs"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {subPlan === "premium" && <Crown className="w-3 h-3 text-amber-600 shrink-0" />}
                          {subPlan === "premium" ? "Premium" : "Basic"}
                        </span>
                      </td>

                      {/* Adherence */}
                      <td className="py-4 px-3">
                        <div className="space-y-1.5 w-24">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span
                              className={
                                compliance === "High"
                                   ? "text-emerald-700"
                                  : compliance === "Medium"
                                  ? "text-amber-700"
                                  : "text-rose-700"
                              }
                            >
                              {compliance === "High" ? "Optimal" : compliance === "Medium" ? "Fair" : "Low"}
                            </span>
                            <span className="text-slate-500">{adherenceValue}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${Math.max(10, adherenceValue || (compliance === "High" ? 85 : compliance === "Medium" ? 55 : 20))}%` }}
                              className={`h-full rounded-full transition-all duration-500 ${
                                compliance === "High"
                                  ? "bg-emerald-500"
                                  : compliance === "Medium"
                                  ? "bg-amber-500"
                                  : "bg-rose-500"
                              }`}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Status / Link */}
                      <td className="py-4 px-3">
                        {isLinked ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            Connected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap">
                            Unlinked
                          </span>
                        )}
                      </td>

                      {/* Patient-Specific Record Actions */}
                      <td className="py-4 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => navigate(`/medications?patientId=${patient._id}`)}
                            title={`View Medications for ${patientName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-all hover:scale-105 shadow-2xs whitespace-nowrap"
                          >
                            <Pill className="w-3.5 h-3.5 text-blue-600" />
                            <span>Meds</span>
                          </button>
                          <button
                            onClick={() => navigate(`/prescriptions?patientId=${patient._id}`)}
                            title={`View Prescriptions for ${patientName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-all hover:scale-105 shadow-2xs whitespace-nowrap"
                          >
                            <FileText className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Rx</span>
                          </button>
                          <button
                            onClick={() => navigate(`/reports?patientId=${patient._id}`)}
                            title={`View Reports for ${patientName}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-purple-200 bg-purple-50/70 hover:bg-purple-100 text-purple-700 text-xs font-semibold transition-all hover:scale-105 shadow-2xs whitespace-nowrap"
                          >
                            <FileBarChart className="w-3.5 h-3.5 text-purple-600" />
                            <span>Reports</span>
                          </button>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => openPatientDetail(patient)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700 text-xs font-semibold transition-all shadow-xs"
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-500" />
                            Profile
                          </button>

                          {!isGuardian && !isLinked && (
                            <button
                              onClick={() => openHospitalLinkModal(patient, false)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all shadow-sm"
                            >
                              Connect
                            </button>
                          )}

                          {isSuperAdmin && isLinked && (
                            <button
                              onClick={() => openHospitalLinkModal(patient, true)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-all shadow-xs"
                            >
                              Change Hospital
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                /* Empty State */
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-1">
                      No Patients Found
                    </h3>
                    <p className="text-slate-500 text-xs max-w-sm mx-auto">
                      No patients match your selected filters. Reset filters or check back later.
                    </p>
                    <button
                      onClick={() => {
                        setSearch("");
                        setSubscriptionFilter("All");
                        setStatusFilter("All");
                      }}
                      className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-all"
                    >
                      Clear All Filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ── FOOTER & PAGINATION ────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/40 gap-4">
          <p className="text-slate-500 text-xs font-medium">
            Showing <span className="text-slate-900 font-bold">{filteredPatients.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to{" "}
            <span className="text-slate-900 font-bold">{Math.min(currentPage * itemsPerPage, filteredPatients.length)}</span> of{" "}
            <span className="text-slate-900 font-bold">{filteredPatients.length}</span> patients
          </p>

          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPage(idx + 1)}
                className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                  currentPage === idx + 1
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {idx + 1}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="w-8 h-8 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── PATIENT DETAIL CLINICAL SLIDE-OVER DRAWER ─────────────────── */}
      {detailDrawerOpen && selectedPatientForDetail && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
            onClick={() => setDetailDrawerOpen(false)}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
            <div className="w-screen max-w-full sm:max-w-md bg-white shadow-2xl flex flex-col">
              {/* Drawer Header */}
              <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                    <UserCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Patient Profile</h2>
                    <p className="text-xs text-slate-500 font-mono">#{selectedPatientForDetail._id?.slice(-6).toUpperCase()}</p>
                  </div>
                </div>
                <button
                  onClick={() => setDetailDrawerOpen(false)}
                  className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Hero Avatar & Name */}
                <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-br from-blue-50/60 via-indigo-50/40 to-slate-50 border border-blue-100/60">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                    {getInitials(selectedPatientForDetail)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {selectedPatientForDetail?.firstName || selectedPatientForDetail?.name || "Patient"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{selectedPatientForDetail?.phone || "No phone"}</p>
                    <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-100 text-blue-800">
                      {selectedPatientForDetail?.subscription || "Free Plan"}
                    </span>
                  </div>
                </div>

                {/* Vitals Grid */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Clinical Biometrics
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                        <Droplets className="w-3.5 h-3.5 text-rose-500" />
                        <span>Blood Group</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">{selectedPatientForDetail?.bloodGroup || "Not recorded"}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                        <span>Age & Gender</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {selectedPatientForDetail?.age ? `${selectedPatientForDetail.age} yrs` : "--"} / {selectedPatientForDetail?.gender || "--"}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                        <Ruler className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Height</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {selectedPatientForDetail?.height ? `${selectedPatientForDetail.height} cm` : "Not recorded"}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                        <Weight className="w-3.5 h-3.5 text-amber-500" />
                        <span>Weight</span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {selectedPatientForDetail?.weight ? `${selectedPatientForDetail.weight} kg` : "Not recorded"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Connection Status */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Hospital Connection
                  </h4>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600 font-medium">Link Status:</span>
                      {selectedPatientForDetail?.hospitals?.length > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> Connected
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-200/70 px-2.5 py-0.5 rounded-full">
                          Unlinked
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-600 font-medium">Account Created:</span>
                      <span className="text-xs font-semibold text-slate-800">
                        {selectedPatientForDetail?.createdAt
                          ? new Date(selectedPatientForDetail.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Patient Records Navigation in Drawer */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Patient Records & Clinical History
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      onClick={() => navigate(`/medications?patientId=${selectedPatientForDetail._id}`)}
                      className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/50 hover:bg-blue-100/70 text-left transition-all group flex flex-col justify-between shadow-2xs hover:scale-102 cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
                        <Pill className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Medications</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Doses & regimens</p>
                      </div>
                    </button>

                    <button
                      onClick={() => navigate(`/prescriptions?patientId=${selectedPatientForDetail._id}`)}
                      className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/70 text-left transition-all group flex flex-col justify-between shadow-2xs hover:scale-102 cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Prescriptions</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Scripts & Rx docs</p>
                      </div>
                    </button>

                    <button
                      onClick={() => navigate(`/reports?patientId=${selectedPatientForDetail._id}`)}
                      className="p-3.5 rounded-xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100/70 text-left transition-all group flex flex-col justify-between shadow-2xs hover:scale-102 cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
                        <FileBarChart className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">Reports</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Lab & diagnostic</p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex gap-3">
                <button
                  onClick={() => setDetailDrawerOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── HOSPITAL LINK MODAL ─────────────────────────────────────── */}
      {!isGuardian && hospitalLinkModalOpen && selectedPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={closeHospitalLinkModal}
          />

          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-[480px] overflow-hidden">
            <div className="px-7 pt-7 pb-5">
              <div className="flex items-center justify-between mb-1.5">
                <h2 className="text-lg font-bold text-slate-900">
                  {replaceHospitalMode ? "Change Patient Hospital" : "Connect Patient with Clinic"}
                </h2>
                <button
                  onClick={closeHospitalLinkModal}
                  className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors"
                >
                  <X className="w-4 h-4 text-slate-600" />
                </button>
              </div>
              <p className="text-xs text-slate-500">
                {replaceHospitalMode
                  ? "Select a new hospital. A 6-digit OTP will be sent directly to the patient's Medikto app to authorize reassignment."
                  : "A 6-digit OTP will be sent directly to the patient's Medikto app to authorize hospital linking."}
              </p>
            </div>

            <div className="px-7 pb-5">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/60">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                  {getInitials(selectedPatient)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm truncate">
                    {selectedPatient?.firstName || selectedPatient?.name || "Patient"}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">{selectedPatient?.phone || "No phone"}</p>
                  {replaceHospitalMode && (() => {
                    const currentIds = [
                      ...(Array.isArray(selectedPatient?.hospitals) ? selectedPatient.hospitals : []),
                      ...(selectedPatient?.hospital ? [selectedPatient.hospital] : []),
                    ].map((id) => String(typeof id === "object" ? id?._id || id?.id : id));
                    const currentNames = hospitals
                      .filter((h) => currentIds.includes(String(h._id || h.id)))
                      .map((h) => h.name);
                    if (currentNames.length === 0) return null;
                    return (
                      <p className="text-[11px] text-amber-700 font-semibold mt-1 truncate">
                        Current Hospital: {currentNames.join(", ")}
                      </p>
                    );
                  })()}
                </div>
              </div>
            </div>

            <div className="px-7 pb-7">
              {otpSuccess ? (
                <div className="text-center py-5">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3 text-emerald-600">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1">
                    {replaceHospitalMode ? "Hospital Updated" : "Connection Authorized"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {replaceHospitalMode
                      ? "The patient has been reassigned to the selected hospital."
                      : "The patient is now connected to the selected clinic."}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {isSuperAdmin && (
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                        {replaceHospitalMode ? "Select New Hospital" : "Select Hospital"}
                      </label>
                      <select
                        value={selectedHospitalId}
                        onChange={(e) => setSelectedHospitalId(e.target.value)}
                        disabled={otpSent || otpLoading}
                        className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50 disabled:text-slate-500"
                      >
                        <option value="">-- Choose a hospital --</option>
                        {hospitals.map((h) => {
                          const hId = String(h._id || h.id);
                          const currentIds = [
                            ...(Array.isArray(selectedPatient?.hospitals) ? selectedPatient.hospitals : []),
                            ...(selectedPatient?.hospital ? [selectedPatient.hospital] : []),
                          ].map((id) => String(typeof id === "object" ? id?._id || id?.id : id));
                          const isCurrent = replaceHospitalMode && currentIds.includes(hId);
                          return (
                            <option key={hId} value={hId} disabled={isCurrent}>
                              {h.name}{h.address ? ` — ${h.address}` : ""}{isCurrent ? " (Current)" : ""}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Patient Phone
                    </label>
                    <input
                      type="text"
                      value={otpPhone}
                      readOnly
                      className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs font-semibold text-slate-700 outline-none cursor-not-allowed"
                    />
                  </div>

                  {!otpSent ? (
                    <button
                      onClick={sendLinkOTP}
                      disabled={otpLoading || (isSuperAdmin && !selectedHospitalId)}
                      className="w-full h-11 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 shadow-sm"
                    >
                      {otpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send OTP to Patient"}
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-900 text-xs">
                        A 6-digit verification code was sent directly to the <strong>patient&apos;s Medikto app</strong> (push &amp; in-app notifications) — not to the hospital. Ask the patient for the code to complete verification.
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                          Enter Code
                        </label>
                        <input
                          type="text"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="••••••"
                          maxLength={6}
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-4 text-center tracking-[0.4em] font-bold text-base outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        />
                      </div>

                      <button
                        onClick={verifyLinkOTP}
                        disabled={otpLoading || otpCode.length < 4}
                        className="w-full h-11 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-60 shadow-sm"
                      >
                        {otpLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : replaceHospitalMode ? (
                          "Authorize & Change Hospital"
                        ) : (
                          "Authorize & Link"
                        )}
                      </button>
                    </div>
                  )}

                  {otpError && (
                    <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      {otpError}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}