import React, { useState, useMemo, useEffect } from 'react';
import {
  Leaf, Users, Sparkles, Sliders, ShieldAlert, CheckCircle2,
  Plus, Trash2, HeartHandshake, Play, ExternalLink, Copy, Check,
  Info, X, Utensils, RefreshCw, Award, ShoppingCart, AlertTriangle, Refrigerator
} from 'lucide-react';

const CUISINE_CHIPS = [
  'South Indian', 'Andhra', 'Kerala', 'North Indian', 'Hyderabadi',
  'Mexican / Tex-Mex', 'Italian', 'American BBQ', 'Mediterranean', 'Thai'
];

const DIETARY_TAGS = [
  'No Sweets / Sugar-Free', 'Vegetarian', 'Vegan', 'Gluten-Free',
  'Dairy-Free', 'Low-Carb / Keto', 'No Spicy', 'Nut Allergy'
];

const APPETITE_FACTORS = {
  'Light (0.65x)': 0.65,
  'Regular (1.0x)': 1.0,
  'Hearty (1.25x)': 1.25,
};

const MENU_UNIT_OPTIONS = [
  'lbs',
  'Small Tray',
  'Medium Tray',
  'Large Tray',
  'trays',
  'pieces',
  'quarts',
];

const UNIT_LBS_FACTOR = {
  lbs: 1,
  'Small Tray': 4,
  'Medium Tray': 7,
  'Large Tray': 12,
  trays: 8,
  quarts: 2,
  pieces: 0.25,
};

const isTrayUnit = (unit) => ['Small Tray', 'Medium Tray', 'Large Tray', 'trays'].includes(unit);

const itemToLbs = (item) => item.quantity * (UNIT_LBS_FACTOR[item.unit] ?? 0.25);

const SAMPLE_MENUS = {
  'South Indian': [
    { id: '1', name: 'Chicken Dum Biryani', category: 'Main (Non-Veg)', quantity: 1, unit: 'Medium Tray', wasteRisk: 'Medium' },
    { id: '2', name: 'Paneer Butter Masala', category: 'Main (Veg)', quantity: 5, unit: 'lbs', wasteRisk: 'Medium' },
    { id: '3', name: 'Idli & Sambar', category: 'Side / Rice / Bread', quantity: 36, unit: 'pieces', wasteRisk: 'Low' },
    { id: '4', name: 'Onion Raita', category: 'Appetizer', quantity: 3, unit: 'quarts', wasteRisk: 'High' },
    { id: '5', name: 'Gulab Jamun', category: 'Dessert / Sweet', quantity: 28, unit: 'pieces', wasteRisk: 'Low' },
  ],
  'American BBQ': [
    { id: '1', name: 'Smoked Brisket', category: 'Main (Non-Veg)', quantity: 9, unit: 'lbs', wasteRisk: 'Medium' },
    { id: '2', name: 'Grilled Veggie Skewers', category: 'Main (Veg)', quantity: 20, unit: 'pieces', wasteRisk: 'Medium' },
    { id: '3', name: 'Potato Salad (Mayo)', category: 'Appetizer', quantity: 5, unit: 'lbs', wasteRisk: 'High' },
    { id: '4', name: 'Cornbread Muffins', category: 'Side / Rice / Bread', quantity: 24, unit: 'pieces', wasteRisk: 'Low' },
    { id: '5', name: 'Chocolate Brownies', category: 'Dessert / Sweet', quantity: 24, unit: 'pieces', wasteRisk: 'Low' },
  ],
};

const SAMPLE_GROCERY_CART = [
  { id: 'gr1', name: 'Fresh Baby Spinach (16 oz tub)', category: 'Fresh Produce', quantity: 2, unit: 'tubs', wasteRisk: 'High', checked: false },
  { id: 'gr2', name: 'Fresh Cilantro / Coriander', category: 'Fresh Produce', quantity: 3, unit: 'bunches', wasteRisk: 'High', checked: false },
  { id: 'gr3', name: 'Roma Tomatoes', category: 'Fresh Produce', quantity: 4, unit: 'lbs', wasteRisk: 'High', checked: false },
  { id: 'gr4', name: 'Bulk Avocados', category: 'Fresh Produce', quantity: 6, unit: 'pieces', wasteRisk: 'High', checked: false },
  { id: 'gr5', name: 'Whole Milk', category: 'Dairy & Eggs', quantity: 2, unit: 'gallons', wasteRisk: 'Medium', checked: false },
  { id: 'gr6', name: 'Chicken Breast (Family Pack)', category: 'Meat / Protein', quantity: 5, unit: 'lbs', wasteRisk: 'High', checked: false },
  { id: 'gr7', name: 'Sandwich Bread', category: 'Bakery', quantity: 2, unit: 'loaves', wasteRisk: 'Medium', checked: false },
];

const PANTRY_QUICK_CHIPS = ['Spinach', 'Onions', 'Tomatoes', 'Half Milk', 'Yogurt', 'Eggs', 'Leftover Rice', 'Cilantro', 'Bread'];

const VIDEOS = [
  {
    id: 'BQqADbh_R1c',
    title: 'Food waste is fuelling climate change',
    channel: 'UN Environment Programme',
    url: 'https://www.youtube.com/watch?v=BQqADbh_R1c',
  },
  {
    id: 'TVP3j7_W7og',
    title: 'Food Waste, Global Hunger & You | #StopTheWaste',
    channel: 'World Food Programme',
    url: 'https://www.youtube.com/watch?v=TVP3j7_W7og',
  },
  {
    id: 'ishA6kry8nc',
    title: 'Food Waste: The Hidden Cost of the Food We Throw Out',
    channel: 'ClimateScience',
    url: 'https://www.youtube.com/watch?v=ishA6kry8nc',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('groceries'); // groceries | customizer | suggest | impact
  const [eventType, setEventType] = useState('Host a Party');
  const [cuisine, setCuisine] = useState('South Indian');

  // General Guests
  const [generalGuests, setGeneralGuests] = useState({ men: 6, women: 6, kids: 3 });

  // Known Guests (Per-Person Dietary & Appetite)
  const [knownGuests, setKnownGuests] = useState([
    { id: 'g1', name: 'Uncle Raj', appetite: 'Regular (1.0x)', tags: ['No Sweets / Sugar-Free'], note: 'Skips all desserts' },
    { id: 'g2', name: 'Priya', appetite: 'Light (0.65x)', tags: ['Vegetarian'], note: 'Always eats light portions' },
  ]);
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestAppetite, setNewGuestAppetite] = useState('Regular (1.0x)');
  const [newGuestTags, setNewGuestTags] = useState([]);
  const [newGuestNote, setNewGuestNote] = useState('');

  // Frequent Guests persisted in localStorage
  const [frequentGuests, setFrequentGuests] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ff_frequent_guests') || '[]'); } catch { return []; }
  });

  // Menu Items
  const [menuItems, setMenuItems] = useState(SAMPLE_MENUS['South Indian']);
  const [newDish, setNewDish] = useState({ name: '', category: 'Main (Veg)', quantity: 4, unit: 'lbs', wasteRisk: 'Medium' });

  // GROCERIES WASTE REDUCER STATE
  const [household, setHousehold] = useState({ adults: 2, kids: 2 });
  const [tripDays, setTripDays] = useState(7);
  const [mealsEatingOut, setMealsEatingOut] = useState(2);
  const [pantryItems, setPantryItems] = useState('Half Milk, Onions, Leftover Rice');
  const [groceryCart, setGroceryCart] = useState(SAMPLE_GROCERY_CART);
  const [initialGroceryBaselineLbs, setInitialGroceryBaselineLbs] = useState(() =>
    SAMPLE_GROCERY_CART.reduce((sum, i) => sum + (i.unit === 'lbs' ? i.quantity : i.quantity * 0.8), 0)
  );
  const [newGrocery, setNewGrocery] = useState({ name: '', category: 'Fresh Produce', quantity: 2, unit: 'lbs', wasteRisk: 'High' });
  const [groceryAudit, setGroceryAudit] = useState(null);

  // AI Audit State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [auditResult, setAuditResult] = useState(null);
  const [resultTab, setResultTab] = useState('audit'); // audit | organize | leftovers

  // Impact & Modals
  const [showRiskModal, setShowRiskModal] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [pledgedStats, setPledgedStats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ff_impact_stats') || '{"foodLbs":0,"meals":0}');
    } catch {
      return { foodLbs: 0, meals: 0 };
    }
  });

  useEffect(() => {
    localStorage.setItem('ff_frequent_guests', JSON.stringify(frequentGuests));
  }, [frequentGuests]);

  useEffect(() => {
    localStorage.setItem('ff_impact_stats', JSON.stringify(pledgedStats));
  }, [pledgedStats]);

  // Live Category-Aware Portion Math
  const portionSummary = useMemo(() => {
    const genPE = generalGuests.men * 1.15 + generalGuests.women * 0.85 + generalGuests.kids * 0.55;
    let knownPE = 0;
    let dessertPE = genPE;
    let nonVegPE = genPE;

    knownGuests.forEach((g) => {
      const f = APPETITE_FACTORS[g.appetite] || 1.0;
      knownPE += f;
      const skipsSweets = g.tags.includes('No Sweets / Sugar-Free') || g.tags.includes('Low-Carb / Keto');
      const isVeg = g.tags.includes('Vegetarian') || g.tags.includes('Vegan');
      if (!skipsSweets) dessertPE += f;
      if (!isVeg) nonVegPE += f;
    });

    const totalHeadcount = generalGuests.men + generalGuests.women + generalGuests.kids + knownGuests.length;
    return {
      totalHeadcount,
      overallPE: Number((genPE + knownPE).toFixed(2)),
      dessertPE: Number(dessertPE.toFixed(2)),
      nonVegPE: Number(nonVegPE.toFixed(2)),
    };
  }, [generalGuests, knownGuests]);

  // With App vs Without App Savings Calculation (adapts to Groceries vs Event tab)
  const savings = useMemo(() => {
    if (activeTab === 'groceries') {
      const currentLbs = groceryCart.reduce((sum, i) => sum + (i.unit === 'lbs' ? i.quantity : i.quantity * 0.8), 0);
      const baselineLbs = Number(Math.max(initialGroceryBaselineLbs, currentLbs * 1.28).toFixed(1));
      const savedLbs = Math.max(0.5, Number((baselineLbs - currentLbs).toFixed(1)));
      const co2Lbs = Number((savedLbs * 3.8).toFixed(1));
      const waterGal = Math.round(savedLbs * 108);
      const mealsFunded = Math.max(1, Math.round(savedLbs / 1.2));
      return {
        currentLbs: Number(currentLbs.toFixed(1)),
        baselineLbs,
        savedLbs,
        co2Lbs,
        waterGal,
        mealsFunded,
      };
    }

    const currentLbs = menuItems.reduce((sum, i) => sum + itemToLbs(i), 0);
    const baselineLbs = Number((currentLbs * 1.32).toFixed(1));
    const savedLbs = Math.max(0.5, Number((baselineLbs - currentLbs).toFixed(1)));
    const co2Lbs = Number((savedLbs * 3.8).toFixed(1));
    const waterGal = Math.round(savedLbs * 108);
    const mealsFunded = Math.max(1, Math.round(savedLbs / 1.2));
    return {
      currentLbs: Number(currentLbs.toFixed(1)),
      baselineLbs,
      savedLbs,
      co2Lbs,
      waterGal,
      mealsFunded,
    };
  }, [activeTab, menuItems, groceryCart, initialGroceryBaselineLbs]);

  const addKnownGuest = () => {
    if (!newGuestName.trim()) return;
    const guest = {
      id: String(Date.now()),
      name: newGuestName.trim(),
      appetite: newGuestAppetite,
      tags: newGuestTags,
      note: newGuestNote.trim(),
    };
    setKnownGuests([...knownGuests, guest]);
    setNewGuestName('');
    setNewGuestTags([]);
    setNewGuestNote('');
  };

  const saveToFrequent = (guest) => {
    if (!frequentGuests.some((f) => f.name === guest.name)) {
      setFrequentGuests([...frequentGuests, guest]);
    }
  };

  const changeMenuItemUnit = (id, newUnit) => {
    setMenuItems((prev) =>
      prev.map((x) => {
        if (x.id !== id) return x;
        const currentLbs = itemToLbs(x);
        const newFactor = UNIT_LBS_FACTOR[newUnit] ?? 0.25;
        const rawQty = currentLbs / newFactor;
        const convertedQty = newUnit === 'pieces'
          ? Math.max(1, Math.round(rawQty))
          : Math.max(0.5, Math.round(rawQty * 2) / 2);
        return { ...x, unit: newUnit, quantity: convertedQty };
      })
    );
  };

  const addDish = () => {
    if (!newDish.name.trim()) return;
    setMenuItems([...menuItems, { ...newDish, id: String(Date.now()) }]);
    setNewDish({ name: '', category: 'Main (Veg)', quantity: 4, unit: 'lbs', wasteRisk: 'Medium' });
  };

  const addGroceryItem = () => {
    if (!newGrocery.name.trim()) return;
    const updated = [...groceryCart, { ...newGrocery, id: String(Date.now()), checked: false }];
    setGroceryCart(updated);
    setInitialGroceryBaselineLbs(updated.reduce((sum, i) => sum + (i.unit === 'lbs' ? i.quantity : i.quantity * 0.8), 0));
    setNewGrocery({ name: '', category: 'Fresh Produce', quantity: 2, unit: 'lbs', wasteRisk: 'High' });
  };

  const appendPantryChip = (chip) => {
    const parts = pantryItems.split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.includes(chip)) {
      setPantryItems([...parts, chip].join(', '));
    }
  };

  const runAIAudit = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/audit-menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType, cuisine, generalGuests, knownGuests, portionSummary, menuItems }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Audit failed');
      setAuditResult(data);
      setResultTab('audit');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runAISuggest = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/suggest-menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType, cuisine, portionSummary, knownGuests }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Suggestion failed');
      const mapped = (data.items || []).map((item, idx) => ({ ...item, id: String(Date.now() + idx) }));
      setMenuItems(mapped);
      setActiveTab('customizer');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const runGroceryAudit = async () => {
    setLoading(true);
    setError('');
    try {
      setInitialGroceryBaselineLbs(groceryCart.reduce((sum, i) => sum + (i.unit === 'lbs' ? i.quantity : i.quantity * 0.8), 0));
      const res = await fetch('/api/audit-groceries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          household,
          tripDays,
          mealsEatingOut,
          cookingStyle: cuisine,
          pantryItems,
          groceryCart,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Grocery audit failed');
      setGroceryAudit(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const applyAllAIQuantities = () => {
    if (!auditResult?.auditedItems) return;
    setMenuItems((prev) =>
      prev.map((item) => {
        const match = auditResult.auditedItems.find((a) => a.id === item.id || a.name.toLowerCase() === item.name.toLowerCase());
        return match ? { ...item, quantity: match.recommendedQty, wasteRisk: match.wasteRisk } : item;
      })
    );
  };

  const applyRightSizedGroceries = () => {
    if (!groceryAudit?.auditedGroceries) return;
    setGroceryCart((prev) =>
      prev
        .map((item) => {
          const match = groceryAudit.auditedGroceries.find(
            (a) => a.id === item.id || a.name.toLowerCase() === item.name.toLowerCase()
          );
          if (!match) return item;
          return { ...item, quantity: match.recommendedQty, wasteRisk: match.wasteRisk };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const pledgeSavings = () => {
    setPledgedStats((prev) => ({
      foodLbs: Number((prev.foodLbs + savings.savedLbs).toFixed(1)),
      meals: prev.meals + savings.mealsFunded,
    }));
  };

  const copyInstaCaption = () => {
    const context = activeTab === 'groceries' ? 'grocery trip' : `${cuisine} gathering`;
    const text = `Just cut overbuying on my ${context} with FeastFlow Zero-Waste AI! Saved ${savings.savedLbs} lbs of food and ${savings.co2Lbs} lbs of CO2e—equivalent to ${savings.mealsFunded} meals for families in need. Join the movement @platesofpromisehosa #StopFoodWaste #ZeroWaste`;
    navigator.clipboard.writeText(text);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2500);
  };

  const riskBadge = (risk) => {
    const styles = {
      High: 'bg-red-100 text-red-700 border-red-200',
      Medium: 'bg-amber-100 text-amber-800 border-amber-200',
      Low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };
    return (
      <button
        onClick={() => setShowRiskModal(true)}
        className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${styles[risk] || styles.Medium} hover:opacity-80`}
      >
        {risk} Risk
      </button>
    );
  };

  const verdictBadge = (verdict) => {
    if (verdict?.includes('Skip')) return 'bg-red-100 text-red-800 border-red-200';
    if (verdict?.includes('Cut')) return 'bg-amber-100 text-amber-900 border-amber-200';
    if (verdict?.includes('Swap')) return 'bg-blue-100 text-blue-800 border-blue-200';
    return 'bg-emerald-100 text-emerald-800 border-emerald-200';
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <header className="bg-emerald-900 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Leaf className="w-6 h-6 text-emerald-300" />
            <div>
              <h1 className="font-bold text-lg leading-tight">FeastFlow Zero-Waste AI</h1>
              <p className="text-xs text-emerald-200">Stop Overbuying • Protect Our Ecosystem • Feed Those in Need</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <a
              href="https://instagram.com/platesofpromisehosa"
              target="_blank"
              rel="noreferrer"
              className="bg-emerald-800 hover:bg-emerald-700 px-3 py-1.5 rounded-full flex items-center gap-1 font-medium"
            >
              @platesofpromisehosa <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={() => setShowRiskModal(true)}
              className="bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full flex items-center gap-1"
            >
              <Info className="w-3.5 h-3.5" /> Risk Guide
            </button>
          </div>
        </div>
      </header>

      {/* Mission Stats Bar */}
      <div className="bg-emerald-800 text-emerald-50 border-b border-emerald-700">
        <div className="max-w-5xl mx-auto px-4 py-2 flex flex-wrap justify-between text-xs gap-2">
          <span>Your Lifetime Impact: <strong>{pledgedStats.foodLbs} lbs</strong> food rescued</span>
          <span><strong>{pledgedStats.meals}</strong> meals pledged to those in need</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-5xl mx-auto px-4 mt-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-white p-1.5 rounded-xl shadow-sm border border-slate-200">
          <button
            onClick={() => setActiveTab('groceries')}
            className={`py-2 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${activeTab === 'groceries' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <ShoppingCart className="w-4 h-4" /> Groceries Reducer
          </button>
          <button
            onClick={() => setActiveTab('customizer')}
            className={`py-2 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${activeTab === 'customizer' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Sliders className="w-4 h-4" /> Party Menu & Sliders
          </button>
          <button
            onClick={() => setActiveTab('suggest')}
            className={`py-2 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${activeTab === 'suggest' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Sparkles className="w-4 h-4" /> AI Suggest Menu
          </button>
          <button
            onClick={() => setActiveTab('impact')}
            className={`py-2 px-3 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${activeTab === 'impact' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <HeartHandshake className="w-4 h-4" /> Impact & Videos
          </button>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 mt-5 space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {/* WITH APP VS WITHOUT APP SAVINGS CARD */}
        <section className="bg-white rounded-2xl shadow-sm border border-emerald-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-600" />
                {activeTab === 'groceries' ? 'Smart Grocery Cart vs. Overbuying Without App' : 'With FeastFlow AI vs. Without App'}
              </h2>
              <p className="text-xs text-slate-500">
                {activeTab === 'groceries'
                  ? 'Live comparison against typical uncalibrated grocery overbuying (~28% perishable surplus)'
                  : 'Live comparison against typical uncalibrated party ordering (~32% over-prep)'}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={pledgeSavings} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg">
                Pledge & Log Impact
              </button>
              <button onClick={copyInstaCaption} className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1">
                {copiedCaption ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCaption ? 'Copied!' : 'Tag @platesofpromisehosa'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
              <div className="text-xs text-emerald-700 font-medium">Food Saved</div>
              <div className="text-xl font-bold text-emerald-900">{savings.savedLbs} lbs</div>
              <div className="text-[11px] text-slate-500">{savings.currentLbs} vs {savings.baselineLbs} lbs</div>
            </div>
            <div className="bg-teal-50 p-3 rounded-xl border border-teal-100">
              <div className="text-xs text-teal-700 font-medium">Ecosystem Saved</div>
              <div className="text-xl font-bold text-teal-900">{savings.co2Lbs} lbs CO₂e</div>
              <div className="text-[11px] text-slate-500">{savings.waterGal.toLocaleString()} gal water</div>
            </div>
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
              <div className="text-xs text-amber-800 font-medium">Help the Poor</div>
              <div className="text-xl font-bold text-amber-900">{savings.mealsFunded} Meals</div>
              <div className="text-[11px] text-slate-500">Equivalent meals rescued</div>
            </div>
          </div>
        </section>

        {/* TAB 0: GROCERIES WASTE REDUCER */}
        {activeTab === 'groceries' && (
          <div className="space-y-5">
            {/* Household & Fridge Inventory Card */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Refrigerator className="w-5 h-5 text-emerald-600" /> Step 1: Household Reality Check (Stop Overbuying)
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                  <div className="text-xs text-slate-600 mb-1">Adults</div>
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => setHousehold({ ...household, adults: Math.max(1, household.adults - 1) })} className="w-7 h-7 rounded-lg bg-white border font-bold">-</button>
                    <span className="font-bold w-6">{household.adults}</span>
                    <button onClick={() => setHousehold({ ...household, adults: household.adults + 1 })} className="w-7 h-7 rounded-lg bg-white border font-bold">+</button>
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                  <div className="text-xs text-slate-600 mb-1">Kids</div>
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => setHousehold({ ...household, kids: Math.max(0, household.kids - 1) })} className="w-7 h-7 rounded-lg bg-white border font-bold">-</button>
                    <span className="font-bold w-6">{household.kids}</span>
                    <button onClick={() => setHousehold({ ...household, kids: household.kids + 1 })} className="w-7 h-7 rounded-lg bg-white border font-bold">+</button>
                  </div>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                  <div className="text-xs text-slate-600 mb-1">Days Until Next Trip</div>
                  <select value={tripDays} onChange={(e) => setTripDays(Number(e.target.value))} className="bg-white border rounded-lg px-2 py-1 text-sm font-bold">
                    <option value={3}>3 Days</option>
                    <option value={5}>5 Days</option>
                    <option value={7}>7 Days</option>
                    <option value={14}>14 Days</option>
                  </select>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center">
                  <div className="text-xs text-slate-600 mb-1">Meals Eating Out</div>
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => setMealsEatingOut(Math.max(0, mealsEatingOut - 1))} className="w-7 h-7 rounded-lg bg-white border font-bold">-</button>
                    <span className="font-bold w-6">{mealsEatingOut}</span>
                    <button onClick={() => setMealsEatingOut(mealsEatingOut + 1)} className="w-7 h-7 rounded-lg bg-white border font-bold">+</button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Already in Fridge / Pantry (AI will trim duplicates & suggest use-first meals)</label>
                <input
                  type="text"
                  value={pantryItems}
                  onChange={(e) => setPantryItems(e.target.value)}
                  placeholder="e.g., Half gallon milk, spinach, onions, leftover rice..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {PANTRY_QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => appendPantryChip(chip)}
                      className="text-xs bg-slate-100 hover:bg-emerald-100 text-slate-700 px-2.5 py-1 rounded-full"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Planned Grocery Cart Card */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-emerald-600" /> Step 2: Your Planned Grocery Cart (Check Before Buying)
                </h2>
                <button
                  onClick={() => {
                    setGroceryCart(SAMPLE_GROCERY_CART);
                    setInitialGroceryBaselineLbs(SAMPLE_GROCERY_CART.reduce((sum, i) => sum + (i.unit === 'lbs' ? i.quantity : i.quantity * 0.8), 0));
                    setGroceryAudit(null);
                  }}
                  className="text-xs bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg"
                >
                  Reset Sample Cart
                </button>
              </div>

              <div className="space-y-2.5">
                {groceryCart.map((item) => (
                  <div key={item.id} className={`border rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 ${item.checked ? 'bg-emerald-50/50 border-emerald-200 opacity-75' : 'border-slate-200'}`}>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() =>
                          setGroceryCart(groceryCart.map((x) => (x.id === item.id ? { ...x, checked: !x.checked } : x)))
                        }
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <div>
                        <div className={`font-semibold text-sm ${item.checked ? 'line-through text-slate-400' : ''}`}>{item.name}</div>
                        <div className="text-xs text-slate-500">{item.category}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {riskBadge(item.wasteRisk)}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            setGroceryCart(groceryCart.map((x) => (x.id === item.id ? { ...x, quantity: Math.max(0.5, x.quantity - 0.5) } : x)))
                          }
                          className="w-6 h-6 rounded border bg-slate-50 font-bold text-xs"
                        >-</button>
                        <span className="text-sm font-bold w-20 text-center">{item.quantity} {item.unit}</span>
                        <button
                          onClick={() =>
                            setGroceryCart(groceryCart.map((x) => (x.id === item.id ? { ...x, quantity: x.quantity + 0.5 } : x)))
                          }
                          className="w-6 h-6 rounded border bg-slate-50 font-bold text-xs"
                        >+</button>
                      </div>
                      <button onClick={() => setGroceryCart(groceryCart.filter((x) => x.id !== item.id))} className="text-slate-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Grocery Item */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  placeholder="Grocery item (e.g., Strawberries)"
                  value={newGrocery.name}
                  onChange={(e) => setNewGrocery({ ...newGrocery, name: e.target.value })}
                  className="col-span-2 border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
                />
                <select
                  value={newGrocery.category}
                  onChange={(e) => setNewGrocery({ ...newGrocery, category: e.target.value })}
                  className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
                >
                  <option>Fresh Produce</option>
                  <option>Dairy & Eggs</option>
                  <option>Meat / Protein</option>
                  <option>Bakery</option>
                  <option>Pantry / Dry</option>
                  <option>Frozen</option>
                </select>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={newGrocery.quantity}
                  onChange={(e) => setNewGrocery({ ...newGrocery, quantity: Number(e.target.value) })}
                  className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
                  placeholder="Qty"
                />
                <input
                  type="text"
                  value={newGrocery.unit}
                  onChange={(e) => setNewGrocery({ ...newGrocery, unit: e.target.value })}
                  className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
                  placeholder="Unit"
                />
                <button onClick={addGroceryItem} className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg px-3 py-1.5">
                  + Add Item
                </button>
              </div>

              <button
                onClick={runGroceryAudit}
                disabled={loading || groceryCart.length === 0}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {loading ? 'Checking Cart for Overbuying Traps...' : 'Run AI Overbuying & Waste Audit'}
              </button>

              {/* GROCERY AUDIT RESULTS */}
              {groceryAudit && (
                <div className="mt-4 border-t border-slate-200 pt-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 p-3.5 rounded-xl border border-emerald-200">
                    <p className="text-sm text-emerald-950 flex-1">{groceryAudit.summary}</p>
                    <button
                      onClick={applyRightSizedGroceries}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg flex items-center gap-1.5 shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Apply AI Right-Sized Cart
                    </button>
                  </div>

                  {groceryAudit.bulkTrapAlerts?.length > 0 && (
                    <div className="bg-red-50 border border-red-200 p-3.5 rounded-xl space-y-1">
                      <div className="text-xs font-bold text-red-800 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" /> Perishable & Bulk-Buy Trap Alerts
                      </div>
                      {groceryAudit.bulkTrapAlerts.map((alert, i) => (
                        <div key={i} className="text-xs text-red-900">• {alert}</div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2">
                    {groceryAudit.auditedGroceries?.map((g, i) => (
                      <div key={i} className="border border-slate-200 rounded-xl p-3 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-semibold text-sm">
                            {g.name} → <span className="text-emerald-700 font-bold">Buy {g.recommendedQty}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${verdictBadge(g.verdict)}`}>
                              {g.verdict}
                            </span>
                            <span className="text-xs text-slate-500">~{g.shelfLifeDays}d shelf life</span>
                          </div>
                        </div>
                        <div className="text-xs text-slate-700">{g.reason}</div>
                        <div className="text-xs text-emerald-800 bg-emerald-50/70 px-2.5 py-1 rounded-lg">
                          <strong>Freshness Tip:</strong> {g.storageTip}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl space-y-1">
                      <div className="text-xs font-bold text-amber-900">Eat-First Meals (Use Your Fridge First)</div>
                      {groceryAudit.pantryFirstMeals?.map((m, i) => (
                        <div key={i} className="text-xs text-amber-950">• {m}</div>
                      ))}
                    </div>
                    <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-xl space-y-1">
                      <div className="text-xs font-bold text-blue-900">Anti-Impulse Rules for This Trip</div>
                      {groceryAudit.smartShoppingRules?.map((r, i) => (
                        <div key={i} className="text-xs text-blue-950">• {r}</div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {(activeTab === 'customizer' || activeTab === 'suggest') && (
          <>
            {/* CUISINE & EVENT CONFIG */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Event Mode</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option>Host a Party</option>
                    <option>Potluck Planner</option>
                    <option>Restaurant Order</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Food Style / Cuisine (Free Text)</label>
                  <input
                    type="text"
                    value={cuisine}
                    onChange={(e) => setCuisine(e.target.value)}
                    placeholder="e.g., South Indian, Andhra, Kerala, BBQ..."
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CUISINE_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    onClick={() => setCuisine(chip)}
                    className={`text-xs px-2.5 py-1 rounded-full border ${cuisine === chip ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </section>

            {/* 2-PART GUEST CALIBRATION (GENERAL + PER-PERSON DIETARY) */}
            <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-600" /> Guest & Per-Person Dietary Calibration
                </h2>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-semibold">
                    Overall: {portionSummary.overallPE} PE ({portionSummary.totalHeadcount} guests)
                  </span>
                  <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-semibold">
                    Desserts: {portionSummary.dessertPE} PE
                  </span>
                  <span className="bg-rose-100 text-rose-800 px-2.5 py-1 rounded-full font-semibold">
                    Non-Veg: {portionSummary.nonVegPE} PE
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                {[
                  { key: 'men', label: 'Adult Men (1.15x)' },
                  { key: 'women', label: 'Adult Women (0.85x)' },
                  { key: 'kids', label: 'Kids / Teens (0.55x)' },
                ].map(({ key, label }) => (
                  <div key={key} className="text-center">
                    <div className="text-xs font-medium text-slate-600 mb-1">{label}</div>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setGeneralGuests({ ...generalGuests, [key]: Math.max(0, generalGuests[key] - 1) })}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold"
                      >-</button>
                      <span className="font-bold text-sm w-6">{generalGuests[key]}</span>
                      <button
                        onClick={() => setGeneralGuests({ ...generalGuests, [key]: generalGuests[key] + 1 })}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-300 font-bold"
                      >+</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="text-xs font-semibold text-slate-700">Known Guests (Exact Dietary & Appetite Profiles)</div>
                <div className="grid md:grid-cols-2 gap-2">
                  {knownGuests.map((g) => (
                    <div key={g.id} className="border border-slate-200 rounded-xl p-3 flex justify-between items-start bg-slate-50">
                      <div>
                        <div className="font-semibold text-sm">{g.name} <span className="text-xs font-normal text-slate-500">• {g.appetite}</span></div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {g.tags.map((t) => (
                            <span key={t} className="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">{t}</span>
                          ))}
                        </div>
                        {g.note && <div className="text-xs text-slate-500 mt-1">{g.note}</div>}
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => saveToFrequent(g)} title="Save to Frequent Guests" className="text-xs text-emerald-700 hover:underline px-1">Save</button>
                        <button onClick={() => setKnownGuests(knownGuests.filter((x) => x.id !== g.id))} className="text-slate-400 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border border-dashed border-slate-300 rounded-xl p-3 space-y-2">
                  <div className="grid md:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Guest name (e.g., Aunt Meena)"
                      value={newGuestName}
                      onChange={(e) => setNewGuestName(e.target.value)}
                      className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
                    />
                    <select
                      value={newGuestAppetite}
                      onChange={(e) => setNewGuestAppetite(e.target.value)}
                      className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
                    >
                      {Object.keys(APPETITE_FACTORS).map((a) => <option key={a}>{a}</option>)}
                    </select>
                    <input
                      type="text"
                      placeholder="Note (e.g., eats half plate)"
                      value={newGuestNote}
                      onChange={(e) => setNewGuestNote(e.target.value)}
                      className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DIETARY_TAGS.map((tag) => {
                      const active = newGuestTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() => setNewGuestTags(active ? newGuestTags.filter((t) => t !== tag) : [...newGuestTags, tag])}
                          className={`text-xs px-2 py-0.5 rounded-full border ${active ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'}`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={addKnownGuest} className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1">
                    <Plus className="w-3.5 h-3.5" /> Add Known Guest
                  </button>
                </div>

                {frequentGuests.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-xs text-slate-500">Quick-add Frequent Guests:</span>
                    {frequentGuests.map((fg) => (
                      <button
                        key={fg.id}
                        onClick={() => setKnownGuests([...knownGuests, { ...fg, id: String(Date.now()) }])}
                        className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full hover:bg-emerald-100"
                      >
                        + {fg.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* TAB 1: CUSTOMIZER */}
        {activeTab === 'customizer' && (
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Utensils className="w-5 h-5 text-emerald-600" /> My Menu & Live Quantity Sliders
              </h2>
              <div className="flex gap-2">
                <button onClick={() => setMenuItems(SAMPLE_MENUS['South Indian'])} className="text-xs bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg">
                  Load South Indian Sample
                </button>
                <button onClick={() => setMenuItems(SAMPLE_MENUS['American BBQ'])} className="text-xs bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg">
                  Load BBQ Sample
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {menuItems.map((item) => {
                const relevantPE = item.category === 'Dessert / Sweet'
                  ? portionSummary.dessertPE
                  : item.category === 'Main (Non-Veg)'
                  ? portionSummary.nonVegPE
                  : portionSummary.overallPE;
                const perPE = relevantPE > 0 ? (item.quantity / relevantPE).toFixed(2) : '0';
                const estLbs = itemToLbs(item).toFixed(1);
                const trayMode = isTrayUnit(item.unit);
                const sliderMin = item.unit === 'pieces' ? 1 : 0.5;
                const sliderStep = item.unit === 'pieces' ? 1 : 0.5;
                const sliderMax = trayMode
                  ? Math.max(10, item.quantity * 2)
                  : item.unit === 'pieces'
                  ? Math.max(60, item.quantity * 2)
                  : Math.max(40, item.quantity * 2);

                return (
                  <div key={item.id} className="border border-slate-200 rounded-xl p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-sm">{item.name}</span>
                        <span className="ml-2 text-xs text-slate-500">{item.category}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={MENU_UNIT_OPTIONS.includes(item.unit) ? item.unit : 'lbs'}
                          onChange={(e) => changeMenuItemUnit(item.id, e.target.value)}
                          className="text-xs border border-slate-300 rounded-lg px-2 py-1 bg-white text-slate-700 font-medium"
                          aria-label={`Unit for ${item.name}`}
                        >
                          {MENU_UNIT_OPTIONS.map((u) => (
                            <option key={u} value={u}>{u}</option>
                          ))}
                        </select>
                        {riskBadge(item.wasteRisk)}
                        <button onClick={() => setMenuItems(menuItems.filter((x) => x.id !== item.id))} className="text-slate-400 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={sliderMin}
                        max={sliderMax}
                        step={sliderStep}
                        value={item.quantity}
                        onChange={(e) =>
                          setMenuItems(menuItems.map((x) => (x.id === item.id ? { ...x, quantity: Number(e.target.value) } : x)))
                        }
                        className="flex-1 accent-emerald-600"
                      />
                      <span className="text-sm font-bold w-32 text-right">{item.quantity} {item.unit}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      Calibrated: <strong>{perPE} {item.unit}</strong> per applicable portion equivalent ({relevantPE} PE)
                      {trayMode && <span> • ~{estLbs} lbs total</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-6 gap-2 pt-2 border-t border-slate-100">
              <input
                type="text"
                placeholder="Dish name"
                value={newDish.name}
                onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
                className="col-span-2 border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
              />
              <select
                value={newDish.category}
                onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}
                className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm"
              >
                <option>Main (Non-Veg)</option>
                <option>Main (Veg)</option>
                <option>Side / Rice / Bread</option>
                <option>Appetizer</option>
                <option>Dessert / Sweet</option>
                <option>Drink</option>
              </select>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={newDish.quantity}
                onChange={(e) => setNewDish({ ...newDish, quantity: Number(e.target.value) })}
                className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-sm"
                placeholder="Qty"
              />
              <select
                value={newDish.unit}
                onChange={(e) => setNewDish({ ...newDish, unit: e.target.value })}
                className="border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white"
              >
                {MENU_UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
              <button onClick={addDish} className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg px-3 py-1.5">
                + Add Dish
              </button>
            </div>

            <button
              onClick={runAIAudit}
              disabled={loading || menuItems.length === 0}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Running Gemini Zero-Waste Audit...' : 'Run Gemini AI Zero-Waste Audit'}
            </button>

            {auditResult && (
              <div className="mt-4 border-t border-slate-200 pt-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-2">
                    {['audit', 'organize', 'leftovers'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setResultTab(t)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize ${resultTab === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                      >
                        {t === 'audit' ? 'AI Quantities' : t === 'organize' ? 'Organize & Serve' : 'If Food Is Left'}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={applyAllAIQuantities}
                    className="bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Apply All AI Quantities to Sliders
                  </button>
                </div>

                {resultTab === 'audit' && (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-700 bg-emerald-50 p-3 rounded-xl">{auditResult.summary}</p>
                    {auditResult.dietaryAdjustments?.length > 0 && (
                      <div className="bg-amber-50 p-3 rounded-xl text-xs space-y-1">
                        <div className="font-bold text-amber-900">Per-Person Dietary Adjustments:</div>
                        {auditResult.dietaryAdjustments.map((d, i) => <div key={i}>• {d}</div>)}
                      </div>
                    )}
                    <div className="space-y-2">
                      {auditResult.auditedItems?.map((a, i) => (
                        <div key={i} className="border border-slate-200 rounded-xl p-3 flex justify-between items-start gap-2">
                          <div>
                            <div className="font-semibold text-sm">{a.name} → <span className="text-emerald-700">{a.recommendedQty}</span></div>
                            <div className="text-xs text-slate-600 mt-0.5">{a.reason}</div>
                          </div>
                          {riskBadge(a.wasteRisk)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {resultTab === 'organize' && auditResult.organizeAndServe && (
                  <div className="space-y-3 text-sm">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <div className="font-bold mb-1">Buffet Flow Order</div>
                      <ol className="list-decimal list-inside space-y-1 text-slate-700">
                        {auditResult.organizeAndServe.buffetOrder?.map((s, i) => <li key={i}>{s}</li>)}
                      </ol>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl"><strong>Staggered 50/50 Replenishment:</strong> {auditResult.organizeAndServe.replenishmentTip}</div>
                    <div className="bg-slate-50 p-3 rounded-xl"><strong>Plate & Scoop Sizing:</strong> {auditResult.organizeAndServe.plateAndScoopTip}</div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <strong>Keep Separate Until Serving:</strong> {auditResult.organizeAndServe.keepSeparate?.join(', ')}
                    </div>
                  </div>
                )}

                {resultTab === 'leftovers' && auditResult.leftoverRecovery && (
                  <div className="space-y-3 text-sm">
                    <div className="bg-slate-50 p-3 rounded-xl"><strong>Take-Home Station:</strong> {auditResult.leftoverRecovery.takeHomeTip}</div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <div className="font-bold mb-1">Safe Cooling & Storage</div>
                      <ul className="list-disc list-inside space-y-1 text-slate-700">
                        {auditResult.leftoverRecovery.storageRules?.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <div className="font-bold mb-1">Next-Day Remix Recipes</div>
                      <ul className="list-disc list-inside space-y-1 text-slate-700">
                        {auditResult.leftoverRecovery.nextDayRemixes?.map((r, i) => <li key={i}>{r}</li>)}
                      </ul>
                    </div>
                    <div className="bg-emerald-50 p-3 rounded-xl"><strong>Surplus Sharing:</strong> {auditResult.leftoverRecovery.surplusSharingTip}</div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: AI SUGGEST */}
        {activeTab === 'suggest' && (
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 text-center space-y-4">
            <Sparkles className="w-10 h-10 text-emerald-600 mx-auto" />
            <h2 className="font-bold text-lg">Generate a Complete Zero-Waste {cuisine} Menu</h2>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Gemini will build an authentic {cuisine} menu calibrated to your {portionSummary.overallPE} Portion Equivalents and {knownGuests.length} known guest profiles, then load it directly into your interactive sliders.
            </p>
            <button
              onClick={runAISuggest}
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-xl inline-flex items-center gap-2"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Generating Menu...' : 'Generate & Open in Slider Editor'}
            </button>
          </section>
        )}

        {/* TAB 3: IMPACT & VIDEOS */}
        {activeTab === 'impact' && (
          <section className="space-y-5">
            <div className="bg-gradient-to-r from-emerald-800 to-teal-700 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-bold text-xl">Join the @platesofpromisehosa Movement</h2>
                <p className="text-sm text-emerald-100 mt-1 max-w-xl">
                  Households generate roughly one-third of all U.S. surplus food. Every pound rescued saves ~3.8 lbs of CO₂e and ~108 gallons of water.
                </p>
              </div>
              <a
                href="https://instagram.com/platesofpromisehosa"
                target="_blank"
                rel="noreferrer"
                className="bg-white text-emerald-900 font-bold px-4 py-2.5 rounded-xl text-sm inline-flex items-center gap-2"
              >
                Follow @platesofpromisehosa <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              {VIDEOS.map((v) => (
                <div key={v.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                  <div className="aspect-video bg-slate-900">
                    <iframe
                      className="w-full h-full"
                      src={`https://www.youtube.com/embed/${v.id}`}
                      title={v.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-3">
                    <div className="font-semibold text-sm line-clamp-2">{v.title}</div>
                    <div className="flex items-center justify-between mt-2 text-xs text-slate-500">
                      <span>{v.channel}</span>
                      <a href={v.url} target="_blank" rel="noreferrer" className="text-emerald-700 font-semibold flex items-center gap-1">
                        <Play className="w-3 h-3" /> Watch
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* RISK GUIDE MODAL */}
      {showRiskModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Food Waste Risk & Freshness Guide</h3>
              <button onClick={() => setShowRiskModal(false)}><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                <strong className="text-red-800">High Risk:</strong> Spoils fast in the fridge or Danger Zone (40°F–140°F)—fresh herbs, leafy greens, berries, tomatoes, avocados, seafood, and mayo/dairy salads. Buy only what you'll eat in 3–4 days.
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                <strong className="text-amber-900">Medium Risk:</strong> Holds 5–7 days refrigerated or freezes well (milk, bread, curries, biryani, roasted meats).
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                <strong className="text-emerald-900">Low Risk:</strong> Shelf-stable or freezer staples (dry grains, frozen veggies, whole uncut citrus, sealed snacks).
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
