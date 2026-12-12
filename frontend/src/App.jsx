
import { useEffect, useMemo, useState } from 'react';
import Auth from './Auth';
import { apiRequest } from './api';

import {
  Recycle,
  LayoutDashboard,
  PackagePlus,
  CalendarCheck,
  MapPin,
  Search,
  Bell,
  ArrowUpRight,
  Leaf,
  Truck,
  Clock3,
  CheckCircle2,
  Smartphone,
  Laptop,
  BatteryCharging,
  Cable,
  Tv,
  Menu,
  X,
  ChevronRight,
  Package,
  Wallet,
  ScanLine,
  ShieldCheck,
  Calculator,
  Upload,
  Image as ImageIcon,
  IndianRupee,
  History,
  Save,
  MapPinned,
  RotateCcw,
  FileCheck,
  AlertCircle,
  Phone,
  ExternalLink,
  Building2,
} from 'lucide-react';

import './App.css';
import logo from './assets/scraply-logo.png';

const categories = [
  { name: 'Mobile Phones', icon: Smartphone },
  { name: 'Laptops', icon: Laptop },
  { name: 'Batteries', icon: BatteryCharging },
  { name: 'Cables & Chargers', icon: Cable },
  { name: 'Televisions', icon: Tv },
  { name: 'Other Electronics', icon: Package },
];

// TNPCB 2025 directory-listed recycler facilities.
// Confirm current authorisation and public drop-off availability before visiting.
const tamilNaduCentres = [
  {
    name: 'Earth Sense Recycle Private Limited',
    district: 'Chengalpattu',
    address: 'Survey No. 247, Thenmelpakkam, Chengalpattu, Tamil Nadu',
    contact: 'John Robert S',
    phone: '9566099352',
  },
  {
    name: 'SEZ Recycling',
    district: 'Chengalpattu',
    address: 'TP-6 Part, TP-7, IV Avenue, Mahindra World City, Thenmelpakkam, Chengalpattu, Tamil Nadu',
    contact: 'Akshay J Mehta',
    phone: '9789052254',
  },
  {
    name: 'AER Worldwide India Private Limited',
    district: 'Chennai',
    address: 'SF No. 2B/2C/2D/2E, Elanthanjeri Village, Thiruvottiyur Taluk, Chennai, Tamil Nadu',
    contact: 'Jeevan Kumar',
    phone: '9940105999',
  },
  {
    name: 'E Cycle Solutions Private Limited',
    district: 'Chennai',
    address: 'Pattravakkam Village, Ambattur Industrial Estate, Chennai, Tamil Nadu',
    contact: 'Vijay Manishankar',
    phone: '9840337788',
  },
  {
    name: 'Rescalex',
    district: 'Chennai',
    address: 'S. No. 17, Sadayankuppam, off Ponneri High Road, Manali New Town, Chennai - 600103, Tamil Nadu',
    contact: 'GN Sharad',
    phone: '9884495455',
  },
  {
    name: 'Green E-Waste Private Limited',
    district: 'Chennai',
    address: '31A/15, 4th Cross Street, SIDCO Industrial Estate, Korattur, Chennai, Tamil Nadu',
    contact: 'R Mohamed Irfan',
    phone: '9840593113',
  },
  {
    name: 'ASM Era Recycler',
    district: 'Chennai',
    address: 'SF No. 485/7B-7E, Lal Bahadur Shastri Street, Sholinganallur, Chennai, Tamil Nadu',
    contact: 'M Mikelammal',
    phone: '9626336337',
  },
  {
    name: 'Green Era Recyclers',
    district: 'Coimbatore',
    address: 'SF No. 91/1B, Seerapalayam Village, Madukkarai Taluk, Coimbatore - 641105, Tamil Nadu',
    contact: 'Prasanth Omanakuttan',
    phone: '9965664526',
  },
  {
    name: 'Green India Recyclers',
    district: 'Coimbatore',
    address: 'SF No. 26/1B Part, Soolakal Village, Kinathukadavu Taluk, Coimbatore, Tamil Nadu',
    contact: 'Ram Kumar S',
    phone: '9003491034',
  },
  {
    name: 'Techazar E-Cyclers Private Limited',
    district: 'Coimbatore',
    address: 'SF No. 379/1B1, Mother India Industrial Estate, Seerapalayam, Madukkarai Taluk, Coimbatore, Tamil Nadu',
    contact: 'Azaruddin Y',
    phone: '9840235929',
  },
  {
    name: 'Dustman Waste Management & Recycling Private Limited',
    district: 'Kancheepuram',
    address: 'SF No. 176/1, Main Road, Mambakkam Village, Sriperumbudur Taluk - 602106, Tamil Nadu',
    contact: 'Lakshmi',
    phone: '7299917239',
  },
];

const navigation = [
  { id: 'home', label: 'Overview', icon: LayoutDashboard },
  { id: 'register', label: 'Register E-Waste', icon: PackagePlus },
  { id: 'pickup', label: 'Book a Pickup', icon: CalendarCheck },
  { id: 'tracking', label: 'Track Requests', icon: Truck },
  { id: 'centres', label: 'Collection Centres', icon: MapPin },
  { id: 'valuation', label: 'Value Estimator', icon: Calculator },
  { id: 'scan', label: 'Smart Scan', icon: ScanLine },
  { id: 'payments', label: 'Payments', icon: Wallet },
  { id: 'safety', label: 'Data Safety Centre', icon: ShieldCheck },
];

const initialForm = {
  category: 'Mobile Phones',
  itemName: '',
  condition: 'Used',
  quantity: '1',
  address: '',
  date: '',
  slot: '10 AM – 12 PM',
};

const initialAddress = {
  address_line: '',
  city: '',
  state: '',
  pincode: '',
  is_default: false,
};

function groupPickupRequests(rows) {
  const grouped = {};

  rows.forEach((row) => {
    if (!grouped[row.pickup_id]) {
      grouped[row.pickup_id] = {
        pickup_id: row.pickup_id,
        request_code: row.request_code,
        address: row.address,
        pickup_date: row.pickup_date,
        time_slot: row.time_slot,
        status: row.status,
        created_at: row.created_at,
        items: [],
      };
    }

    if (row.item_id) {
      grouped[row.pickup_id].items.push({
        item_id: row.item_id,
        item_name: row.item_name,
        category: row.category,
        item_condition: row.item_condition,
        quantity: row.quantity,
      });
    }
  });

  return Object.values(grouped);
}

function formatDate(date) {
  if (!date) return 'Date not available';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return String(date);
  }

  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });
}

function App() {
  // AUTHENTICATION
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  });

  // MAIN DASHBOARD
  const [activePage, setActivePage] = useState('home');
  const [allItems, setAllItems] = useState([]);
  const [requests, setRequests] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentSummary, setPaymentSummary] = useState(null);
  const [safetyRecords, setSafetyRecords] = useState([]);

  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [addressForm, setAddressForm] = useState(initialAddress);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastRequestCode, setLastRequestCode] = useState('');

  // COLLECTION CENTRES
  const [centreSearch, setCentreSearch] = useState('');
  const [centreDistrict, setCentreDistrict] = useState('All Districts');

  const centreDistricts = [
    'All Districts',
    ...new Set(tamilNaduCentres.map((centre) => centre.district)),
  ];

  const filteredCentres = tamilNaduCentres.filter((centre) => {
    const matchesDistrict =
      centreDistrict === 'All Districts' ||
      centre.district === centreDistrict;

    const searchText =
      `${centre.name} ${centre.district} ${centre.address}`.toLowerCase();

    const matchesSearch = searchText.includes(
      centreSearch.trim().toLowerCase()
    );

    return matchesDistrict && matchesSearch;
  });

  // VALUE ESTIMATOR
  const [valuationItemId, setValuationItemId] = useState('');
  const [valuationResult, setValuationResult] = useState(null);
  const [valuationLoading, setValuationLoading] = useState(false);

  // SMART SCAN
  const [scanFile, setScanFile] = useState(null);
  const [scanPreview, setScanPreview] = useState('');

  // DATA SAFETY
  const [safetyItemId, setSafetyItemId] = useState('');
  const [backupConfirmed, setBackupConfirmed] = useState(false);
  const [resetConfirmed, setResetConfirmed] = useState(false);
  const [safetyNotes, setSafetyNotes] = useState('');
  const [safetySaving, setSafetySaving] = useState(false);

  // SAVED ADDRESS SELECTION
  const [selectedAddressId, setSelectedAddressId] = useState('');

  // FORM HANDLERS
  const setField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const setAddressField = (field, value) => {
    setAddressForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // AVAILABLE ITEMS
  const availableItems = useMemo(() => {
    const bookedIds = new Set(
      requests
        .filter((request) => request.status !== 'Cancelled')
        .flatMap((request) =>
          request.items.map((item) => Number(item.item_id))
        )
    );

    return allItems.filter(
      (item) => !bookedIds.has(Number(item.item_id))
    );
  }, [allItems, requests]);

  const pendingRequests = requests.filter(
    (request) =>
      !['Completed', 'Cancelled'].includes(request.status)
  );

  const filteredItems = allItems.filter((item) =>
    `${item.item_name} ${item.category}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const today = new Date().toLocaleDateString('en-CA');

  // LOAD ALL BACKEND DATA
  async function loadData() {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const results = await Promise.allSettled([
      apiRequest('/items'),
      apiRequest('/pickups'),
      apiRequest('/addresses'),
      apiRequest('/payments'),
      apiRequest('/payments/summary'),
      apiRequest('/data-safety'),
    ]);

    const [
      itemsResult,
      pickupsResult,
      addressesResult,
      paymentsResult,
      summaryResult,
      safetyResult,
    ] = results;

    if (itemsResult.status === 'fulfilled') {
      setAllItems(itemsResult.value.items || []);
    } else {
      console.error('Items loading error:', itemsResult.reason);
    }

    if (pickupsResult.status === 'fulfilled') {
      setRequests(
        groupPickupRequests(pickupsResult.value.pickups || [])
      );
    } else {
      console.error('Pickup loading error:', pickupsResult.reason);
    }

    if (addressesResult.status === 'fulfilled') {
      setAddresses(addressesResult.value.addresses || []);
    } else {
      console.error('Address loading error:', addressesResult.reason);
    }

    if (paymentsResult.status === 'fulfilled') {
      setPayments(paymentsResult.value.payments || []);
    } else {
      console.error('Payment loading error:', paymentsResult.reason);
    }

    if (summaryResult.status === 'fulfilled') {
      setPaymentSummary(summaryResult.value.summary || null);
    } else {
      console.error('Payment summary error:', summaryResult.reason);
    }

    if (safetyResult.status === 'fulfilled') {
      setSafetyRecords(safetyResult.value.records || []);
    } else {
      console.error('Data safety loading error:', safetyResult.reason);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (currentUser) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [currentUser]);

  // REGISTER E-WASTE
  async function registerItem(event) {
    event.preventDefault();
    setMessage('');

    if (!form.itemName.trim()) {
      setMessage('Please enter the device name.');
      return;
    }

    setSaving(true);

    try {
      const data = await apiRequest('/items', {
        method: 'POST',
        body: JSON.stringify({
          category: form.category,
          item_name: form.itemName.trim(),
          item_condition: form.condition,
          quantity: Number(form.quantity),
        }),
      });

      setMessage(
        data.message || 'Your e-waste item has been registered successfully!'
      );

      setForm((previous) => ({
        ...previous,
        itemName: '',
        quantity: '1',
      }));

      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  // SELECT ITEMS FOR PICKUP
  function toggleItem(itemId) {
    setSelectedItemIds((previous) =>
      previous.includes(itemId)
        ? previous.filter((id) => id !== itemId)
        : [...previous, itemId]
    );
  }

  // BOOK PICKUP
  async function bookPickup(event) {
    event.preventDefault();
    setMessage('');

    if (
      !form.address.trim() ||
      !form.date ||
      selectedItemIds.length === 0
    ) {
      setMessage(
        'Please enter your address, select a date and choose at least one item.'
      );
      return;
    }

    setSaving(true);

    try {
      const data = await apiRequest('/pickups', {
        method: 'POST',
        body: JSON.stringify({
          address: form.address.trim(),
          pickup_date: form.date,
          time_slot: form.slot,
          item_ids: selectedItemIds,
        }),
      });

      setLastRequestCode(data.request_code || '');
      setSelectedItemIds([]);

      setForm((previous) => ({
        ...previous,
        address: '',
        date: '',
      }));

      setSelectedAddressId('');

      await loadData();

      setActivePage('tracking');

      setMessage(
        `Pickup booked successfully! Your request code is ${data.request_code}.`
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  // ADD SAVED ADDRESS
  async function saveAddress(event) {
    event.preventDefault();
    setMessage('');

    if (
      !addressForm.address_line.trim() ||
      !addressForm.city.trim()
    ) {
      setMessage('Please enter your address line and city.');
      return;
    }

    setSaving(true);

    try {
      await apiRequest('/addresses', {
        method: 'POST',
        body: JSON.stringify(addressForm),
      });

      setAddressForm(initialAddress);
      setMessage('Your address has been saved successfully!');

      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  // SELECT SAVED ADDRESS
  function chooseSavedAddress(addressId) {
    setSelectedAddressId(addressId);

    const selected = addresses.find(
      (address) => String(address.address_id) === String(addressId)
    );

    if (!selected) return;

    const fullAddress = [
      selected.address_line,
      selected.city,
      selected.state,
      selected.pincode,
    ]
      .filter(Boolean)
      .join(', ');

    setField('address', fullAddress);
  }

  // SET DEFAULT ADDRESS
  async function makeDefaultAddress(addressId) {
    try {
      const data = await apiRequest(`/addresses/${addressId}/default`, {
        method: 'PATCH',
      });

      setMessage(data.message || 'Default address updated.');
      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  }

  // VALUE ESTIMATOR
  async function estimateValue(event) {
    event.preventDefault();
    setMessage('');
    setValuationResult(null);

    if (!valuationItemId) {
      setMessage('Please select a registered device first.');
      return;
    }

    setValuationLoading(true);

    try {
      const data = await apiRequest('/valuations/estimate', {
        method: 'POST',
        body: JSON.stringify({
          item_id: Number(valuationItemId),
        }),
      });

      setValuationResult(data.valuation || null);

      if (!data.valuation) {
        setMessage('The estimate was received, but no result was returned.');
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setValuationLoading(false);
    }
  }

  // SMART SCAN IMAGE PREVIEW
  function handleScanFile(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage('Please upload an image file.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Please choose an image smaller than 5 MB.');
      return;
    }

    if (scanPreview) {
      URL.revokeObjectURL(scanPreview);
    }

    setScanFile(file);
    setScanPreview(URL.createObjectURL(file));
    setMessage('');
  }

  function clearScan() {
    if (scanPreview) {
      URL.revokeObjectURL(scanPreview);
    }

    setScanFile(null);
    setScanPreview('');
  }

  useEffect(() => {
    return () => {
      if (scanPreview) {
        URL.revokeObjectURL(scanPreview);
      }
    };
  }, [scanPreview]);

  // LOAD EXISTING SAFETY RECORD INTO CHECKLIST
  function selectSafetyItem(itemId) {
    setSafetyItemId(String(itemId));

    const record = safetyRecords.find(
      (entry) => Number(entry.item_id) === Number(itemId)
    );

    setBackupConfirmed(Boolean(record?.backup_confirmed));
    setResetConfirmed(Boolean(record?.reset_confirmed));
    setSafetyNotes(record?.notes || '');
  }

  // SAVE DATA SAFETY CHECKLIST
  async function saveSafetyChecklist(event) {
    event.preventDefault();
    setMessage('');

    if (!safetyItemId) {
      setMessage('Please select a registered device.');
      return;
    }

    if (resetConfirmed && !backupConfirmed) {
      setMessage('Please confirm your data backup before confirming reset.');
      return;
    }

    setSafetySaving(true);

    try {
      const data = await apiRequest('/data-safety/update', {
        method: 'POST',
        body: JSON.stringify({
          item_id: Number(safetyItemId),
          backup_confirmed: backupConfirmed,
          reset_confirmed: resetConfirmed,
          notes: safetyNotes,
        }),
      });

      setMessage(data.message || 'Data safety checklist saved.');
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSafetySaving(false);
    }
  }

  // NAVIGATION
  function navigate(page) {
    setActivePage(page);
    setMenuOpen(false);
    setMessage('');
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setCurrentUser(null);
    setAllItems([]);
    setRequests([]);
    setAddresses([]);
    setPayments([]);
    setSafetyRecords([]);
    setSelectedItemIds([]);
    setLastRequestCode('');
    setActivePage('home');
    setMessage('');
  }

  // PAGE DETAILS
  const pageDetails = {
    home: {
      eyebrow: '',
      title: 'A little change. A greener tomorrow.',
      description: 'Give your old electronics a responsible next chapter.',
    },
    register: {
      eyebrow: 'DEVICE REGISTRATION',
      title: 'Every device deserves a second life.',
      description: 'Tell us about the electronics you are ready to recycle.',
    },
    pickup: {
      eyebrow: 'COLLECTION SERVICE',
      title: 'We will come to you.',
      description: 'Choose your devices and schedule a convenient collection.',
    },
    tracking: {
      eyebrow: 'YOUR COLLECTION JOURNEY',
      title: 'Every step, accounted for.',
      description: 'Follow the progress of your registered collection requests.',
    },
    centres: {
      eyebrow: 'RESPONSIBLE RECYCLING',
      title: 'Find your recycling destination.',
      description: 'Explore directory-listed e-waste recycler facilities across Tamil Nadu.',
    },
    valuation: {
      eyebrow: 'DEVICE VALUE',
      title: 'Discover what your device is worth.',
      description: 'Get an estimated value for your registered e-waste.',
    },
    scan: {
      eyebrow: 'SMART DEVICE SCAN',
      title: 'Let us take a closer look.',
      description: 'Upload a device image to preview it before registration.',
    },
    payments: {
      eyebrow: 'PAYMENT OVERVIEW',
      title: 'Your recycling rewards.',
      description: 'Keep track of your payment history and earnings.',
    },
    safety: {
      eyebrow: 'DEVICE PROTECTION',
      title: 'Protect your personal data.',
      description: 'Complete your device backup and factory-reset checklist.',
    },
  };

  const currentPage = pageDetails[activePage] || pageDetails.home;

  // AUTHENTICATION
  if (!currentUser) {
    return (
      <Auth
        onLogin={(user) => {
          setCurrentUser(user);
          setMessage('');
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <div className="app-layout">

        {/* SIDEBAR */}
        <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
          <div className="brand">
            <img
              src={logo}
              alt="SCRAPLY Logo"
              className="brand-logo"
            />

            <div>
              <div className="brand-name">SCRAPLY</div>
              <div className="brand-caption">A better afterlife</div>
            </div>

            <button
              className="mobile-close"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          <div className="nav-section">
            <p className="nav-label">WORKSPACE</p>

            <div className="nav-list">
              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    className={`nav-link ${
                      activePage === item.id ? 'active' : ''
                    }`}
                    onClick={() => navigate(item.id)}
                  >
                    <Icon size={18} strokeWidth={1.7} />
                    <span>{item.label}</span>

                    {activePage === item.id && (
                      <ChevronRight size={15} className="nav-arrow" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sidebar-bottom">
            <Leaf size={22} />
            <p>
              Small actions today can create a cleaner world tomorrow.
            </p>
            <span>THINK GREEN. LIVE BETTER.</span>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main-content">

          {/* TOPBAR */}
          <header className="topbar">
            <div className="topbar-left">
              <button
                className="mobile-menu"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={21} />
              </button>

              {activePage !== 'home' && (
                <div className="topbar-current">
                  {navigation.find((item) => item.id === activePage)?.label}
                </div>
              )}
            </div>

            <div className="topbar-right">
              <span className="welcome-user">
                {currentUser.full_name}
              </span>

              <button
                className="icon-button"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={18} />
              </button>

              <button
                className="logout-button"
                onClick={handleLogout}
                title="Logout"
              >
                Logout
              </button>
            </div>
          </header>

          {/* PAGE INTRODUCTION */}
          <section className="page-intro">
            {currentPage.eyebrow && (
              <div className="eyebrow">{currentPage.eyebrow}</div>
            )}

            <h1 className="page-title">{currentPage.title}</h1>
            <p className="page-description">{currentPage.description}</p>
          </section>

          {/* MESSAGE */}
          {message && (
            <div className="message-banner" role="status">
              <span>{message}</span>
              <button
                onClick={() => setMessage('')}
                aria-label="Dismiss"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* LOADING */}
          {loading ? (
            <div className="loading-panel">
              <Recycle size={28} className="loading-icon" />
              <p>Preparing your SCRAPLY space...</p>
            </div>
          ) : (
            <>

              {/* OVERVIEW */}
              {activePage === 'home' && (
                <>
                  <section className="hero-panel">
                    <div className="hero-content">
                      <div className="hero-tag">
                        <Leaf size={14} />
                        A MORE CIRCULAR FUTURE
                      </div>

                      <h2>
                        Old devices.
                        <br />
                        <em>New possibilities.</em>
                      </h2>

                      <p>
                        Your unused electronics can become tomorrow's
                        resources. Register them, schedule a collection
                        and let responsible recycling begin.
                      </p>

                      <div className="hero-actions">
                        <button
                          className="primary-button"
                          onClick={() => navigate('register')}
                        >
                          Register your e-waste
                          <ArrowUpRight size={16} />
                        </button>

                        <button
                          className="secondary-button"
                          onClick={() => navigate('pickup')}
                        >
                          Schedule a pickup
                        </button>
                      </div>
                    </div>

                    <div className="hero-decoration">
                      <div className="hero-circle">
                        <img
                          src={logo}
                          alt="SCRAPLY"
                          className="hero-logo"
                        />
                      </div>
                    </div>

                    <div className="hero-number">01 / 04</div>
                  </section>

                  <section className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-top">
                        <span className="stat-label">REGISTERED DEVICES</span>
                        <Package size={19} />
                      </div>
                      <div className="stat-value">{allItems.length}</div>
                      <span className="stat-footnote">
                        Items in your collection list
                      </span>
                    </div>

                    <div className="stat-card">
                      <div className="stat-top">
                        <span className="stat-label">PICKUP REQUESTS</span>
                        <Truck size={19} />
                      </div>
                      <div className="stat-value">{requests.length}</div>
                      <span className="stat-footnote">
                        Total collection bookings
                      </span>
                    </div>

                    <div className="stat-card">
                      <div className="stat-top">
                        <span className="stat-label">ACTIVE REQUESTS</span>
                        <Clock3 size={19} />
                      </div>
                      <div className="stat-value">
                        {pendingRequests.length}
                      </div>
                      <span className="stat-footnote">
                        Awaiting completion
                      </span>
                    </div>
                  </section>

                  <section className="home-lower-grid">
                    <div>
                      <div className="section-heading-row">
                        <div>
                          <div className="eyebrow">GET STARTED</div>
                          <h2 className="section-heading">
                            Make your next move.
                          </h2>
                        </div>
                      </div>

                      <div className="action-grid">
                        <button
                          className="action-card"
                          onClick={() => navigate('register')}
                        >
                          <div className="action-icon">
                            <PackagePlus size={23} />
                          </div>
                          <span>01 / REGISTER</span>
                          <strong>List your old devices</strong>
                          <ArrowUpRight size={18} className="action-arrow" />
                        </button>

                        <button
                          className="action-card"
                          onClick={() => navigate('pickup')}
                        >
                          <div className="action-icon">
                            <CalendarCheck size={23} />
                          </div>
                          <span>02 / SCHEDULE</span>
                          <strong>Arrange a collection</strong>
                          <ArrowUpRight size={18} className="action-arrow" />
                        </button>

                        <button
                          className="action-card"
                          onClick={() => navigate('tracking')}
                        >
                          <div className="action-icon">
                            <Truck size={23} />
                          </div>
                          <span>03 / FOLLOW UP</span>
                          <strong>Track your requests</strong>
                          <ArrowUpRight size={18} className="action-arrow" />
                        </button>
                      </div>
                    </div>

                    <aside className="eco-card">
                      <div className="eco-card-icon">
                        <Leaf size={24} />
                      </div>
                      <div className="eyebrow">A SMALL REMINDER</div>
                      <h3>
                        Responsible recycling starts before collection.
                      </h3>
                      <p>
                        Back up important files and remove personal
                        information from devices before handing them over.
                      </p>
                      <button
                        className="text-link"
                        onClick={() => navigate('safety')}
                      >
                        Explore data safety
                        <ArrowUpRight size={15} />
                      </button>
                    </aside>
                  </section>

                  <section className="recent-section">
                    <div className="section-heading-row">
                      <div>
                        <div className="eyebrow">YOUR LATEST ACTIVITY</div>
                        <h2 className="section-heading">
                          Recent collections
                        </h2>
                      </div>

                      <button
                        className="text-link"
                        onClick={() => navigate('tracking')}
                      >
                        View all
                        <ArrowUpRight size={15} />
                      </button>
                    </div>

                    {requests.length === 0 ? (
                      <div className="empty-state">
                        <Package size={30} />
                        <strong>No collection requests yet.</strong>
                        <p>Your pickup activity will appear here.</p>
                      </div>
                    ) : (
                      <div className="request-list">
                        {requests.slice(0, 3).map((request) => (
                          <div
                            className="request-row"
                            key={request.pickup_id}
                          >
                            <div className="request-icon">
                              <Truck size={20} />
                            </div>
                            <div className="request-info">
                              <strong>{request.request_code}</strong>
                              <span>
                                {request.items.length} item(s) ·{' '}
                                {formatDate(request.pickup_date)}
                              </span>
                            </div>
                            <span className="status-pill">
                              {request.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* REGISTER E-WASTE */}
              {activePage === 'register' && (
                <section className="content-grid register-layout">
                  <div className="content-card">
                    <div className="eyebrow">01 / DEVICE DETAILS</div>
                    <h2 className="section-heading">
                      Tell us what you have.
                    </h2>

                    <form onSubmit={registerItem}>
                      <div className="form-field">
                        <label>Device category</label>
                        <select
                          value={form.category}
                          onChange={(e) => setField('category', e.target.value)}
                        >
                          {categories.map((category) => (
                            <option key={category.name} value={category.name}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="form-field">
                        <label>Device name / model</label>
                        <input
                          value={form.itemName}
                          onChange={(e) => setField('itemName', e.target.value)}
                          placeholder="e.g. Samsung Galaxy S21"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label>Current condition</label>
                        <select
                          value={form.condition}
                          onChange={(e) => setField('condition', e.target.value)}
                        >
                          <option>Working</option>
                          <option>Used</option>
                          <option>Damaged</option>
                          <option>Not Working</option>
                        </select>
                      </div>

                      <div className="form-field">
                        <label>Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={form.quantity}
                          onChange={(e) => setField('quantity', e.target.value)}
                          required
                        />
                      </div>

                      <button
                        className="primary-button"
                        type="submit"
                        disabled={saving}
                      >
                        {saving ? 'Registering...' : 'Register device'}
                        <ArrowUpRight size={16} />
                      </button>
                    </form>
                  </div>

                  <div className="content-card registered-card">
                    <div className="eyebrow">YOUR DEVICE INVENTORY</div>
                    <h2 className="section-heading">Registered devices</h2>
                    <p className="page-description">
                      All your registered devices, including those already
                      booked for collection.
                    </p>

                    <div className="search-field">
                      <Search size={17} />
                      <input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search devices..."
                      />
                    </div>

                    {filteredItems.length === 0 ? (
                      <div className="empty-state">
                        <Package size={28} />
                        <p>No registered devices found.</p>
                      </div>
                    ) : (
                      <div className="inventory-list">
                        {filteredItems.map((item) => {
                          const booked = requests.some((request) =>
                            request.status !== 'Cancelled' &&
                            request.items.some(
                              (entry) =>
                                Number(entry.item_id) === Number(item.item_id)
                            )
                          );

                          return (
                            <div className="inventory-row" key={item.item_id}>
                              <div className="request-icon">
                                <Package size={19} />
                              </div>
                              <div className="request-info">
                                <strong>{item.item_name}</strong>
                                <span>
                                  {item.category} · {item.item_condition}
                                </span>
                              </div>
                              <span
                                className={`status-pill ${
                                  booked ? 'booked-pill' : ''
                                }`}
                              >
                                {booked ? 'Booked' : 'Available'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* BOOK A PICKUP */}
              {activePage === 'pickup' && (
                <section className="content-card">
                  <div className="eyebrow">02 / COLLECTION DETAILS</div>
                  <h2 className="section-heading">
                    Plan a convenient pickup.
                  </h2>

                  {availableItems.length === 0 ? (
                    <div className="empty-state">
                      <Package size={30} />
                      <strong>No available registered devices.</strong>
                      <p>
                        Register a device first, or check your existing bookings.
                      </p>
                      <button
                        className="primary-button"
                        onClick={() => navigate('register')}
                      >
                        Register a device
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={bookPickup}>
                      <div className="eyebrow">SELECT YOUR DEVICES</div>

                      <div className="select-item-list">
                        {availableItems.map((item) => (
                          <label className="select-item" key={item.item_id}>
                            <input
                              type="checkbox"
                              checked={selectedItemIds.includes(item.item_id)}
                              onChange={() => toggleItem(item.item_id)}
                            />
                            <div>
                              <strong>{item.item_name}</strong>
                              <span>
                                {item.category} · {item.item_condition}
                              </span>
                            </div>
                            <Package size={19} />
                          </label>
                        ))}
                      </div>

                      {addresses.length > 0 && (
                        <div className="form-field">
                          <label>Choose a saved address</label>
                          <select
                            value={selectedAddressId}
                            onChange={(e) => chooseSavedAddress(e.target.value)}
                          >
                            <option value="">Enter a new address</option>
                            {addresses.map((address) => (
                              <option
                                key={address.address_id}
                                value={address.address_id}
                              >
                                {address.address_line}, {address.city}
                                {Number(address.is_default) === 1
                                  ? ' (Default)'
                                  : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="pickup-form-grid">
                        <div className="form-field">
                          <label>Pickup address</label>
                          <textarea
                            value={form.address}
                            onChange={(e) => {
                              setField('address', e.target.value);
                              setSelectedAddressId('');
                            }}
                            placeholder="Enter your complete pickup address"
                            required
                          />
                        </div>

                        <div className="form-field">
                          <label>Preferred collection date</label>
                          <input
                            type="date"
                            min={today}
                            value={form.date}
                            onChange={(e) => setField('date', e.target.value)}
                            required
                          />
                        </div>

                        <div className="form-field">
                          <label>Preferred time slot</label>
                          <select
                            value={form.slot}
                            onChange={(e) => setField('slot', e.target.value)}
                          >
                            <option>10 AM – 12 PM</option>
                            <option>12 PM – 2 PM</option>
                            <option>2 PM – 4 PM</option>
                            <option>4 PM – 6 PM</option>
                          </select>
                        </div>
                      </div>

                      <button
                        className="primary-button"
                        type="submit"
                        disabled={saving}
                      >
                        {saving ? 'Booking...' : 'Confirm pickup request'}
                        <ArrowUpRight size={16} />
                      </button>
                    </form>
                  )}

                  <div className="divider-line" />

                  <div className="eyebrow">SAVED LOCATIONS</div>
                  <h2 className="section-heading">Save a new address.</h2>

                  <form onSubmit={saveAddress}>
                    <div className="pickup-form-grid">
                      <div className="form-field">
                        <label>Address line</label>
                        <input
                          value={addressForm.address_line}
                          onChange={(e) =>
                            setAddressField('address_line', e.target.value)
                          }
                          placeholder="House number, street, area"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label>City</label>
                        <input
                          value={addressForm.city}
                          onChange={(e) =>
                            setAddressField('city', e.target.value)
                          }
                          placeholder="City"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label>State</label>
                        <input
                          value={addressForm.state}
                          onChange={(e) =>
                            setAddressField('state', e.target.value)
                          }
                          placeholder="State"
                        />
                      </div>

                      <div className="form-field">
                        <label>Pincode</label>
                        <input
                          value={addressForm.pincode}
                          onChange={(e) =>
                            setAddressField('pincode', e.target.value)
                          }
                          placeholder="Pincode"
                        />
                      </div>
                    </div>

                    <label className="select-item">
                      <input
                        type="checkbox"
                        checked={addressForm.is_default}
                        onChange={(e) =>
                          setAddressField('is_default', e.target.checked)
                        }
                      />
                      <div>
                        <strong>Make this my default address</strong>
                        <span>Use this address as your preferred location.</span>
                      </div>
                    </label>

                    <button
                      className="secondary-button"
                      type="submit"
                      disabled={saving}
                    >
                      <Save size={16} />
                      {saving ? 'Saving...' : 'Save address'}
                    </button>
                  </form>

                  {addresses.length > 0 && (
                    <div className="inventory-list">
                      {addresses.map((address) => (
                        <div className="inventory-row" key={address.address_id}>
                          <div className="request-icon">
                            <MapPinned size={19} />
                          </div>
                          <div className="request-info">
                            <strong>{address.address_line}</strong>
                            <span>
                              {[address.city, address.state, address.pincode]
                                .filter(Boolean)
                                .join(', ')}
                            </span>
                          </div>
                          {Number(address.is_default) === 1 ? (
                            <span className="status-pill">Default</span>
                          ) : (
                            <button
                              className="text-link"
                              type="button"
                              onClick={() =>
                                makeDefaultAddress(address.address_id)
                              }
                            >
                              Set default
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* TRACK REQUESTS */}
              {activePage === 'tracking' && (
                <section className="content-card">
                  <div className="eyebrow">03 / REQUEST HISTORY</div>
                  <h2 className="section-heading">
                    Your collection requests.
                  </h2>

                  {lastRequestCode && (
                    <div className="success-panel">
                      <CheckCircle2 size={22} />
                      <div>
                        <strong>Your pickup request has been created.</strong>
                        <p>Reference: {lastRequestCode}</p>
                      </div>
                    </div>
                  )}

                  {requests.length === 0 ? (
                    <div className="empty-state">
                      <Truck size={30} />
                      <strong>No pickup requests yet.</strong>
                      <p>
                        Once you book a collection, its progress appears here.
                      </p>
                    </div>
                  ) : (
                    <div className="tracking-list">
                      {requests.map((request) => (
                        <article
                          className="tracking-card"
                          key={request.pickup_id}
                        >
                          <div className="tracking-header">
                            <div>
                              <div className="eyebrow">REQUEST REFERENCE</div>
                              <h3>{request.request_code}</h3>
                            </div>
                            <span className="status-pill">
                              {request.status}
                            </span>
                          </div>

                          <div className="tracking-details">
                            <div>
                              <span>COLLECTION DATE</span>
                              <strong>{formatDate(request.pickup_date)}</strong>
                            </div>
                            <div>
                              <span>TIME SLOT</span>
                              <strong>{request.time_slot}</strong>
                            </div>
                            <div>
                              <span>ADDRESS</span>
                              <strong>{request.address}</strong>
                            </div>
                          </div>

                          <div className="tracking-items">
                            <strong>Devices in this request</strong>
                            {request.items.map((item) => (
                              <div key={item.item_id}>
                                {item.item_name} · {item.category}
                              </div>
                            ))}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* COLLECTION CENTRES - TAMIL NADU ONLY */}
              {activePage === 'centres' && (
                <>
                  <section className="content-card">
                    <div className="eyebrow">TAMIL NADU DIRECTORY</div>
                    <h2 className="section-heading">
                      Find an e-waste recycler.
                    </h2>

                    <p className="page-description">
                      Explore recycler facilities listed in the Tamil Nadu
                      Pollution Control Board's 2025 directory.
                    </p>

                    <div className="centre-filter-grid">
                      <div className="search-field">
                        <Search size={18} />
                        <input
                          type="text"
                          value={centreSearch}
                          onChange={(e) => setCentreSearch(e.target.value)}
                          placeholder="Search by name, address or district..."
                        />
                      </div>

                      <div className="form-field">
                        <label>Filter by district</label>
                        <select
                          value={centreDistrict}
                          onChange={(e) => setCentreDistrict(e.target.value)}
                        >
                          {centreDistricts.map((district) => (
                            <option key={district} value={district}>
                              {district}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="centre-results-heading">
                      <span>
                        {filteredCentres.length} facilities found
                      </span>
                      <span className="centre-location-tag">
                        <MapPin size={14} />
                        Tamil Nadu only
                      </span>
                    </div>

                    {filteredCentres.length === 0 ? (
                      <div className="empty-state">
                        <Search size={30} />
                        <strong>No matching facilities found.</strong>
                        <p>
                          Try another search term or select a different district.
                        </p>
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => {
                            setCentreSearch('');
                            setCentreDistrict('All Districts');
                          }}
                        >
                          <RotateCcw size={15} />
                          Clear filters
                        </button>
                      </div>
                    ) : (
                      <div className="centre-list">
                        {filteredCentres.map((centre, index) => {
                          const mapsUrl =
                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${centre.name}, ${centre.address}`
                            )}`;

                          return (
                            <article
                              className="centre-card"
                              key={centre.name}
                            >
                              <div className="centre-card-top">
                                <div className="centre-icon">
                                  <Building2 size={22} />
                                </div>

                                <span className="centre-number">
                                  {String(index + 1).padStart(2, '0')}
                                </span>
                              </div>

                              <div className="centre-card-content">
                                <span className="centre-district">
                                  {centre.district}, Tamil Nadu
                                </span>

                                <h3>{centre.name}</h3>

                                <div className="centre-detail">
                                  <MapPin size={16} />
                                  <span>{centre.address}</span>
                                </div>

                                <div className="centre-detail">
                                  <Phone size={16} />
                                  <span>
                                    {centre.contact} · {centre.phone}
                                  </span>
                                </div>
                              </div>

                              <div className="centre-card-actions">
                                <a
                                  className="secondary-button"
                                  href={`tel:${centre.phone}`}
                                >
                                  <Phone size={15} />
                                  Call
                                </a>

                                <a
                                  className="primary-button"
                                  href={mapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Directions
                                  <ExternalLink size={15} />
                                </a>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  <section className="content-card centre-notice">
                    <div className="success-panel">
                      <AlertCircle size={21} />
                      <div>
                        <strong>Important before visiting</strong>
                        <p>
                          These are recycler facilities listed in the TNPCB
                          2025 directory. They are not necessarily public
                          walk-in collection centres. Call the facility first
                          to confirm its current authorisation, operating
                          hours, accepted e-waste and whether household
                          drop-offs are permitted.
                        </p>
                      </div>
                    </div>

                    <p className="page-description">
                      Directory information may change. Verify details with
                      the Tamil Nadu Pollution Control Board before making
                      a visit.
                    </p>
                  </section>
                </>
              )}

              {/* VALUE ESTIMATOR */}
              {activePage === 'valuation' && (
                <section className="content-grid">
                  <div className="content-card">
                    <div className="eyebrow">01 / SELECT YOUR DEVICE</div>
                    <h2 className="section-heading">
                      Estimate your e-waste value.
                    </h2>

                    {allItems.length === 0 ? (
                      <div className="empty-state">
                        <Calculator size={30} />
                        <strong>No registered devices found.</strong>
                        <p>Register a device before requesting an estimate.</p>
                        <button
                          className="primary-button"
                          onClick={() => navigate('register')}
                        >
                          Register a device
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={estimateValue}>
                        <div className="form-field">
                          <label>Select a registered device</label>
                          <select
                            value={valuationItemId}
                            onChange={(e) => {
                              setValuationItemId(e.target.value);
                              setValuationResult(null);
                            }}
                            required
                          >
                            <option value="">Choose a device</option>
                            {allItems.map((item) => (
                              <option
                                key={item.item_id}
                                value={item.item_id}
                              >
                                {item.item_name} — {item.category}
                              </option>
                            ))}
                          </select>
                        </div>

                        <p className="page-description">
                          The estimate is calculated using the category,
                          condition and quantity saved for your device.
                        </p>

                        <button
                          className="primary-button"
                          type="submit"
                          disabled={valuationLoading}
                        >
                          <Calculator size={17} />
                          {valuationLoading
                            ? 'Calculating...'
                            : 'Calculate estimated value'}
                        </button>
                      </form>
                    )}
                  </div>

                  <div className="content-card">
                    <div className="eyebrow">YOUR ESTIMATE</div>
                    <h2 className="section-heading">Estimated value.</h2>

                    {valuationResult ? (
                      <div className="valuation-result">
                        <div className="request-icon">
                          <IndianRupee size={24} />
                        </div>

                        <h3>{valuationResult.item_name}</h3>
                        <p>
                          {valuationResult.category} ·{' '}
                          {valuationResult.condition}
                        </p>

                        <div className="valuation-range">
                          <span>Estimated value range</span>
                          <strong>
                            {formatCurrency(valuationResult.estimated_min)}
                            {' – '}
                            {formatCurrency(valuationResult.estimated_max)}
                          </strong>
                        </div>

                        <div className="tracking-details">
                          <div>
                            <span>QUANTITY</span>
                            <strong>{valuationResult.quantity}</strong>
                          </div>
                          <div>
                            <span>STATUS</span>
                            <strong>
                              {valuationResult.valuation_status}
                            </strong>
                          </div>
                        </div>

                        <p className="page-description">
                          This is an estimated value, not a guaranteed payment.
                          Final value may depend on inspection and collection
                          conditions.
                        </p>
                      </div>
                    ) : (
                      <div className="empty-state">
                        <IndianRupee size={30} />
                        <strong>Your estimate will appear here.</strong>
                        <p>
                          Select one of your registered devices and calculate
                          its estimated value.
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* SMART SCAN */}
              {activePage === 'scan' && (
                <section className="content-grid">
                  <div className="content-card">
                    <div className="eyebrow">01 / UPLOAD DEVICE IMAGE</div>
                    <h2 className="section-heading">
                      Add a picture of your device.
                    </h2>

                    <p className="page-description">
                      Upload a clear photo of the electronic item you want to
                      recycle. You can preview it before registering the item.
                    </p>

                    <label className="scan-upload-area">
                      <Upload size={32} />
                      <strong>Choose an image</strong>
                      <span>JPG, PNG or WEBP · Maximum 5 MB</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScanFile}
                        hidden
                      />
                    </label>

                    {scanFile && (
                      <div className="inventory-row">
                        <div className="request-icon">
                          <ImageIcon size={20} />
                        </div>
                        <div className="request-info">
                          <strong>{scanFile.name}</strong>
                          <span>
                            {(scanFile.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </div>
                        <button
                          className="text-link"
                          onClick={clearScan}
                          type="button"
                        >
                          Remove
                        </button>
                      </div>
                    )}

                    {scanPreview && (
                      <button
                        className="secondary-button"
                        onClick={() => {
                          clearScan();
                          setMessage('Image removed.');
                        }}
                        type="button"
                      >
                        <RotateCcw size={16} />
                        Clear image
                      </button>
                    )}
                  </div>

                  <div className="content-card">
                    <div className="eyebrow">02 / IMAGE PREVIEW</div>
                    <h2 className="section-heading">Your device image.</h2>

                    {scanPreview ? (
                      <div className="scan-preview">
                        <img src={scanPreview} alt="Uploaded device preview" />
                        <div className="success-panel">
                          <CheckCircle2 size={20} />
                          <div>
                            <strong>Image uploaded successfully.</strong>
                            <p>
                              Your image is ready for preview. Automatic device
                              recognition is not connected yet.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="empty-state">
                        <ScanLine size={32} />
                        <strong>No image selected.</strong>
                        <p>Your uploaded device image will appear here.</p>
                      </div>
                    )}

                    <button
                      className="primary-button"
                      onClick={() => navigate('register')}
                    >
                      Continue to device registration
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </section>
              )}

              {/* PAYMENTS */}
              {activePage === 'payments' && (
                <>
                  <section className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-top">
                        <span className="stat-label">TOTAL EARNED</span>
                        <IndianRupee size={19} />
                      </div>
                      <div className="stat-value">
                        {formatCurrency(paymentSummary?.total_earned)}
                      </div>
                      <span className="stat-footnote">
                        Payments marked as paid
                      </span>
                    </div>

                    <div className="stat-card">
                      <div className="stat-top">
                        <span className="stat-label">PROCESSING</span>
                        <Clock3 size={19} />
                      </div>
                      <div className="stat-value">
                        {formatCurrency(paymentSummary?.amount_processing)}
                      </div>
                      <span className="stat-footnote">
                        Pending or approved payments
                      </span>
                    </div>

                    <div className="stat-card">
                      <div className="stat-top">
                        <span className="stat-label">PAYMENT RECORDS</span>
                        <History size={19} />
                      </div>
                      <div className="stat-value">
                        {paymentSummary?.total_payments ?? payments.length}
                      </div>
                      <span className="stat-footnote">
                        Total payment records
                      </span>
                    </div>
                  </section>

                  <section className="content-card">
                    <div className="eyebrow">PAYMENT HISTORY</div>
                    <h2 className="section-heading">
                      Your recycling payments.
                    </h2>

                    {payments.length === 0 ? (
                      <div className="empty-state">
                        <Wallet size={30} />
                        <strong>No payment records yet.</strong>
                        <p>
                          Payment details will appear here when a payment is
                          created for one of your completed collections.
                        </p>
                      </div>
                    ) : (
                      <div className="tracking-list">
                        {payments.map((payment) => (
                          <article
                            className="tracking-card"
                            key={payment.payment_id}
                          >
                            <div className="tracking-header">
                              <div>
                                <div className="eyebrow">
                                  PAYMENT #{payment.payment_id}
                                </div>
                                <h3>{formatCurrency(payment.amount)}</h3>
                              </div>
                              <span className="status-pill">
                                {payment.payment_status}
                              </span>
                            </div>

                            <div className="tracking-details">
                              <div>
                                <span>REQUEST CODE</span>
                                <strong>{payment.request_code || '—'}</strong>
                              </div>
                              <div>
                                <span>METHOD</span>
                                <strong>
                                  {payment.payment_method || 'Not specified'}
                                </strong>
                              </div>
                              <div>
                                <span>CREATED ON</span>
                                <strong>{formatDate(payment.created_at)}</strong>
                              </div>
                              <div>
                                <span>PAID ON</span>
                                <strong>
                                  {payment.paid_at
                                    ? formatDate(payment.paid_at)
                                    : 'Not paid yet'}
                                </strong>
                              </div>
                            </div>

                            {payment.transaction_reference && (
                              <div className="tracking-items">
                                <strong>Transaction reference</strong>
                                <div>{payment.transaction_reference}</div>
                              </div>
                            )}
                          </article>
                        ))}
                      </div>
                    )}

                    <div className="success-panel">
                      <AlertCircle size={20} />
                      <div>
                        <strong>Payment information</strong>
                        <p>
                          SCRAPLY currently displays payment records. Actual
                          money transfers are handled separately; this page
                          does not initiate a bank or UPI transfer.
                        </p>
                      </div>
                    </div>
                  </section>
                </>
              )}

              {/* DATA SAFETY CENTRE */}
              {activePage === 'safety' && (
                <section className="content-grid">
                  <div className="content-card">
                    <div className="eyebrow">01 / SELECT YOUR DEVICE</div>
                    <h2 className="section-heading">
                      Prepare your device safely.
                    </h2>

                    {allItems.length === 0 ? (
                      <div className="empty-state">
                        <ShieldCheck size={30} />
                        <strong>No registered devices found.</strong>
                        <p>
                          Register your device before starting its data safety
                          checklist.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={saveSafetyChecklist}>
                        <div className="form-field">
                          <label>Registered device</label>
                          <select
                            value={safetyItemId}
                            onChange={(e) => selectSafetyItem(e.target.value)}
                            required
                          >
                            <option value="">Select a device</option>
                            {allItems.map((item) => (
                              <option
                                key={item.item_id}
                                value={item.item_id}
                              >
                                {item.item_name} — {item.category}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="safety-checklist">
                          <label className="select-item">
                            <input
                              type="checkbox"
                              checked={backupConfirmed}
                              onChange={(e) => {
                                setBackupConfirmed(e.target.checked);
                                if (!e.target.checked) {
                                  setResetConfirmed(false);
                                }
                              }}
                            />
                            <div>
                              <strong>My important data is backed up</strong>
                              <span>
                                Save photos, documents and other important files
                                before resetting your device.
                              </span>
                            </div>
                            <FileCheck size={20} />
                          </label>

                          <label className="select-item">
                            <input
                              type="checkbox"
                              checked={resetConfirmed}
                              disabled={!backupConfirmed}
                              onChange={(e) =>
                                setResetConfirmed(e.target.checked)
                              }
                            />
                            <div>
                              <strong>My device has been factory reset</strong>
                              <span>
                                Confirm only after completing the factory reset
                                on your device.
                              </span>
                            </div>
                            <RotateCcw size={20} />
                          </label>
                        </div>

                        <div className="form-field">
                          <label>Additional notes (optional)</label>
                          <textarea
                            value={safetyNotes}
                            onChange={(e) => setSafetyNotes(e.target.value)}
                            placeholder="Add any relevant notes..."
                          />
                        </div>

                        <button
                          className="primary-button"
                          type="submit"
                          disabled={safetySaving}
                        >
                          <Save size={16} />
                          {safetySaving ? 'Saving...' : 'Save safety checklist'}
                        </button>
                      </form>
                    )}
                  </div>

                  <div className="content-card">
                    <div className="eyebrow">02 / SAFETY STATUS</div>
                    <h2 className="section-heading">
                      Your device safety records.
                    </h2>

                    {safetyRecords.length === 0 ? (
                      <div className="empty-state">
                        <ShieldCheck size={30} />
                        <strong>No safety records yet.</strong>
                        <p>
                          Select a device and save its checklist to see its
                          status here.
                        </p>
                      </div>
                    ) : (
                      <div className="inventory-list">
                        {safetyRecords.map((record) => (
                          <div
                            className="tracking-card"
                            key={record.safety_id}
                          >
                            <div className="tracking-header">
                              <div>
                                <strong>{record.item_name}</strong>
                                <p>{record.category}</p>
                              </div>
                              <span className="status-pill">
                                {record.erasure_status}
                              </span>
                            </div>

                            <div className="tracking-details">
                              <div>
                                <span>BACKUP</span>
                                <strong>
                                  {record.backup_confirmed
                                    ? 'Confirmed'
                                    : 'Not confirmed'}
                                </strong>
                              </div>
                              <div>
                                <span>FACTORY RESET</span>
                                <strong>
                                  {record.reset_confirmed
                                    ? 'Confirmed'
                                    : 'Not confirmed'}
                                </strong>
                              </div>
                            </div>

                            {record.notes && (
                              <div className="tracking-items">
                                <strong>Notes</strong>
                                <p>{record.notes}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="success-panel">
                      <AlertCircle size={20} />
                      <div>
                        <strong>Important safety reminder</strong>
                        <p>
                          This checklist records your confirmations. It does
                          not remotely erase your device or generate a certified
                          data-erasure certificate.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              )}

            </>
          )}

          {/* FOOTER */}
          <footer className="footer">
            <div className="footer-brand">
              <img
                src={logo}
                alt="SCRAPLY Logo"
                className="footer-logo"
              />
              <strong>SCRAPLY</strong>
            </div>

            <span>Building a cleaner and greener tomorrow.</span>
            <span>THINK CIRCULAR.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
