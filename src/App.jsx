import React, { useState, useEffect, useMemo } from "react";
import {
  FileText,
  Scale,
  ShieldCheck,
  Stamp,
  Home,
  Handshake,
  Briefcase,
  FileSignature,
  Heart,
  FolderOpen,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  Search,
  Printer,
  Upload,
  Lock,
  LogOut,
  MessageCircle,
  Globe,
  Menu,
  X,
  CreditCard,
  Eye,
  AlertTriangle,
  Download,
  BarChart3,
  Settings,
  ClipboardList,
  Building2,
  Star,
} from "lucide-react";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";

const STATUS_OPTIONS = [
  "Application Received",
  "Under Process",
  "Payment Pending",
  "Documents Required",
  "Ready for Collection",
  "Completed",
  "Rejected",
];

const DEFAULT_SERVICES = [
  { id: "affidavit", category: "stamp", titleEn: "Affidavit", titleUr: "حلف نامہ (ایفی ڈیوٹ)", price: 500, icon: "FileSignature" },
  { id: "agreement", category: "stamp", titleEn: "Agreement", titleUr: "معاہدہ نامہ (ایگریمنٹ)", price: 1000, icon: "Handshake" },
  { id: "undertaking", category: "stamp", titleEn: "Undertaking", titleUr: "انڈرٹیکنگ / ضمانت نامہ", price: 500, icon: "ShieldCheck" },
  { id: "stamp-papers", category: "stamp", titleEn: "Stamp Papers", titleUr: "ای اسٹامپ پیپرز", price: 300, icon: "Stamp" },
  { id: "rent-agreement", category: "stamp", titleEn: "Rent Agreement", titleUr: "کرایہ نامہ (رینٹ ایگریمنٹ)", price: 1200, icon: "Home" },
  { id: "sale-agreement", category: "stamp", titleEn: "Sale Agreement", titleUr: "بیع نامہ / سیل ایگریمنٹ", price: 2000, icon: "Scale" },
  { id: "power-of-attorney", category: "stamp", titleEn: "Power of Attorney", titleUr: "مختار نامہ (پاور آف اٹارنی)", price: 1800, icon: "Briefcase" },
  { id: "general-affidavit", category: "stamp", titleEn: "General Affidavit", titleUr: "جنرل حلف نامہ", price: 450, icon: "FileText" },
  { id: "marriage-affidavit", category: "stamp", titleEn: "Marriage Affidavit", titleUr: "نکاح / شادی حلف نامہ", price: 800, icon: "Heart" },
  { id: "other-legal", category: "stamp", titleEn: "Other Legal Documents", titleUr: "دیگر قانونی دستاویزات", price: 700, icon: "FolderOpen" },
  { id: "domicile", category: "govt", titleEn: "Domicile Application Assistance", titleUr: "ڈومیسائل درخواست میں معاونت", price: 1500, icon: "Building2" },
  { id: "prc", category: "govt", titleEn: "PRC Application Assistance", titleUr: "پی آر سی (PRC) درخواست میں معاونت", price: 1500, icon: "ClipboardList" },
  { id: "doc-prep", category: "govt", titleEn: "Document Preparation", titleUr: "دستاویزات کی تیاری", price: 600, icon: "FileText" },
  { id: "online-assist", category: "govt", titleEn: "Online Application Assistance", titleUr: "آن لائن درخواست میں معاونت", price: 500, icon: "Globe" },
  { id: "typing-printing", category: "govt", titleEn: "Document Typing & Printing", titleUr: "دستاویز ٹائپنگ اور پرنٹنگ", price: 300, icon: "Printer" },
];

const DEFAULT_SETTINGS = {
  whatsapp: "923120353044",
  phone: "0312-0353044",
  addressEn: "Premises of Deputy Commissioner Office, VIP Road, Larkana, Sindh, Pakistan",
  addressUr: "ڈپٹی کمشنر آفس کا احاطہ، وی آئی پی روڈ، لاڑکانہ، سندھ، پاکستان",
  easypaisa: "0312-0353044 (Larkana E Services)",
  jazzcash: "0333-3326389 (Larkana E Services)",
  upaisa: "0333-3326389 (Larkana E Services)",
  zindigi: "0312-0353044 (Larkana E Services)",
  bank: "HBL Larkana Branch — Title: Larkana E Services",
  aboutEn: "Trusted licensed E-Stamp & public documentation facilitation partner serving citizens across Larkana, Sindh.",
  aboutUr: "لاڑکانہ، سندھ کے شہریوں کے لیے لائسنس یافتہ ای اسٹامپ اور دستاویزی سہولت کاری کا قابل اعتماد مرکز۔",
};

const TESTIMONIALS = [
  { name: "Tariq Mahmood", area: "Larkana", text: "Got my rent agreement & affidavit prepared quickly with clear tracking updates." },
  { name: "Sadia Qureshi", area: "Naudero", text: "Very helpful guidance for document preparation and transparent PKR fee details." },
  { name: "Zafar Abbas", area: "Larkana", text: "Easy online form, WhatsApp support, and printable receipt right after submission." },
];

const ICON_MAP = {
  FileText, Scale, ShieldCheck, Stamp, Home, Handshake, Briefcase,
  FileSignature, Heart, FolderOpen, Building2, ClipboardList, Globe, Printer,
};

const fileToDataUrl = (file) =>
  new Promise((resolve) => {
    if (!file) return resolve("");
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

const statusBadgeColor = (status) => {
  switch (status) {
    case "Completed":
    case "Ready for Collection":
      return "bg-emerald-100 text-emerald-800 border-emerald-300";
    case "Under Process":
      return "bg-blue-100 text-blue-800 border-blue-300";
    case "Payment Pending":
    case "Documents Required":
      return "bg-amber-100 text-amber-800 border-amber-300";
    case "Rejected":
      return "bg-red-100 text-red-800 border-red-300";
    default:
      return "bg-slate-100 text-slate-800 border-slate-300";
  }
};

export default function App() {
  const [lang, setLang] = useState("en");
  const isUr = lang === "ur";
  const [page, setPage] = useState("home");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [services, setServices] = useState(() => {
    try {
      const saved = localStorage.getItem("les_services");
      return saved ? JSON.parse(saved) : DEFAULT_SERVICES;
    } catch {
      return DEFAULT_SERVICES;
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("les_settings");
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [applications, setApplications] = useState([]);

  useEffect(() => {
    localStorage.setItem("les_services", JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem("les_settings", JSON.stringify(settings));
  }, [settings]);

  // Live Firestore sync for applications
  useEffect(() => {
    const q = query(collection(db, "applications"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setApplications(rows);
      },
      (err) => {
        console.error("Firestore read error:", err);
      }
    );
    return () => unsubscribe();
  }, []);

  const [selectedServiceId, setSelectedServiceId] = useState(DEFAULT_SERVICES[0].id);
  const [formData, setFormData] = useState({
    fullName: "",
    fatherName: "",
    cnic: "",
    mobile: "",
    address: "",
    paymentMethod: "Easypaisa",
    instructions: "",
  });
  const [files, setFiles] = useState({
    cnicFront: null,
    cnicBack: null,
    supportingDoc: null,
    paymentReceipt: null,
  });
  const [submittedApp, setSubmittedApp] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [trackQuery, setTrackQuery] = useState("");
  const [trackMobile, setTrackMobile] = useState("");
  const [trackedResult, setTrackedResult] = useState(null);
  const [trackError, setTrackError] = useState("");

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminUser, setAdminUser] = useState("");
  const [adminPass, setAdminPass] = useState("");
  const [adminLoginErr, setAdminLoginErr] = useState("");
  const [adminTab, setAdminTab] = useState("apps");
  const [adminSearch, setAdminSearch] = useState("");
  const [adminServiceFilter, setAdminServiceFilter] = useState("all");
  const [previewApp, setPreviewApp] = useState(null);
  const [waOpen, setWaOpen] = useState(false);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || services[0],
    [services, selectedServiceId]
  );

  const openApply = (serviceId) => {
    setSelectedServiceId(serviceId);
    setSubmittedApp(null);
    setPage("apply");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const trackingNo = `LES-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const [cnicFrontUrl, cnicBackUrl, supportingUrl, receiptUrl] = await Promise.all([
        fileToDataUrl(files.cnicFront),
        fileToDataUrl(files.cnicBack),
        fileToDataUrl(files.supportingDoc),
        fileToDataUrl(files.paymentReceipt),
      ]);

      const newApp = {
        trackingNo,
        createdAt: new Date().toISOString(),
        fullName: formData.fullName,
        fatherName: formData.fatherName,
        cnic: formData.cnic,
        mobile: formData.mobile,
        address: formData.address,
        serviceId: selectedService.id,
        serviceName: selectedService.titleEn,
        amount: selectedService.price,
        paymentMethod: formData.paymentMethod,
        paymentStatus: "Pending Verification",
        status: "Application Received",
        instructions: formData.instructions,
        cnicFrontUrl,
        cnicBackUrl,
        supportingUrl,
        receiptUrl,
      };

      const docRef = await addDoc(collection(db, "applications"), newApp);
      setSubmittedApp({ id: docRef.id, ...newApp });
      setFormData({
        fullName: "",
        fatherName: "",
        cnic: "",
        mobile: "",
        address: "",
        paymentMethod: "Easypaisa",
        instructions: "",
      });
      setFiles({ cnicFront: null, cnicBack: null, supportingDoc: null, paymentReceipt: null });
    } catch (err) {
      console.error("Error saving application to Firestore:", err);
      alert("Application save nahi ho saki. Internet ya Firebase rules check karein.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrack = (e) => {
    e.preventDefault();
    setTrackError("");
    const found = applications.find(
      (a) =>
        a.trackingNo?.toLowerCase() === trackQuery.trim().toLowerCase() &&
        a.mobile?.replace(/\D/g, "") === trackMobile.replace(/\D/g, "")
    );
    if (found) {
      setTrackedResult(found);
    } else {
      setTrackedResult(null);
      setTrackError(
        isUr
          ? "کوئی درخواست نہیں ملی۔ ٹریکنگ نمبر اور موبائل نمبر چیک کریں۔"
          : "No application found. Please verify your Tracking Number and Mobile Number."
      );
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminUser === "admin" && adminPass === "Ihsan@2664") {
      setIsAdmin(true);
      setAdminLoginErr("");
    } else {
      setAdminLoginErr("Invalid username or password.");
    }
  };

  const updateApp = async (id, patch) => {
    try {
      await updateDoc(doc(db, "applications", id), patch);
      if (previewApp && previewApp.id === id) {
        setPreviewApp((p) => ({ ...p, ...patch }));
      }
    } catch (err) {
      console.error("Error updating Firestore doc:", err);
      alert("Update failed. Check Firestore permissions.");
    }
  };

  const filteredApps = useMemo(() => {
    return applications.filter((a) => {
      const matchSearch =
        !adminSearch ||
        a.fullName?.toLowerCase().includes(adminSearch.toLowerCase()) ||
        a.cnic?.includes(adminSearch) ||
        a.trackingNo?.toLowerCase().includes(adminSearch.toLowerCase());
      const matchService = adminServiceFilter === "all" || a.serviceId === adminServiceFilter;
      return matchSearch && matchService;
    });
  }, [applications, adminSearch, adminServiceFilter]);

  const exportCSV = () => {
    const headers = ["TrackingNo", "Date", "Name", "FatherName", "CNIC", "Mobile", "Service", "Amount_PKR", "PaymentMethod", "PaymentStatus", "Status"];
    const rows = applications.map((a) => [
      a.trackingNo,
      new Date(a.createdAt).toLocaleDateString(),
      `"${a.fullName}"`,
      `"${a.fatherName}"`,
      a.cnic,
      a.mobile,
      `"${a.serviceName}"`,
      a.amount,
      a.paymentMethod,
      a.paymentStatus,
      a.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "larkana-e-services-applications.csv";
    link.click();
  };

  const now = Date.now();
  const reportStats = useMemo(() => {
    const calc = (days) => {
      const list = applications.filter((a) => now - new Date(a.createdAt).getTime() <= days * 86400000);
      return {
        count: list.length,
        total: list.reduce((s, x) => s + Number(x.amount || 0), 0),
        verified: list.filter((x) => x.paymentStatus === "Verified").reduce((s, x) => s + Number(x.amount || 0), 0),
      };
    };
    return { daily: calc(1), weekly: calc(7), monthly: calc(30) };
  }, [applications, now]);

  const waLink = (text) => `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

  const renderServiceCards = (list) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {list.map((srv) => {
        const Icon = ICON_MAP[srv.icon] || FileText;
        return (
          <div
            key={srv.id}
            className="bg-white rounded-2xl border border-emerald-100 shadow-sm hover:shadow-md transition p-5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-900 text-amber-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  PKR {srv.price.toLocaleString()}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 text-lg">
                {isUr ? srv.titleUr : srv.titleEn}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isUr ? srv.titleEn : srv.titleUr}
              </p>
            </div>
            <button
              onClick={() => openApply(srv.id)}
              className="mt-4 w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-sm transition"
            >
              {isUr ? "آن لائن درخواست دیں" : "Apply Online"}
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <div dir={isUr ? "rtl" : "ltr"} className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <div className="no-print bg-emerald-950 text-amber-100 text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-amber-400" /> Larkana, Sindh, Pakistan</span>
            <span className="hidden sm:flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-amber-400" /> {settings.phone}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-400" /> Mon–Sat: 9:00 AM – 6:00 PM</span>
            <button
              onClick={() => setLang(isUr ? "en" : "ur")}
              className="px-2.5 py-0.5 rounded bg-amber-500 text-emerald-950 font-bold hover:bg-amber-400"
            >
              {isUr ? "English" : "اردو"}
            </button>
          </div>
        </div>
      </div>

      <header className="no-print bg-white border-b border-emerald-100 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => setPage("home")} className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-xl bg-emerald-900 border-2 border-amber-400 flex items-center justify-center text-amber-400 font-extrabold text-lg">
              LES
            </div>
            <div>
              <div className="font-extrabold text-emerald-950 text-lg leading-tight">Larkana E Services</div>
              <div className="text-[11px] text-amber-700 font-medium">
                {isUr ? "آپ کا قابل اعتماد ڈیجیٹل ڈاکومینٹیشن پارٹنر" : "Your Trusted Digital Documentation Partner"}
              </div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-2 text-sm font-semibold">
            {[
              ["home", isUr ? "ہوم" : "Home"],
              ["services", isUr ? "سروسز" : "Services"],
              ["apply", isUr ? "آن لائن اپلائی" : "Apply Online"],
              ["track", isUr ? "ٹریکنگ" : "Track Status"],
              ["admin", isUr ? "ایڈمن" : "Admin"],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setPage(key)}
                className={`px-3.5 py-2 rounded-lg transition ${
                  page === key
                    ? "bg-emerald-900 text-amber-300"
                    : "text-slate-700 hover:bg-emerald-50"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <button onClick={() => setMobileMenu(!mobileMenu)} className="md:hidden p-2 rounded-lg border border-slate-200">
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {mobileMenu && (
          <div className="md:hidden px-4 pb-3 flex flex-col gap-1 border-t bg-white">
            {[
              ["home", isUr ? "ہوم" : "Home"],
              ["services", isUr ? "سروسز" : "Services"],
              ["apply", isUr ? "آن لائن اپلائی" : "Apply Online"],
              ["track", isUr ? "ٹریکنگ" : "Track Status"],
              ["admin", isUr ? "ایڈمن" : "Admin"],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setPage(key);
                  setMobileMenu(false);
                }}
                className="text-left px-3 py-2 rounded-lg hover:bg-emerald-50 font-semibold text-sm"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        {page === "home" && (
          <div>
            <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white py-16 px-4">
              <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-semibold mb-4">
                    {isUr ? "لائسنس یافتہ ای اسٹامپ وینڈر — لاڑکانہ" : "Licensed E-Stamp Vendor — Larkana, Sindh"}
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight">
                    {isUr
                      ? "آپ کی تمام دستاویزی خدمات ایک ہی جگہ پر"
                      : "All Your Documentation Services in One Place"}
                  </h1>
                  <p className="mt-4 text-emerald-100 text-base sm:text-lg">
                    {isUr
                      ? "لاڑکانہ میں تیز، قابل اعتماد اور آسان ڈیجیٹل ڈاکومینٹیشن سروسز۔"
                      : "Fast, Reliable & Convenient Documentation Services in Larkana."}
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <button
                      onClick={() => openApply(services[0].id)}
                      className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 font-bold shadow-lg transition"
                    >
                      {isUr ? "آن لائن درخواست دیں" : "Apply Online"}
                    </button>
                    <button
                      onClick={() => setPage("services")}
                      className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 font-bold transition"
                    >
                      {isUr ? "سروسز دیکھیں" : "Explore Services"}
                    </button>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur border border-white/20 rounded-3xl p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
                    <p className="text-sm text-emerald-50">
                      {isUr
                        ? "واضح اعلان: لاڑکانہ ای سروسز ایک آزاد نجی سہولت کاری مرکز ہے، کوئی سرکاری ویب سائٹ نہیں۔ سرکاری دستاویزات متعلقہ محکمے کی منظوری سے مشروط ہیں۔"
                        : "Disclaimer: Larkana E Services is an independent facilitation service, NOT a government website. Government-issued documents (Domicile, PRC) are subject to official departmental approval."}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-center pt-2">
                    <div className="bg-emerald-950/50 rounded-2xl p-4">
                      <div className="text-2xl font-extrabold text-amber-400">15+</div>
                      <div className="text-xs text-emerald-100 mt-1">{isUr ? "دستاویزی سروسز" : "Documentation Services"}</div>
                    </div>
                    <div className="bg-emerald-950/50 rounded-2xl p-4">
                      <div className="text-2xl font-extrabold text-amber-400">100%</div>
                      <div className="text-xs text-emerald-100 mt-1">{isUr ? "ٹریکنگ سہولت" : "Live Tracking"}</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 py-14">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950">
                    {isUr ? "مقبول سروسز" : "Popular Services"}
                  </h2>
                  <p className="text-slate-600 text-sm mt-1">
                    {isUr ? "سٹامپ پیپرز، حلف نامے، ڈومیسائل اور PRC معاونت" : "Stamp papers, affidavits, agreements, Domicile & PRC assistance"}
                  </p>
                </div>
                <button onClick={() => setPage("services")} className="text-sm font-bold text-emerald-800 hover:underline">
                  {isUr ? "تمام دیکھیں ←" : "View All →"}
                </button>
              </div>
              {renderServiceCards(services.slice(0, 6))}
            </section>

            <section className="bg-white border-y border-emerald-100 py-14 px-4">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-emerald-950 mb-10">
                  {isUr ? "یہ کیسے کام کرتا ہے؟" : "How It Works"}
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    ["1", isUr ? "سروس منتخب کریں" : "Select Service", isUr ? "مطلوبہ دستاویز منتخب کر کے فارم پُر کریں" : "Choose your document and fill the online form."],
                    ["2", isUr ? "دستاویزات اپ لوڈ کریں" : "Upload CNIC & Docs", isUr ? "شناختی کارڈ فرنٹ/بیک اور متعلقہ کاغذات لگائیں" : "Attach CNIC front/back and supporting files."],
                    ["3", isUr ? "فیس ادا کریں" : "Pay & Upload Receipt", isUr ? "ایزی پیسہ/جاز کیش سے ادائیگی کر کے اسکرین شاٹ اپ لوڈ کریں" : "Pay via Easypaisa, JazzCash, UPaisa, Zindigi or Bank."],
                    ["4", isUr ? "ٹریک اور وصول کریں" : "Track & Collect", isUr ? "ٹریکنگ نمبر سے اسٹیٹس دیکھیں اور تیار دستاویز وصول کریں" : "Track live status and collect your ready document."],
                  ].map(([num, title, desc]) => (
                    <div key={num} className="p-6 rounded-2xl bg-slate-50 border border-emerald-100 text-center">
                      <div className="w-10 h-10 mx-auto rounded-full bg-emerald-900 text-amber-400 font-extrabold flex items-center justify-center mb-3">
                        {num}
                      </div>
                      <h3 className="font-bold text-emerald-950">{title}</h3>
                      <p className="text-sm text-slate-600 mt-1">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 py-14">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-emerald-950 mb-10">
                {isUr ? "ہمیں کیوں منتخب کریں؟" : "Why Choose Larkana E Services"}
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  [isUr ? "شفاف PKR فیس" : "Transparent PKR Pricing", isUr ? "ہر سروس کی واضح فیس پہلے سے ظاہر ہوتی ہے" : "Clear service fees in PKR with printable receipts."],
                  [isUr ? "محفوظ ڈیٹا" : "Data Privacy & Care", isUr ? "آپ کے شناختی کارڈ اور دستاویزات محفوظ رکھے جاتے ہیں" : "Customer CNICs and documents are handled confidentially."],
                  [isUr ? "آسان ٹریکنگ اور واٹس ایپ" : "Easy Tracking & WhatsApp", isUr ? "ٹریکنگ آئی ڈی اور واٹس ایپ پر فوری مدد" : "Track status anytime and get direct WhatsApp assistance."],
                ].map(([title, desc]) => (
                  <div key={title} className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm">
                    <h3 className="font-bold text-emerald-950 text-lg">{title}</h3>
                    <p className="text-sm text-slate-600 mt-2">{desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border-y border-emerald-100 py-14 px-4">
              <div className="max-w-7xl mx-auto">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-emerald-950 mb-10">
                  {isUr ? "صارفین کے تاثرات" : "Customer Testimonials"}
                </h2>
                <div className="grid sm:grid-cols-3 gap-6">
                  {TESTIMONIALS.map((t) => (
                    <div key={t.name} className="p-6 rounded-2xl bg-slate-50 border border-emerald-100 space-y-3">
                      <div className="flex gap-1 text-amber-500">
                        {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
                      </div>
                      <p className="text-sm text-slate-700">"{t.text}"</p>
                      <div className="text-xs font-bold text-emerald-950">{t.name} — {t.area}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="max-w-7xl mx-auto px-4 py-14 grid md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm space-y-4">
                <h2 className="text-2xl font-extrabold text-emerald-950">{isUr ? "رابطہ کریں" : "Contact & Office Location"}</h2>
                <p className="text-sm text-slate-600">{isUr ? settings.aboutUr : settings.aboutEn}</p>
                <p className="text-sm text-slate-700 font-medium">{isUr ? settings.addressUr : settings.addressEn}</p>
                <div className="space-y-2 text-sm font-medium">
                  <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-emerald-800" /> {settings.phone}</div>
                  <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-emerald-800" /> Mon – Sat: 9:00 AM – 6:00 PM</div>
                </div>
                <a
                  href={waLink("Assalam-o-Alaikum, I need information about Larkana E Services.")}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm"
                >
                  <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                </a>
              </div>
              <div className="rounded-2xl overflow-hidden border border-emerald-100 shadow-sm min-h-[260px]">
                <iframe
                  title="Larkana DC Office Map"
                  src="https://www.google.com/maps?q=Deputy+Commissioner+Office+Larkana+Sindh+Pakistan&output=embed"
                  className="w-full h-full min-h-[260px] border-0"
                  loading="lazy"
                />
              </div>
            </section>
          </div>
        )}

        {page === "services" && (
          <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <p className="text-sm text-amber-900">
                <strong>Important Notice:</strong> Larkana E Services is an independent facilitation service and licensed stamp vendor, not a government website. All government-issued documents (Domicile, PRC) are subject to official departmental verification and approval.
              </p>
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-emerald-950 mb-5">
                {isUr ? "سٹامپ اور قانونی دستاویزات" : "Stamp & Legal Documents"}
              </h2>
              {renderServiceCards(services.filter((s) => s.category === "stamp"))}
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-emerald-950 mb-5">
                {isUr ? "سرکاری دستاویزات میں سہولت کاری" : "Government Documentation Facilitation"}
              </h2>
              {renderServiceCards(services.filter((s) => s.category === "govt"))}
            </div>
          </div>
        )}

        {page === "apply" && (
          <div className="max-w-3xl mx-auto px-4 py-12">
            {submittedApp ? (
              <div className="bg-white rounded-3xl border border-emerald-200 p-8 shadow-sm text-center space-y-4">
                <CheckCircle2 className="w-14 h-14 text-emerald-700 mx-auto" />
                <h2 className="text-2xl font-extrabold text-emerald-950">Application Submitted Successfully!</h2>
                <p className="text-slate-600 text-sm">Please save your unique tracking number below:</p>
                <div className="text-3xl font-extrabold tracking-wider text-amber-700 bg-amber-50 border border-amber-200 rounded-2xl py-4">
                  {submittedApp.trackingNo}
                </div>
                <div className="text-left bg-slate-50 rounded-2xl p-4 text-sm space-y-1 border">
                  <div><strong>Name:</strong> {submittedApp.fullName}</div>
                  <div><strong>Service:</strong> {submittedApp.serviceName}</div>
                  <div><strong>Fee:</strong> PKR {Number(submittedApp.amount).toLocaleString()} ({submittedApp.paymentMethod})</div>
                  <div><strong>Payment Status:</strong> {submittedApp.paymentStatus} (Manual Verification)</div>
                </div>
                <div className="no-print flex flex-wrap justify-center gap-3 pt-2">
                  <button onClick={() => window.print()} className="px-5 py-2.5 rounded-xl bg-emerald-900 text-white font-bold flex items-center gap-2">
                    <Printer className="w-4 h-4" /> Print Receipt
                  </button>
                  <button
                    onClick={() => {
                      setTrackQuery(submittedApp.trackingNo);
                      setTrackMobile(submittedApp.mobile);
                      setPage("track");
                    }}
                    className="px-5 py-2.5 rounded-xl border border-emerald-800 text-emerald-900 font-bold"
                  >
                    Track Application
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-6 sm:p-8 space-y-5">
                <h2 className="text-2xl font-extrabold text-emerald-950">
                  {isUr ? "آن لائن درخواست فارم" : "Online Application Form"}
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">Full Name *</label>
                    <input required value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Father Name *</label>
                    <input required value={formData.fatherName} onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">CNIC Number *</label>
                    <input required placeholder="43203-1234567-1" value={formData.cnic} onChange={(e) => setFormData({ ...formData, cnic: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Mobile Number *</label>
                    <input required placeholder="0312-0353044" value={formData.mobile} onChange={(e) => setFormData({ ...formData, mobile: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Address *</label>
                  <input required value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">Select Required Service *</label>
                    <select value={selectedServiceId} onChange={(e) => setSelectedServiceId(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm">
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>{s.titleEn} — PKR {s.price}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">Payment Method *</label>
                    <select value={formData.paymentMethod} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm">
                      <option>Easypaisa</option>
                      <option>JazzCash</option>
                      <option>UPaisa</option>
                      <option>Zindigi</option>
                      <option>Bank Transfer</option>
                    </select>
                  </div>
                </div>

                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs space-y-1">
                  <div className="font-bold text-emerald-950 flex items-center gap-1"><CreditCard className="w-4 h-4" /> Manual Payment Account ({formData.paymentMethod}):</div>
                  <div>
                    {formData.paymentMethod === "Easypaisa" && settings.easypaisa}
                    {formData.paymentMethod === "JazzCash" && settings.jazzcash}
                    {formData.paymentMethod === "UPaisa" && settings.upaisa}
                    {formData.paymentMethod === "Zindigi" && settings.zindigi}
                    {formData.paymentMethod === "Bank Transfer" && settings.bank}
                  </div>
                  <div className="text-slate-600">Amount Payable: <strong>PKR {selectedService.price.toLocaleString()}</strong> (Verified manually by Admin).</div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    ["cnicFront", "Upload CNIC Front Image"],
                    ["cnicBack", "Upload CNIC Back Image"],
                    ["supportingDoc", "Upload Supporting Documents"],
                    ["paymentReceipt", "Upload Payment Receipt Screenshot"],
                  ].map(([key, label]) => (
                    <label key={key} className="block border border-dashed border-emerald-300 rounded-xl p-3 text-xs cursor-pointer hover:bg-emerald-50/50">
                      <span className="font-bold text-emerald-900 flex items-center gap-1 mb-1"><Upload className="w-3.5 h-3.5" /> {label}</span>
                      <input type="file" accept="image/*,.pdf" onChange={(e) => setFiles({ ...files, [key]: e.target.files[0] })} className="w-full text-[11px]" />
                    </label>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Additional Instructions</label>
                  <textarea rows={3} value={formData.instructions} onChange={(e) => setFormData({ ...formData, instructions: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-950 disabled:opacity-60 text-amber-300 font-bold text-base shadow"
                >
                  {isSubmitting ? "Submitting..." : "Submit Application & Get Tracking ID"}
                </button>
              </form>
            )}
          </div>
        )}

        {page === "track" && (
          <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
            <form onSubmit={handleTrack} className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 shadow-sm space-y-4">
              <h2 className="text-2xl font-extrabold text-emerald-950 flex items-center gap-2">
                <Search className="w-6 h-6 text-emerald-800" /> Track Your Application
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <input required placeholder="Tracking Number (e.g. LES-2026-1234)" value={trackQuery} onChange={(e) => setTrackQuery(e.target.value)} className="border rounded-xl px-3 py-2.5 text-sm" />
                <input required placeholder="Mobile Number (e.g. 03120353044)" value={trackMobile} onChange={(e) => setTrackMobile(e.target.value)} className="border rounded-xl px-3 py-2.5 text-sm" />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-900 text-white font-bold">Check Status</button>
              {trackError && <p className="text-sm text-red-600 font-medium">{trackError}</p>}
            </form>

            {trackedResult && (
              <div className="bg-white rounded-3xl border border-emerald-200 p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <div className="text-xs text-slate-500">Tracking Number</div>
                    <div className="text-xl font-extrabold text-emerald-950">{trackedResult.trackingNo}</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusBadgeColor(trackedResult.status)}`}>
                    {trackedResult.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><strong>Name:</strong> {trackedResult.fullName}</div>
                  <div><strong>Service:</strong> {trackedResult.serviceName}</div>
                  <div><strong>Fee:</strong> PKR {Number(trackedResult.amount).toLocaleString()}</div>
                  <div><strong>Payment:</strong> {trackedResult.paymentStatus}</div>
                </div>
                <div className="pt-2 flex gap-2 flex-wrap">
                  {STATUS_OPTIONS.map((st) => (
                    <span
                      key={st}
                      className={`text-[11px] px-2.5 py-1 rounded-full border ${
                        trackedResult.status === st
                          ? "bg-emerald-900 text-amber-300 border-emerald-900 font-bold"
                          : "bg-slate-50 text-slate-400 border-slate-200"
                      }`}
                    >
                      {st}
                    </span>
                  ))}
                </div>
                <button onClick={() => window.print()} className="no-print px-4 py-2 rounded-xl bg-emerald-800 text-white text-sm font-bold flex items-center gap-2">
                  <Printer className="w-4 h-4" /> Print Slip
                </button>
              </div>
            )}
          </div>
        )}

        {page === "admin" && (
          <div className="max-w-7xl mx-auto px-4 py-10">
            {!isAdmin ? (
              <form onSubmit={handleAdminLogin} className="max-w-sm mx-auto bg-white p-8 rounded-3xl border border-emerald-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-emerald-950 font-extrabold text-xl">
                  <Lock className="w-5 h-5 text-amber-600" /> Admin Login
                </div>
                <input required placeholder="Username" value={adminUser} onChange={(e) => setAdminUser(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
                <input required type="password" placeholder="Password" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-sm" />
                {adminLoginErr && <p className="text-xs text-red-600">{adminLoginErr}</p>}
                <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-900 text-amber-300 font-bold">Login to Dashboard</button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-950 text-white p-5 rounded-2xl">
                  <div className="font-extrabold text-lg">Larkana E Services — Admin Dashboard</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {[
                      ["apps", "Applications", ClipboardList],
                      ["services", "Prices", Stamp],
                      ["settings", "Settings", Settings],
                      ["reports", "Reports", BarChart3],
                    ].map(([k, lbl, Icon]) => (
                      <button key={k} onClick={() => setAdminTab(k)} className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 ${adminTab === k ? "bg-amber-400 text-emerald-950" : "bg-white/10"}`}>
                        <Icon className="w-3.5 h-3.5" /> {lbl}
                      </button>
                    ))}
                    <button onClick={() => setIsAdmin(false)} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 flex items-center gap-1">
                      <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                  </div>
                </div>

                {adminTab === "apps" && (
                  <div className="bg-white rounded-2xl border p-5 space-y-4">
                    <div className="flex flex-wrap gap-3 items-center justify-between">
                      <div className="flex flex-wrap gap-2 flex-1">
                        <input placeholder="Search name, CNIC or tracking ID..." value={adminSearch} onChange={(e) => setAdminSearch(e.target.value)} className="border rounded-xl px-3 py-2 text-sm flex-1 min-w-[200px]" />
                        <select value={adminServiceFilter} onChange={(e) => setAdminServiceFilter(e.target.value)} className="border rounded-xl px-3 py-2 text-sm">
                          <option value="all">All Services</option>
                          {services.map((s) => <option key={s.id} value={s.id}>{s.titleEn}</option>)}
                        </select>
                      </div>
                      <button onClick={exportCSV} className="px-4 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold flex items-center gap-1">
                        <Download className="w-4 h-4" /> Export CSV
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-slate-100 text-xs uppercase">
                          <tr>
                            <th className="p-3">Tracking</th>
                            <th className="p-3">Customer</th>
                            <th className="p-3">Service</th>
                            <th className="p-3">Fee</th>
                            <th className="p-3">Payment</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {filteredApps.length === 0 && (
                            <tr><td colSpan={7} className="p-6 text-center text-slate-400">No applications yet.</td></tr>
                          )}
                          {filteredApps.map((app) => (
                            <tr key={app.id}>
                              <td className="p-3 font-bold text-emerald-900">{app.trackingNo}</td>
                              <td className="p-3"><div>{app.fullName}</div><div className="text-xs text-slate-500">{app.cnic} • {app.mobile}</div></td>
                              <td className="p-3">{app.serviceName}</td>
                              <td className="p-3 font-semibold">PKR {app.amount}</td>
                              <td className="p-3">
                                <select
                                  value={app.paymentStatus}
                                  onChange={(e) => updateApp(app.id, { paymentStatus: e.target.value })}
                                  className="border rounded-lg px-2 py-1 text-xs"
                                >
                                  <option>Pending Verification</option>
                                  <option>Verified</option>
                                  <option>Rejected</option>
                                </select>
                              </td>
                              <td className="p-3">
                                <select
                                  value={app.status}
                                  onChange={(e) => updateApp(app.id, { status: e.target.value })}
                                  className="border rounded-lg px-2 py-1 text-xs"
                                >
                                  {STATUS_OPTIONS.map((st) => <option key={st}>{st}</option>)}
                                </select>
                              </td>
                              <td className="p-3">
                                <button onClick={() => setPreviewApp(app)} className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1">
                                  <Eye className="w-3.5 h-3.5" /> View
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {adminTab === "services" && (
                  <div className="bg-white rounded-2xl border p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {services.map((s) => (
                      <div key={s.id} className="border rounded-xl p-3 flex items-center justify-between gap-2">
                        <div className="text-sm font-semibold">{s.titleEn}</div>
                        <input
                          type="number"
                          value={s.price}
                          onChange={(e) => setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, price: Number(e.target.value) } : x)))}
                          className="w-24 border rounded-lg px-2 py-1 text-sm font-bold text-right"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === "settings" && (
                  <div className="bg-white rounded-2xl border p-6 space-y-4 max-w-2xl">
                    <h3 className="font-bold text-lg">Website, WhatsApp & Payment Settings</h3>
                    {Object.entries(settings).map(([k, v]) => (
                      <div key={k}>
                        <label className="block text-xs font-bold uppercase mb-1">{k}</label>
                        <input value={v} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} className="w-full border rounded-xl px-3 py-2 text-sm" />
                      </div>
                    ))}
                  </div>
                )}

                {adminTab === "reports" && (
                  <div className="grid sm:grid-cols-3 gap-5">
                    {[
                      ["Daily Report (Last 24h)", reportStats.daily],
                      ["Weekly Report (Last 7d)", reportStats.weekly],
                      ["Monthly Report (Last 30d)", reportStats.monthly],
                    ].map(([title, st]) => (
                      <div key={title} className="bg-white rounded-2xl border p-6 space-y-2">
                        <div className="text-sm font-bold text-slate-600">{title}</div>
                        <div className="text-3xl font-extrabold text-emerald-950">{st.count} <span className="text-sm font-normal text-slate-500">apps</span></div>
                        <div className="text-sm">Total Billing: <strong>PKR {st.total.toLocaleString()}</strong></div>
                        <div className="text-sm text-emerald-700">Verified: <strong>PKR {st.verified.toLocaleString()}</strong></div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {previewApp && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-lg">Application {previewApp.trackingNo}</h3>
              <button onClick={() => setPreviewApp(null)} className="p-1 rounded hover:bg-slate-100"><X className="w-5 h-5" /></button>
            </div>
            <div className="text-sm grid sm:grid-cols-2 gap-2">
              <div><strong>Name:</strong> {previewApp.fullName}</div>
              <div><strong>Father:</strong> {previewApp.fatherName}</div>
              <div><strong>CNIC:</strong> {previewApp.cnic}</div>
              <div><strong>Mobile:</strong> {previewApp.mobile}</div>
              <div className="sm:col-span-2"><strong>Address:</strong> {previewApp.address}</div>
              <div className="sm:col-span-2"><strong>Instructions:</strong> {previewApp.instructions || "None"}</div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ["CNIC Front", previewApp.cnicFrontUrl],
                ["CNIC Back", previewApp.cnicBackUrl],
                ["Supporting Doc", previewApp.supportingUrl],
                ["Payment Receipt", previewApp.receiptUrl],
              ].map(([lbl, url]) => (
                <div key={lbl} className="border rounded-xl p-2 text-xs">
                  <div className="font-bold mb-1">{lbl}</div>
                  {url ? <img src={url} alt={lbl} className="w-full h-36 object-cover rounded-lg" /> : <div className="text-slate-400">Not uploaded</div>}
                </div>
              ))}
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-bold flex items-center gap-1">
                <Printer className="w-4 h-4" /> Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="no-print fixed bottom-5 right-5 z-40">
        {waOpen && (
          <div className="mb-3 bg-white rounded-2xl shadow-xl border border-emerald-100 p-4 w-64 space-y-2 text-sm">
            <div className="font-bold text-emerald-950">WhatsApp Help — Larkana E Services</div>
            <a href={waLink("Hello, I have a general inquiry.")} target="_blank" rel="noreferrer" className="block px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100">Submit Inquiry</a>
            <a href={waLink("Please share document requirements.")} target="_blank" rel="noreferrer" className="block px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100">Document Requirements</a>
            <a href={waLink("I want to check my application status.")} target="_blank" rel="noreferrer" className="block px-3 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100">Check Application Status</a>
          </div>
        )}
        <button
          onClick={() => setWaOpen(!waOpen)}
          className="w-14 h-14 rounded-full bg-green-600 hover:bg-green-700 text-white shadow-xl flex items-center justify-center ml-auto"
          aria-label="WhatsApp"
        >
          <MessageCircle className="w-7 h-7" />
        </button>
      </div>

      <footer className="no-print bg-emerald-950 text-emerald-100 py-8 px-4 mt-10">
        <div className="max-w-7xl mx-auto text-center space-y-2 text-xs">
          <div className="font-bold text-amber-400 text-sm">Larkana E Services — {settings.addressEn}</div>
          <p className="text-emerald-200/80 max-w-2xl mx-auto">
            Disclaimer: Larkana E Services is an independent licensed Stamp Vendor & private documentation facilitation service, NOT a government website. Government-issued documents (Domicile, PRC) are subject to official departmental approval.
          </p>
          <div className="text-emerald-300/60">© 2026 Larkana E Services. All Rights Reserved. | Privacy Policy & Customer Data Protection</div>
          <div className="text-amber-300 font-semibold pt-1">Developed By Ihsan Asad Memon</div>
        </div>
      </footer>
    </div>
  );
}
