import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Leaf, Users, Sparkles, Sliders, ShieldAlert, CheckCircle2,
  Plus, Trash2, HeartHandshake, Play, ExternalLink, Copy, Check,
  Info, X, Utensils, RefreshCw, ShoppingCart, AlertTriangle, Refrigerator,
  Soup, ChefHat, Share2, MessageCircle, FileText, MapPin
} from 'lucide-react';
import { Stepper, SectionTitle, RiskBadge, Segmented, Sheet, Callout, verdictStyle } from './ui.jsx';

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

const FOOD_PHOTO_RULES = [
  [/biryani|pulao|rice/i, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=120&h=120&fit=crop&auto=format&q=70'],
  [/paneer|masala|curry|dal|tikka/i, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=120&h=120&fit=crop&auto=format&q=70'],
  [/idli|dosa|sambar|vada/i, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=120&h=120&fit=crop&auto=format&q=70'],
  [/raita|yogurt|salad|coleslaw/i, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=120&h=120&fit=crop&auto=format&q=70'],
  [/gulab|jamun|sweet|dessert|halwa|kheer|laddu/i, 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?w=120&h=120&fit=crop&auto=format&q=70'],
  [/brisket|bbq|rib|steak|beef/i, 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=120&h=120&fit=crop&auto=format&q=70'],
  [/skewer|kebab|grill|veggie/i, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=120&h=120&fit=crop&auto=format&q=70'],
  [/cornbread|muffin|bread|naan|roti|loaf/i, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=120&h=120&fit=crop&auto=format&q=70'],
  [/brownie|cake|cookie|chocolate/i, 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=120&h=120&fit=crop&auto=format&q=70'],
  [/spinach|cilantro|coriander|herb|lettuce|kale/i, 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=120&h=120&fit=crop&auto=format&q=70'],
  [/tomato/i, 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=120&h=120&fit=crop&auto=format&q=70'],
  [/avocado/i, 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=120&h=120&fit=crop&auto=format&q=70'],
  [/milk|dairy|cheese|egg/i, 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=120&h=120&fit=crop&auto=format&q=70'],
  [/chicken|meat|protein|fish|lamb/i, 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=120&h=120&fit=crop&auto=format&q=70'],
  [/taco|burrito|mexican|salsa/i, 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=120&h=120&fit=crop&auto=format&q=70'],
  [/pasta|pizza|italian/i, 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=120&h=120&fit=crop&auto=format&q=70'],
  [/thai|noodle|pad/i, 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=120&h=120&fit=crop&auto=format&q=70'],
];

const CATEGORY_PHOTO_FALLBACK = {
  'Main (Non-Veg)': 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=120&h=120&fit=crop&auto=format&q=70',
  'Main (Veg)': 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&h=120&fit=crop&auto=format&q=70',
  'Side / Rice / Bread': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=120&h=120&fit=crop&auto=format&q=70',
  Appetizer: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=120&h=120&fit=crop&auto=format&q=70',
  'Dessert / Sweet': 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=120&h=120&fit=crop&auto=format&q=70',
  'Fresh Produce': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=120&h=120&fit=crop&auto=format&q=70',
  'Dairy & Eggs': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=120&h=120&fit=crop&auto=format&q=70',
  'Meat / Protein': 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=120&h=120&fit=crop&auto=format&q=70',
  Bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=120&h=120&fit=crop&auto=format&q=70',
};

function FoodThumb({ name, category }) {
  const [failed, setFailed] = useState(false);
  const match = FOOD_PHOTO_RULES.find(([re]) => re.test(name || ''));
  const src = match ? match[1] : CATEGORY_PHOTO_FALLBACK[category] || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&h=120&fit=crop&auto=format&q=70';

  if (failed) {
    return (
      <div className="w-11 h-11 rounded-xl bg-cream-100 border border-ink-200 grid place-items-center shrink-0 text-ink-500">
        <Utensils className="w-4 h-4" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="w-11 h-11 rounded-xl object-cover border border-ink-200/80 shrink-0 bg-cream-100"
    />
  );
}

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
  const [activeTab, setActiveTab] = useState('suggest'); // suggest | groceries | customizer | impact
  const [eventType, setEventType] = useState('Host a Party');
  const [cuisine, setCuisine] = useState('South Indian');
  const [locationQuery, setLocationQuery] = useState('');
  const [locating, setLocating] = useState(false);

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
  const [aiApplied, setAiApplied] = useState(false);
  const [initialMenuBaselineLbs, setInitialMenuBaselineLbs] = useState(null);
  const [aiAdjustedMap, setAiAdjustedMap] = useState({});
  const [resultTab, setResultTab] = useState('audit'); // audit | organize | leftovers

  // Impact & Modals
  const [showRiskModal, setShowRiskModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [toast, setToast] = useState('');
  const showToast = useCallback((msg) => { setToast(msg); setTimeout(() => setToast(''), 2400); }, []);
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
      const mealsFunded = Math.max(1, Math.round(savedLbs / 1.2));
      const peopleFedDays = Math.max(1, Math.round(mealsFunded / 3));
      const reliefValue = Math.max(3, Math.round(savedLbs * 3));
      return {
        currentLbs: Number(currentLbs.toFixed(1)),
        baselineLbs,
        savedLbs,
        mealsFunded,
        peopleFedDays,
        reliefValue,
      };
    }

    const currentLbs = menuItems.reduce((sum, i) => sum + itemToLbs(i), 0);
    let planLbs = currentLbs;
    let baselineLbs = Number((currentLbs * 1.32).toFixed(1));
    let baselineLabel = 'Without a plan';
    let planLabel = 'With No Food In Bin';

    if (auditResult?.auditedItems?.length) {
      if (aiApplied && initialMenuBaselineLbs != null) {
        baselineLbs = Number(Math.max(initialMenuBaselineLbs, currentLbs * 1.32).toFixed(1));
        baselineLabel = 'Your original plan';
        planLabel = 'AI right-sized plan';
      } else if (!aiApplied) {
        const aiLbs = menuItems.reduce((sum, item) => {
          const match = auditResult.auditedItems.find(
            (a) => a.id === item.id || a.name.toLowerCase() === item.name.toLowerCase()
          );
          const qty = match ? match.recommendedQty : item.quantity;
          return sum + itemToLbs({ ...item, quantity: qty });
        }, 0);
        planLbs = aiLbs;
        baselineLbs = Number(Math.max(currentLbs, aiLbs * 1.32).toFixed(1));
        baselineLabel = 'Your current sliders';
        planLabel = 'AI suggested plan';
      }
    }

    const savedLbs = Math.max(0.5, Number((baselineLbs - planLbs).toFixed(1)));
    const mealsFunded = Math.max(1, Math.round(savedLbs / 1.2));
    const peopleFedDays = Math.max(1, Math.round(mealsFunded / 3));
    const reliefValue = Math.max(3, Math.round(savedLbs * 3));
    return {
      currentLbs: Number(planLbs.toFixed(1)),
      baselineLbs,
      baselineLabel,
      planLabel,
      savedLbs,
      mealsFunded,
      peopleFedDays,
      reliefValue,
    };
  }, [activeTab, menuItems, groceryCart, initialGroceryBaselineLbs, auditResult, aiApplied, initialMenuBaselineLbs]);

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

  const togglePantryChip = (chip) => {
    const parts = pantryItems.split(',').map((s) => s.trim()).filter(Boolean);
    const lower = chip.toLowerCase();
    const exists = parts.some((p) => p.toLowerCase() === lower);
    const next = exists
      ? parts.filter((p) => p.toLowerCase() !== lower)
      : [...parts, chip];
    setPantryItems(next.join(', '));
  };

  const resetAllCache = () => {
    if (!window.confirm('Reset all forms and clear all saved local cache (frequent guests & lifetime impact)?')) return;
    try {
      localStorage.removeItem('ff_frequent_guests');
      localStorage.removeItem('ff_impact_stats');
      sessionStorage.clear();
    } catch {
      // Ignore storage errors in restricted contexts
    }
    setEventType('Host a Party');
    setCuisine('South Indian');
    setGeneralGuests({ men: 6, women: 6, kids: 3 });
    setKnownGuests([
      { id: 'g1', name: 'Uncle Raj', appetite: 'Regular (1.0x)', tags: ['No Sweets / Sugar-Free'], note: 'Skips all desserts' },
      { id: 'g2', name: 'Priya', appetite: 'Light (0.65x)', tags: ['Vegetarian'], note: 'Always eats light portions' },
    ]);
    setFrequentGuests([]);
    setMenuItems(SAMPLE_MENUS['South Indian']);
    setHousehold({ adults: 2, kids: 2 });
    setTripDays(7);
    setMealsEatingOut(2);
    setPantryItems('');
    setGroceryCart(SAMPLE_GROCERY_CART);
    setInitialGroceryBaselineLbs(
      SAMPLE_GROCERY_CART.reduce((sum, i) => sum + (i.unit === 'lbs' ? i.quantity : i.quantity * 0.8), 0)
    );
    setGroceryAudit(null);
    setAuditResult(null);
    setAiApplied(false);
    setInitialMenuBaselineLbs(null);
    setAiAdjustedMap({});
    setPledgedStats({ foodLbs: 0, meals: 0 });
    setError('');
    showToast('All temporary cache and saved data cleared');
  };

  const runAIAudit = async () => {
    setLoading(true);
    setError('');
    try {
      setInitialMenuBaselineLbs(menuItems.reduce((sum, i) => sum + itemToLbs(i), 0));
      setAiApplied(false);
      setAiAdjustedMap({});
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
    const changes = {};
    setMenuItems((prev) =>
      prev.map((item) => {
        const match = auditResult.auditedItems.find((a) => a.id === item.id || a.name.toLowerCase() === item.name.toLowerCase());
        if (!match) return item;
        if (match.recommendedQty !== item.quantity) {
          changes[item.id] = { from: item.quantity, to: match.recommendedQty, unit: item.unit };
        }
        return { ...item, quantity: match.recommendedQty, wasteRisk: match.wasteRisk };
      })
    );
    setAiAdjustedMap(changes);
    setAiApplied(true);
    const count = Object.keys(changes).length;
    showToast(count > 0 ? `Updated ${count} dish${count === 1 ? '' : 'es'} with AI quantities` : 'All sliders already match AI quantities');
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
    showToast(`Logged ${savings.savedLbs} lbs and ${savings.mealsFunded} meals to your impact`);
  };

  const buildShareText = () => {
    const isGrocery = activeTab === 'groceries';
    const title = isGrocery
      ? `No Food In Bin — Smart Grocery Plan (${household.adults} adults, ${household.kids} kids, ${tripDays} days)`
      : `No Food In Bin — ${cuisine} ${eventType} (${portionSummary.totalHeadcount} guests, ${portionSummary.overallPE} PE)`;
    const itemsList = isGrocery
      ? groceryCart.map((i) => `• ${i.name}: ${i.quantity} ${i.unit}`).join('\n')
      : menuItems.map((i) => `• ${i.name}: ${i.quantity} ${i.unit}`).join('\n');
    return [
      title,
      '',
      isGrocery ? 'Planned Cart:' : 'Menu Quantities:',
      itemsList,
      '',
      `Zero-Waste Impact:`,
      `• Food saved: ${savings.savedLbs} lbs (${savings.currentLbs} vs ${savings.baselineLbs} lbs)`,
      `• Est. people fed for a full day: ${savings.peopleFedDays} (${savings.mealsFunded} meals)`,
      `• Est. hunger relief value: $${savings.reliefValue}`,
      '',
      'Join the movement @platesofpromisehosa #StopFoodWaste #NoFoodInBin',
    ].join('\n');
  };

  const copyShareSummary = () => {
    navigator.clipboard.writeText(buildShareText());
    setCopiedCaption(true);
    showToast('Plan summary copied to clipboard');
    setTimeout(() => setCopiedCaption(false), 2500);
  };

  const shareViaWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const shareNative = async () => {
    const text = buildShareText();
    if (navigator.share) {
      try {
        await navigator.share({ title: 'No Food In Bin — Zero-Waste Plan', text });
        return;
      } catch {
        // User cancelled or share failed; fall through to copy
      }
    }
    copyShareSummary();
  };

  const exportPlanPDF = () => {
    const isGrocery = activeTab === 'groceries';
    const heading = isGrocery
      ? `Smart Grocery Plan (${household.adults} adults, ${household.kids} kids · ${tripDays} days)`
      : `${cuisine} ${eventType} (${portionSummary.totalHeadcount} guests · ${portionSummary.overallPE} PE)`;
    const rows = (isGrocery ? groceryCart : menuItems)
      .map(
        (i) =>
          `<tr><td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-weight:600">${i.name}</td><td style="padding:8px 10px;border-bottom:1px solid #e5e7eb">${i.category}</td><td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:700">${i.quantity} ${i.unit}</td></tr>`
      )
      .join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>No Food In Bin — Plan</title><style>body{font-family:-apple-system,BlinkMacSystemFont,sans-serif;padding:32px;color:#18181b;max-width:720px;margin:0 auto}h1{margin:0 0 4px;color:#18181b}p.sub{margin:0 0 20px;color:#52525b;font-size:14px}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:24px}.stat{background:#f4f4f5;border:1px solid #e4e4e7;border-radius:10px;padding:12px}.stat b{display:block;font-size:20px;color:#18181b}.stat span{font-size:12px;color:#52525b}table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;padding:8px 10px;background:#fafafa;border-bottom:2px solid #d4d4d8;font-size:12px;text-transform:uppercase;color:#71717a}.foot{margin-top:24px;font-size:12px;color:#71717a}</style></head><body><h1>No Food In Bin</h1><p class="sub">${heading}</p><div class="stats"><div class="stat"><b>${savings.savedLbs} lbs</b><span>Food saved</span></div><div class="stat"><b>${savings.mealsFunded}</b><span>Meals for hungry</span></div><div class="stat"><b>${savings.peopleFedDays}</b><span>People fed (1 day)</span></div><div class="stat"><b>$${savings.reliefValue}</b><span>Est. hunger relief</span></div></div><table><thead><tr><th>Item</th><th>Category</th><th style="text-align:right">Quantity</th></tr></thead><tbody>${rows}</tbody></table><p class="foot">Generated with No Food In Bin — Zero-Waste AI · @platesofpromisehosa</p><script>window.onload=function(){window.print();}</script></body></html>`;
    const win = window.open('', '_blank', 'width=800,height=900');
    if (win) {
      win.document.write(html);
      win.document.close();
    } else {
      showToast('Allow pop-ups to export PDF');
    }
  };

  const openRisk = () => setShowRiskModal(true);
  const closeRisk = useCallback(() => setShowRiskModal(false), []);
  const closeShare = useCallback(() => setShowShareModal(false), []);

  const TABS = [
    { id: 'suggest', label: 'AI menu', icon: Sparkles },
    { id: 'groceries', label: 'Groceries', icon: ShoppingCart },
    { id: 'customizer', label: 'Party menu', icon: Sliders },
    { id: 'impact', label: 'Impact', icon: HeartHandshake },
  ];

  const HERO = {
    suggest: ['Let AI plan', 'the menu.', 'A zero-waste menu, calibrated to your guests and appetites.'],
    groceries: ['Shop smart,', 'waste less.', 'Check your cart against your real week before you buy.'],
    customizer: ['Right-size', 'your feast.', 'Drag the sliders and watch food saved and hunger relief update live.'],
    impact: ['Every pound', 'counts.', 'See your impact and learn why wasted food matters.'],
  }[activeTab];

  const changeTab = (id) => {
    setActiveTab(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Location not supported in this browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`;
        setLocationQuery(coords);
        setLocating(false);
        showToast('Location detected');
      },
      () => {
        setLocating(false);
        showToast('Could not access location — enter city or ZIP');
      },
      { timeout: 8000 }
    );
  };

  const openNearbyRestaurants = () => {
    const style = cuisine.trim() || 'food';
    const loc = locationQuery.trim();
    const q = loc ? `${style} catering restaurants near ${loc}` : `${style} catering restaurants near me`;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
  };

  const pantryParts = pantryItems.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const withPct = savings.baselineLbs > 0 ? Math.min(100, Math.round((savings.currentLbs / savings.baselineLbs) * 100)) : 100;
  const savedPct = Math.max(0, 100 - withPct);
  const isGroc = activeTab === 'groceries';

  const RunButton = ({ onClick, disabled, busy, idle, busyLabel }) => (
    <button onClick={onClick} disabled={disabled} className="btn-primary w-full min-h-[54px] text-base">
      {busy ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
      {busy ? busyLabel : idle}
    </button>
  );

  return (
    <div className="min-h-screen pb-32 md:pb-16">
      {/* ───────── Header ───────── */}
      <header className="sticky top-0 z-40 bg-forest-900 text-cream-50" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="grid place-items-center w-9 h-9 rounded-xl bg-saffron-500 text-forest-900">
              <Leaf className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-[19px] leading-none">No Food In Bin</h1>
              <p className="hidden sm:block text-[11px] text-forest-200 mt-1">Zero-waste AI · feed families in need</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white/10 rounded-full pl-2.5 pr-3 h-9 text-[13px] font-semibold" title="Your lifetime impact">
              <Leaf className="w-3.5 h-3.5 text-saffron-200" />
              <span className="tabular-nums">{pledgedStats.foodLbs} lbs</span>
              <span className="text-forest-200 font-normal hidden xs:inline">rescued</span>
            </div>
            <a
              href="https://instagram.com/platesofpromisehosa"
              target="_blank"
              rel="noreferrer"
              className="hidden md:inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 rounded-full px-3 h-9 text-[13px] font-medium"
            >
              @platesofpromisehosa <ExternalLink className="w-3 h-3" />
            </a>
            <button onClick={resetAllCache} aria-label="Reset all and clear cache" title="Reset all & clear cache" className="grid place-items-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20">
              <RefreshCw className="w-[16px] h-[16px]" />
            </button>
            <button onClick={openRisk} aria-label="Food waste risk guide" className="grid place-items-center w-9 h-9 rounded-full bg-white/10 hover:bg-white/20">
              <Info className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
        {/* Desktop tabs */}
        <nav className="hidden md:block border-t border-white/10">
          <div className="max-w-4xl mx-auto px-4 flex gap-1 py-2">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => changeTab(id)}
                className={`flex items-center gap-2 px-4 h-10 rounded-full text-sm font-semibold transition ${activeTab === id ? 'bg-cream-50 text-forest-900' : 'text-forest-100 hover:bg-white/10'}`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      {/* ───────── Hero ───────── */}
      <div className="bg-forest-900 text-cream-50 pb-20 md:pb-24 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-forest-700/50" aria-hidden />
        <div className="absolute right-16 top-16 w-20 h-20 rounded-full bg-saffron-500/20" aria-hidden />
        <div className="max-w-4xl mx-auto px-4 pt-5 relative">
          <h2 key={activeTab} className="font-display font-bold text-[34px] sm:text-5xl leading-[1.05] animate-rise">
            {HERO[0]} <span className="text-saffron-500">{HERO[1]}</span>
          </h2>
          <p className="mt-3 text-[15px] text-forest-100 max-w-md leading-relaxed">{HERO[2]}</p>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 -mt-14 md:-mt-16 space-y-4 relative">
        {error && (
          <div role="alert" className="bg-tomato-50 border border-tomato-200 text-tomato-700 pl-4 pr-2 py-2.5 rounded-2xl text-sm flex items-center gap-2 animate-rise">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError('')} aria-label="Dismiss" className="grid place-items-center w-9 h-9 rounded-full hover:bg-tomato-100">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ───────── Impact summary ───────── */}
        <section className="card !p-5 border-forest-100">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold text-ink-500">
                {isGroc ? 'Your cart vs. typical overbuying' : 'Your plan vs. typical over-prep'}
              </p>
              <p className="font-display font-bold text-forest-700 leading-none mt-1.5">
                <span className="text-[44px]">{savedPct}%</span>
                <span className="text-lg ml-1.5">less waste</span>
              </p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1.5 bg-saffron-50 text-saffron-700 border border-saffron-100 rounded-full px-3 h-8 text-[13px] font-bold">
              <Soup className="w-4 h-4" /> {savings.mealsFunded} meals
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            <div>
              <div className="flex justify-between text-xs font-medium text-ink-500 mb-1">
                <span>{savings.baselineLabel || 'Without a plan'}</span>
                <span className="tabular-nums">100%</span>
              </div>
              <div className="h-2.5 rounded-full bg-tomato-100"><div className="h-full rounded-full bg-tomato-500/70 w-full" /></div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-semibold text-forest-700 mb-1">
                <span>{savings.planLabel || 'With No Food In Bin'}</span>
                <span className="tabular-nums">{withPct}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-forest-50">
                <div className="h-full rounded-full bg-forest-600 transition-all duration-500" style={{ width: `${withPct}%` }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <div className="tile flex items-center gap-2.5">
              <Soup className="w-5 h-5 text-saffron-600 shrink-0" />
              <div className="leading-tight">
                <div className="font-bold text-[15px] tabular-nums">{savings.peopleFedDays} {savings.peopleFedDays === 1 ? 'person' : 'people'}</div>
                <div className="text-[11px] text-ink-500">fed for a full day</div>
              </div>
            </div>
            <div className="tile flex items-center gap-2.5">
              <HeartHandshake className="w-5 h-5 text-forest-600 shrink-0" />
              <div className="leading-tight">
                <div className="font-bold text-[15px] tabular-nums">${savings.reliefValue}</div>
                <div className="text-[11px] text-ink-500">est. hunger relief</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <button onClick={pledgeSavings} className="btn-primary">
              <HeartHandshake className="w-4 h-4" /> Pledge & log
            </button>
            <button onClick={() => setShowShareModal(true)} className="btn-soft">
              <Share2 className="w-4 h-4" /> Share / Export
            </button>
          </div>
        </section>

        {/* ═════════ TAB: GROCERIES ═════════ */}
        {activeTab === 'groceries' && (
          <div className="space-y-4 animate-rise">
            <section className="card space-y-5">
              <SectionTitle
                icon={Refrigerator}
                step="1"
                title="Your household"
                hint="What does your week really look like?"
                right={
                  <button
                    type="button"
                    onClick={() => {
                      setHousehold({ adults: 1, kids: 0 });
                      setTripDays(7);
                      setMealsEatingOut(0);
                      setPantryItems('');
                      showToast('Household reset');
                    }}
                    className="btn-ghost btn-sm shrink-0"
                  >
                    Reset
                  </button>
                }
              />

              <div className="grid grid-cols-2 gap-2.5">
                <div className="tile flex flex-col items-center gap-2 py-3.5">
                  <span className="text-[13px] font-semibold text-ink-700">Adults</span>
                  <Stepper label="adults" value={household.adults} min={1} onChange={(v) => setHousehold({ ...household, adults: v })} />
                </div>
                <div className="tile flex flex-col items-center gap-2 py-3.5">
                  <span className="text-[13px] font-semibold text-ink-700">Kids</span>
                  <Stepper label="kids" value={household.kids} min={0} onChange={(v) => setHousehold({ ...household, kids: v })} />
                </div>
                <div className="tile flex flex-col items-center gap-2 py-3.5">
                  <span className="text-[13px] font-semibold text-ink-700">Meals eating out</span>
                  <Stepper label="meals eating out" value={mealsEatingOut} min={0} onChange={setMealsEatingOut} />
                </div>
                <div className="tile flex flex-col items-center gap-2 py-3.5">
                  <span className="text-[13px] font-semibold text-ink-700">Until next trip</span>
                  <select
                    value={tripDays}
                    onChange={(e) => setTripDays(Number(e.target.value))}
                    className="field-select !min-h-[44px] !w-auto font-bold text-center !pl-4"
                    aria-label="Days until next grocery trip"
                  >
                    {[3, 5, 7, 14].map((d) => <option key={d} value={d}>{d} days</option>)}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="label mb-0" htmlFor="pantry">Already in your fridge or pantry</label>
                  {pantryItems.trim() && (
                    <button type="button" onClick={() => setPantryItems('')} className="text-xs font-semibold text-ink-500 hover:text-ink-900">
                      Clear all
                    </button>
                  )}
                </div>
                <input
                  id="pantry"
                  type="text"
                  value={pantryItems}
                  onChange={(e) => setPantryItems(e.target.value)}
                  placeholder="e.g. half gallon milk, spinach, onions…"
                  className="field"
                />
                <p className="text-xs text-ink-500 mt-1.5">AI trims duplicates and suggests use-first meals.</p>
                <div className="scroll-x mt-2.5">
                  {PANTRY_QUICK_CHIPS.map((chip) => {
                    const on = pantryParts.includes(chip.toLowerCase());
                    return (
                      <button type="button" key={chip} onClick={() => togglePantryChip(chip)} className={`chip snap-start ${on ? 'chip-on' : 'chip-off'}`}>
                        {on ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />} {chip}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="card space-y-4">
              <SectionTitle
                icon={ShoppingCart}
                step="2"
                title="Your planned cart"
                hint="Tick items as you shop. Tap a risk tag for tips."
                right={
                  <button
                    type="button"
                    onClick={() => {
                      setGroceryCart([]);
                      setInitialGroceryBaselineLbs(0);
                      setGroceryAudit(null);
                      showToast('Planned cart cleared');
                    }}
                    className="btn-ghost btn-sm shrink-0"
                  >
                    Reset
                  </button>
                }
              />

              {groceryCart.length === 0 && (
                <div className="text-center text-sm text-ink-500 py-8 rounded-2xl bg-cream-100/70 border border-dashed border-ink-300">
                  Your cart is empty. Add an item below.
                </div>
              )}

              <ul className="space-y-2.5">
                {groceryCart.map((item) => (
                  <li key={item.id} className={`rounded-2xl border p-3.5 transition ${item.checked ? 'bg-forest-50/60 border-forest-100' : 'bg-white border-ink-200'}`}>
                    <div className="flex items-start gap-3">
                      <button
                        role="checkbox"
                        aria-checked={item.checked}
                        aria-label={`Mark ${item.name} as bought`}
                        onClick={() => setGroceryCart(groceryCart.map((x) => (x.id === item.id ? { ...x, checked: !x.checked } : x)))}
                        className={`shrink-0 grid place-items-center w-7 h-7 mt-0.5 rounded-full border-2 transition ${item.checked ? 'bg-forest-600 border-forest-600 text-white' : 'border-ink-300 bg-white'}`}
                      >
                        {item.checked && <Check className="w-4 h-4" strokeWidth={3} />}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className={`font-semibold text-[15px] leading-snug ${item.checked ? 'line-through text-ink-400' : ''}`}>{item.name}</div>
                        <div className="text-xs text-ink-500 mt-0.5">{item.category}</div>
                      </div>
                      <button
                        onClick={() => setGroceryCart(groceryCart.filter((x) => x.id !== item.id))}
                        aria-label={`Remove ${item.name}`}
                        className="shrink-0 grid place-items-center w-9 h-9 -mr-1 -mt-1 rounded-full text-ink-400 hover:text-tomato-600 hover:bg-tomato-50"
                      >
                        <Trash2 className="w-[18px] h-[18px]" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 pl-10">
                      <RiskBadge risk={item.wasteRisk} onClick={openRisk} />
                      <Stepper
                        compact
                        label={item.name}
                        value={item.quantity}
                        min={0.5}
                        step={0.5}
                        display={`${item.quantity} ${item.unit}`}
                        onChange={(v) => setGroceryCart(groceryCart.map((x) => (x.id === item.id ? { ...x, quantity: v } : x)))}
                      />
                    </div>
                  </li>
                ))}
              </ul>

              <div className="rounded-2xl bg-cream-100/70 border border-dashed border-ink-300 p-3.5 space-y-2.5">
                <div className="text-[13px] font-bold text-ink-700 flex items-center gap-1.5"><Plus className="w-4 h-4" /> Add an item</div>
                <input
                  type="text"
                  placeholder="e.g. Strawberries"
                  value={newGrocery.name}
                  onChange={(e) => setNewGrocery({ ...newGrocery, name: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && addGroceryItem()}
                  className="field"
                  aria-label="Grocery item name"
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <select value={newGrocery.category} onChange={(e) => setNewGrocery({ ...newGrocery, category: e.target.value })} className="field-select col-span-2 sm:col-span-2" aria-label="Category">
                    <option>Fresh Produce</option><option>Dairy & Eggs</option><option>Meat / Protein</option>
                    <option>Bakery</option><option>Pantry / Dry</option><option>Frozen</option>
                  </select>
                  <input
                    type="number" inputMode="decimal" min="0.5" step="0.5"
                    value={newGrocery.quantity}
                    onChange={(e) => setNewGrocery({ ...newGrocery, quantity: Number(e.target.value) })}
                    className="field" placeholder="Qty" aria-label="Quantity"
                  />
                  <input
                    type="text" value={newGrocery.unit}
                    onChange={(e) => setNewGrocery({ ...newGrocery, unit: e.target.value })}
                    className="field" placeholder="Unit (lbs…)" aria-label="Unit"
                  />
                </div>
                <button onClick={addGroceryItem} className="btn-ghost w-full !bg-ink-900 !text-cream-50 hover:!bg-ink-700">
                  <Plus className="w-4 h-4" /> Add to cart
                </button>
              </div>

              <RunButton
                onClick={runGroceryAudit}
                disabled={loading || groceryCart.length === 0}
                busy={loading}
                idle="Run overbuying & waste audit"
                busyLabel="Checking your cart…"
              />

              {groceryAudit && (
                <div className="pt-4 border-t border-ink-200 space-y-3.5 animate-rise">
                  <Callout tone="forest" title="Audit summary" icon={Sparkles}>{groceryAudit.summary}</Callout>
                  <button onClick={applyRightSizedGroceries} className="btn-accent w-full">
                    <CheckCircle2 className="w-5 h-5" /> Apply right-sized cart
                  </button>

                  {groceryAudit.bulkTrapAlerts?.length > 0 && (
                    <Callout tone="tomato" title="Perishable & bulk-buy traps" icon={AlertTriangle}>
                      <ul className="space-y-1">{groceryAudit.bulkTrapAlerts.map((a, i) => <li key={i}>• {a}</li>)}</ul>
                    </Callout>
                  )}

                  <ul className="space-y-2.5">
                    {groceryAudit.auditedGroceries?.map((g, i) => (
                      <li key={i} className="rounded-2xl border border-ink-200 p-3.5 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-semibold text-[15px] leading-snug">
                            {g.name}
                            <div className="text-forest-700 font-bold text-sm mt-0.5">Buy {g.recommendedQty}</div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${verdictStyle(g.verdict)}`}>{g.verdict}</span>
                            <span className="text-[11px] text-ink-500">~{g.shelfLifeDays}d shelf life</span>
                          </div>
                        </div>
                        <p className="text-[13.5px] text-ink-700 leading-relaxed">{g.reason}</p>
                        <div className="text-[13px] text-forest-800 bg-forest-50 rounded-xl px-3 py-2">
                          <strong>Freshness tip:</strong> {g.storageTip}
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="grid md:grid-cols-2 gap-3">
                    <Callout tone="saffron" title="Eat these first" icon={ChefHat}>
                      <ul className="space-y-1">{groceryAudit.pantryFirstMeals?.map((m, i) => <li key={i}>• {m}</li>)}</ul>
                    </Callout>
                    <Callout tone="sky" title="Anti-impulse rules" icon={ShieldAlert}>
                      <ul className="space-y-1">{groceryAudit.smartShoppingRules?.map((r, i) => <li key={i}>• {r}</li>)}</ul>
                    </Callout>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* ═════════ SHARED: EVENT + GUESTS ═════════ */}
        {(activeTab === 'customizer' || activeTab === 'suggest') && (
          <div className="space-y-4 animate-rise">
            <section className="card space-y-4">
              <SectionTitle
                icon={Utensils}
                step="1"
                title="The event"
                hint="What are you hosting, and what are you serving?"
                right={
                  <button
                    type="button"
                    onClick={() => {
                      setEventType('Host a Party');
                      setCuisine('');
                      showToast('Event reset');
                    }}
                    className="btn-ghost btn-sm shrink-0"
                  >
                    Reset
                  </button>
                }
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="label" htmlFor="event">Event mode</label>
                  <select id="event" value={eventType} onChange={(e) => setEventType(e.target.value)} className="field-select">
                    <option>Host a Party</option><option>Potluck Planner</option><option>Restaurant Order</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="cuisine">Food style / cuisine</label>
                  <input id="cuisine" type="text" value={cuisine} onChange={(e) => setCuisine(e.target.value)} placeholder="South Indian, BBQ, Thai…" className="field" />
                </div>
              </div>
              <div className="scroll-x sm:flex-wrap sm:overflow-visible">
                {CUISINE_CHIPS.map((chip) => (
                  <button key={chip} onClick={() => setCuisine(chip)} className={`chip snap-start ${cuisine === chip ? 'chip-on' : 'chip-off'}`}>{chip}</button>
                ))}
              </div>
              <div className="pt-2 border-t border-ink-200/70 space-y-2">
                <label className="label mb-0" htmlFor="location">Find nearby restaurants / caterers</label>
                <div className="flex flex-wrap gap-2">
                  <input
                    id="location"
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="City, ZIP, or tap Use my location"
                    className="field flex-1 min-w-[180px]"
                  />
                  <button type="button" onClick={detectLocation} disabled={locating} className="btn-ghost btn-sm shrink-0">
                    <MapPin className="w-4 h-4" /> {locating ? 'Locating…' : 'Use my location'}
                  </button>
                  <button type="button" onClick={openNearbyRestaurants} className="btn-soft btn-sm shrink-0">
                    Find restaurants <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </section>

            <section className="card space-y-5">
              <SectionTitle
                icon={Users}
                step="2"
                title="Your guests"
                hint="General headcount plus guests you know well."
                right={
                  <button
                    type="button"
                    onClick={() => {
                      setGeneralGuests({ men: 0, women: 0, kids: 0 });
                      setKnownGuests([]);
                      setNewGuestName('');
                      setNewGuestTags([]);
                      setNewGuestNote('');
                      showToast('Guests cleared');
                    }}
                    className="btn-ghost btn-sm shrink-0"
                  >
                    Reset
                  </button>
                }
              />

              <div className="rounded-2xl bg-forest-50 border border-forest-100 p-3.5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-forest-700">Overall portion equivalents</div>
                  <div className="text-xs text-ink-500 mt-0.5">{portionSummary.totalHeadcount} total guests</div>
                </div>
                <div className="font-display font-bold text-2xl text-forest-900 tabular-nums">{portionSummary.overallPE} PE</div>
              </div>

              <div className="rounded-2xl bg-cream-100/70 border border-ink-200/60 divide-y divide-ink-200/70">
                {[
                  { key: 'men', label: 'Adult men', sub: '1.15× appetite' },
                  { key: 'women', label: 'Adult women', sub: '0.85× appetite' },
                  { key: 'kids', label: 'Kids & teens', sub: '0.55× appetite' },
                ].map(({ key, label, sub }) => (
                  <div key={key} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                    <div className="leading-tight">
                      <div className="text-[15px] font-semibold">{label}</div>
                      <div className="text-xs text-ink-500">{sub}</div>
                    </div>
                    <Stepper label={label} value={generalGuests[key]} min={0} onChange={(v) => setGeneralGuests({ ...generalGuests, [key]: v })} />
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="text-[13px] font-bold text-ink-700">Known guests <span className="font-normal text-ink-500">· exact diet & appetite</span></div>
                <ul className="grid md:grid-cols-2 gap-2.5">
                  {knownGuests.map((g) => (
                    <li key={g.id} className="rounded-2xl border border-ink-200 p-3.5 bg-white">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-[15px]">{g.name}</div>
                          <div className="text-xs text-ink-500">{g.appetite}</div>
                        </div>
                        <div className="flex items-center gap-1 -mr-1 -mt-1">
                          <button onClick={() => saveToFrequent(g)} className="btn-soft btn-sm !min-h-[34px] !px-3">Save</button>
                          <button onClick={() => setKnownGuests(knownGuests.filter((x) => x.id !== g.id))} aria-label={`Remove ${g.name}`} className="grid place-items-center w-9 h-9 rounded-full text-ink-400 hover:text-tomato-600 hover:bg-tomato-50">
                            <Trash2 className="w-[18px] h-[18px]" />
                          </button>
                        </div>
                      </div>
                      {g.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {g.tags.map((t) => <span key={t} className="text-[11.5px] font-medium bg-forest-50 text-forest-800 px-2.5 py-1 rounded-full">{t}</span>)}
                        </div>
                      )}
                      {g.note && <div className="text-[13px] text-ink-500 mt-2 italic">“{g.note}”</div>}
                    </li>
                  ))}
                </ul>

                {frequentGuests.length > 0 && (
                  <div>
                    <div className="text-xs text-ink-500 mb-1.5">Quick-add frequent guests</div>
                    <div className="scroll-x">
                      {frequentGuests.map((fg) => (
                        <button key={fg.id} onClick={() => setKnownGuests([...knownGuests, { ...fg, id: String(Date.now()) }])} className="chip chip-off snap-start">
                          <Plus className="w-3.5 h-3.5" /> {fg.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-2xl bg-cream-100/70 border border-dashed border-ink-300 p-3.5 space-y-2.5">
                  <div className="text-[13px] font-bold text-ink-700 flex items-center gap-1.5"><Plus className="w-4 h-4" /> Add a known guest</div>
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    <input type="text" placeholder="Name (e.g. Aunt Meena)" value={newGuestName} onChange={(e) => setNewGuestName(e.target.value)} className="field" aria-label="Guest name" />
                    <select value={newGuestAppetite} onChange={(e) => setNewGuestAppetite(e.target.value)} className="field-select" aria-label="Appetite">
                      {Object.keys(APPETITE_FACTORS).map((a) => <option key={a}>{a}</option>)}
                    </select>
                    <input type="text" placeholder="Note (e.g. eats half plate)" value={newGuestNote} onChange={(e) => setNewGuestNote(e.target.value)} className="field" aria-label="Note" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {DIETARY_TAGS.map((tag) => {
                      const active = newGuestTags.includes(tag);
                      return (
                        <button key={tag} onClick={() => setNewGuestTags(active ? newGuestTags.filter((t) => t !== tag) : [...newGuestTags, tag])} className={`chip ${active ? 'chip-on' : 'chip-off'}`}>
                          {active && <Check className="w-3.5 h-3.5" />} {tag}
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={addKnownGuest} disabled={!newGuestName.trim()} className="btn-primary w-full">
                    <Plus className="w-4 h-4" /> Add guest
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ═════════ TAB: PARTY MENU ═════════ */}
        {activeTab === 'customizer' && (
          <section className="card space-y-4 animate-rise">
            <SectionTitle
              icon={Sliders}
              step="3"
              title="Menu & live sliders"
              hint="Slide quantities. Everything above updates instantly."
              right={
                <button
                  type="button"
                  onClick={() => {
                    setMenuItems([]);
                    setAuditResult(null);
                    setAiApplied(false);
                    setAiAdjustedMap({});
                    setInitialMenuBaselineLbs(null);
                    showToast('Menu cleared');
                  }}
                  className="btn-ghost btn-sm shrink-0"
                >
                  Reset
                </button>
              }
            />
            <div className="scroll-x sm:flex-wrap sm:overflow-visible">
              <button
                type="button"
                onClick={runAISuggest}
                disabled={loading}
                className="chip chip-on snap-start disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                {loading ? 'Generating…' : 'Generate AI menu'}
              </button>
              <button type="button" onClick={() => setMenuItems(SAMPLE_MENUS['South Indian'])} className="chip chip-off snap-start">Load South Indian sample</button>
              <button type="button" onClick={() => setMenuItems(SAMPLE_MENUS['American BBQ'])} className="chip chip-off snap-start">Load BBQ sample</button>
            </div>

            {menuItems.length === 0 && (
              <div className="text-center text-sm text-ink-500 py-8 rounded-2xl bg-cream-100/70 border border-dashed border-ink-300">
                No dishes yet. Add one below or load a sample.
              </div>
            )}

            <ul className="space-y-3">
              {menuItems.map((item) => {
                const relevantPE = item.category === 'Dessert / Sweet' ? portionSummary.dessertPE : item.category === 'Main (Non-Veg)' ? portionSummary.nonVegPE : portionSummary.overallPE;
                const perPE = relevantPE > 0 ? (item.quantity / relevantPE).toFixed(2) : '0';
                const estLbs = itemToLbs(item).toFixed(1);
                const trayMode = isTrayUnit(item.unit);
                const sliderMin = item.unit === 'pieces' ? 1 : 0.5;
                const sliderStep = item.unit === 'pieces' ? 1 : 0.5;
                const baseMax = trayMode ? 12 : item.unit === 'pieces' ? 120 : 50;
                const sliderMax = Math.max(baseMax, Math.ceil(item.quantity));
                const pct = Math.max(0, Math.min(100, ((item.quantity - sliderMin) / Math.max(1, sliderMax - sliderMin)) * 100));
                const aiChange = aiAdjustedMap[item.id];

                return (
                  <li key={item.id} className={`rounded-2xl border p-3.5 space-y-2.5 transition ${aiChange ? 'border-forest-500 bg-forest-50/40' : 'border-ink-200 bg-white'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <FoodThumb name={item.name} category={item.category} />
                        <div className="min-w-0">
                          <div className="font-semibold text-[15px] leading-snug flex flex-wrap items-center gap-2">
                            <span>{item.name}</span>
                            {aiChange && (
                              <span className="text-[11px] font-bold bg-forest-100 text-forest-800 px-2 py-0.5 rounded-full">
                                AI updated: {aiChange.from} → {aiChange.to} {aiChange.unit}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-ink-500 mt-0.5">{item.category}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0 -mr-1">
                        <RiskBadge risk={item.wasteRisk} onClick={openRisk} />
                        <button onClick={() => setMenuItems(menuItems.filter((x) => x.id !== item.id))} aria-label={`Remove ${item.name}`} className="grid place-items-center w-9 h-9 rounded-full text-ink-400 hover:text-tomato-600 hover:bg-tomato-50">
                          <Trash2 className="w-[18px] h-[18px]" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-end justify-between gap-3">
                      <div className="font-display font-bold text-forest-700 leading-none">
                        <span className="text-3xl tabular-nums">{item.quantity}</span>
                      </div>
                      <select
                        value={MENU_UNIT_OPTIONS.includes(item.unit) ? item.unit : 'lbs'}
                        onChange={(e) => changeMenuItemUnit(item.id, e.target.value)}
                        className="field-select !min-h-[38px] !w-auto !rounded-xl text-sm font-semibold !py-1"
                        aria-label={`Unit for ${item.name}`}
                      >
                        {MENU_UNIT_OPTIONS.map((u) => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </div>

                    <input
                      type="range"
                      className="ff-range"
                      aria-label={`Quantity of ${item.name}`}
                      min={sliderMin} max={sliderMax} step={sliderStep}
                      value={item.quantity}
                      style={{ '--p': `${pct}%` }}
                      onChange={(e) => setMenuItems(menuItems.map((x) => (x.id === item.id ? { ...x, quantity: Number(e.target.value) } : x)))}
                    />

                    <div className="text-xs text-ink-500">
                      <strong className="text-ink-700">{perPE} {item.unit}</strong> per portion equivalent ({relevantPE} PE)
                      {trayMode && <span> · ~{estLbs} lbs total</span>}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="rounded-2xl bg-cream-100/70 border border-dashed border-ink-300 p-3.5 space-y-2.5">
              <div className="text-[13px] font-bold text-ink-700 flex items-center gap-1.5"><Plus className="w-4 h-4" /> Add a dish</div>
              <input type="text" placeholder="Dish name" value={newDish.name} onChange={(e) => setNewDish({ ...newDish, name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && addDish()} className="field" aria-label="Dish name" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <select value={newDish.category} onChange={(e) => setNewDish({ ...newDish, category: e.target.value })} className="field-select col-span-2" aria-label="Category">
                  <option>Main (Non-Veg)</option><option>Main (Veg)</option><option>Side / Rice / Bread</option>
                  <option>Appetizer</option><option>Dessert / Sweet</option><option>Drink</option>
                </select>
                <input type="number" inputMode="decimal" min="0.5" step="0.5" value={newDish.quantity} onChange={(e) => setNewDish({ ...newDish, quantity: Number(e.target.value) })} className="field" placeholder="Qty" aria-label="Quantity" />
                <select value={newDish.unit} onChange={(e) => setNewDish({ ...newDish, unit: e.target.value })} className="field-select" aria-label="Unit">
                  {MENU_UNIT_OPTIONS.map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <button onClick={addDish} className="btn-ghost w-full !bg-ink-900 !text-cream-50 hover:!bg-ink-700">
                <Plus className="w-4 h-4" /> Add dish
              </button>
            </div>

            <RunButton onClick={runAIAudit} disabled={loading || menuItems.length === 0} busy={loading} idle="Run Gemini zero-waste audit" busyLabel="Running zero-waste audit…" />

            {auditResult && (
              <div className="pt-4 border-t border-ink-200 space-y-3.5 animate-rise">
                <Segmented
                  value={resultTab}
                  onChange={setResultTab}
                  options={[{ id: 'audit', label: 'AI quantities' }, { id: 'organize', label: 'Organize & serve' }, { id: 'leftovers', label: 'If food is left' }]}
                />
                <button onClick={applyAllAIQuantities} className={`w-full ${aiApplied ? 'btn-primary' : 'btn-accent'}`}>
                  <CheckCircle2 className="w-5 h-5" />
                  {aiApplied ? 'Applied AI quantities to sliders' : 'Apply all AI quantities to sliders'}
                </button>

                {resultTab === 'audit' && (
                  <div className="space-y-3">
                    <Callout tone="forest" title="Summary" icon={Sparkles}>{auditResult.summary}</Callout>
                    {auditResult.dietaryAdjustments?.length > 0 && (
                      <Callout tone="saffron" title="Per-person dietary adjustments" icon={Users}>
                        <ul className="space-y-1">{auditResult.dietaryAdjustments.map((d, i) => <li key={i}>• {d}</li>)}</ul>
                      </Callout>
                    )}
                    <ul className="space-y-2.5">
                      {auditResult.auditedItems?.map((a, i) => {
                        const matched = menuItems.find((m) => m.id === a.id || m.name.toLowerCase() === a.name.toLowerCase());
                        const unit = matched?.unit || '';
                        const currentQty = matched?.quantity;
                        const changed = currentQty != null && currentQty !== a.recommendedQty;
                        return (
                          <li key={i} className="rounded-2xl border border-ink-200 p-3.5 flex justify-between items-start gap-3">
                            <div className="min-w-0">
                              <div className="font-semibold text-[15px] leading-snug">{a.name}</div>
                              <div className="text-forest-700 font-bold text-sm flex items-center gap-1.5 flex-wrap">
                                {changed && <span className="line-through text-ink-400 font-medium">{currentQty} {unit}</span>}
                                <span>→ {a.recommendedQty} {unit}</span>
                                {!changed && aiApplied && <span className="text-[11px] bg-forest-100 text-forest-800 px-2 py-0.5 rounded-full font-semibold">Applied</span>}
                              </div>
                              <p className="text-[13px] text-ink-700 mt-1 leading-relaxed">{a.reason}</p>
                            </div>
                            <RiskBadge risk={a.wasteRisk} onClick={openRisk} />
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {resultTab === 'organize' && auditResult.organizeAndServe && (
                  <div className="space-y-3">
                    <Callout tone="cream" title="Buffet flow order">
                      <ol className="list-decimal list-inside space-y-1">{auditResult.organizeAndServe.buffetOrder?.map((s, i) => <li key={i}>{s}</li>)}</ol>
                    </Callout>
                    <Callout tone="cream" title="Staggered 50/50 replenishment">{auditResult.organizeAndServe.replenishmentTip}</Callout>
                    <Callout tone="cream" title="Plate & scoop sizing">{auditResult.organizeAndServe.plateAndScoopTip}</Callout>
                    <Callout tone="cream" title="Keep separate until serving">{auditResult.organizeAndServe.keepSeparate?.join(', ')}</Callout>
                  </div>
                )}

                {resultTab === 'leftovers' && auditResult.leftoverRecovery && (
                  <div className="space-y-3">
                    <Callout tone="cream" title="Take-home station">{auditResult.leftoverRecovery.takeHomeTip}</Callout>
                    <Callout tone="sky" title="Safe cooling & storage">
                      <ul className="list-disc list-inside space-y-1">{auditResult.leftoverRecovery.storageRules?.map((r, i) => <li key={i}>{r}</li>)}</ul>
                    </Callout>
                    <Callout tone="saffron" title="Next-day remix recipes" icon={ChefHat}>
                      <ul className="list-disc list-inside space-y-1">{auditResult.leftoverRecovery.nextDayRemixes?.map((r, i) => <li key={i}>{r}</li>)}</ul>
                    </Callout>
                    <Callout tone="forest" title="Surplus sharing">{auditResult.leftoverRecovery.surplusSharingTip}</Callout>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ═════════ TAB: AI SUGGEST ═════════ */}
        {activeTab === 'suggest' && (
          <section className="card text-center space-y-4 py-8 animate-rise">
            <div className="mx-auto grid place-items-center w-16 h-16 rounded-3xl bg-saffron-50 text-saffron-600">
              <Sparkles className="w-8 h-8" />
            </div>
            <h2 className="font-display font-bold text-2xl leading-tight">A complete zero-waste <span className="text-forest-600">{cuisine || 'custom'}</span> menu</h2>
            <p className="text-[15px] text-ink-500 max-w-md mx-auto leading-relaxed">
              Gemini builds an authentic menu for <strong className="text-ink-700">{portionSummary.overallPE} portion equivalents</strong> and{' '}
              <strong className="text-ink-700">{knownGuests.length} known guest {knownGuests.length === 1 ? 'profile' : 'profiles'}</strong>, then loads it straight into your sliders.
            </p>
            <div className="max-w-sm mx-auto pt-2">
              <RunButton onClick={runAISuggest} disabled={loading} busy={loading} idle="Generate & open in sliders" busyLabel="Generating menu…" />
            </div>
          </section>
        )}

        {/* ═════════ TAB: IMPACT ═════════ */}
        {activeTab === 'impact' && (
          <div className="space-y-4 animate-rise">
            <section className="card">
              <SectionTitle
                icon={Leaf}
                title="Your lifetime impact"
                hint="Everything you've pledged so far, saved on this device."
                right={
                  <button type="button" onClick={resetAllCache} className="btn-ghost btn-sm shrink-0">
                    <RefreshCw className="w-3.5 h-3.5" /> Reset cache
                  </button>
                }
              />
              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <div className="rounded-2xl bg-forest-50 border border-forest-100 p-4">
                  <div className="font-display font-bold text-3xl text-forest-800 tabular-nums">{pledgedStats.foodLbs}</div>
                  <div className="text-xs font-semibold text-forest-700 mt-1">lbs of food rescued</div>
                </div>
                <div className="rounded-2xl bg-saffron-50 border border-saffron-100 p-4">
                  <div className="font-display font-bold text-3xl text-saffron-700 tabular-nums">{pledgedStats.meals}</div>
                  <div className="text-xs font-semibold text-saffron-700 mt-1">meals pledged</div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl bg-gradient-to-br from-forest-800 to-forest-600 text-cream-50 p-5 sm:p-7 shadow-card relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-saffron-500/20" aria-hidden />
              <h2 className="font-display font-bold text-2xl leading-tight relative">Join the @platesofpromisehosa movement</h2>
              <p className="text-[15px] text-forest-100 mt-2 max-w-xl leading-relaxed relative">
                Households generate roughly one-third of all U.S. surplus food. Every 1.2 lbs not wasted equals a full meal—and every 3.6 lbs can feed a person facing hunger for an entire day.
              </p>
              <a href="https://instagram.com/platesofpromisehosa" target="_blank" rel="noreferrer" className="btn bg-cream-50 text-forest-900 hover:bg-white mt-4 relative w-full sm:w-auto">
                Follow @platesofpromisehosa <ExternalLink className="w-4 h-4" />
              </a>
            </section>

            <div>
              <h3 className="font-display font-bold text-xl mb-3 px-1">Watch & learn</h3>
              <div className="scroll-x md:grid md:grid-cols-3 md:overflow-visible md:mx-0 md:px-0 gap-3.5">
                {VIDEOS.map((v) => (
                  <article key={v.id} className="snap-start shrink-0 w-[80%] sm:w-[55%] md:w-auto bg-white rounded-3xl border border-ink-200/70 overflow-hidden shadow-card">
                    <div className="aspect-video bg-forest-900">
                      <iframe
                        className="w-full h-full" loading="lazy"
                        src={`https://www.youtube.com/embed/${v.id}`} title={v.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen
                      />
                    </div>
                    <div className="p-3.5">
                      <div className="font-semibold text-[14.5px] leading-snug line-clamp-2 min-h-[2.5rem]">{v.title}</div>
                      <div className="flex items-center justify-between mt-2.5 text-xs text-ink-500">
                        <span className="truncate pr-2">{v.channel}</span>
                        <a href={v.url} target="_blank" rel="noreferrer" className="text-forest-700 font-bold flex items-center gap-1 shrink-0 min-h-[32px]">
                          <Play className="w-3.5 h-3.5" /> Watch
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ───────── Mobile bottom navigation ───────── */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 backdrop-blur-xl border-t border-ink-200 pb-safe" style={{ backgroundColor: 'rgba(255,255,255,.94)' }} aria-label="Main">
        <div className="grid grid-cols-4 px-2 pt-1.5 pb-1.5">
          {TABS.map(({ id, label, icon: Icon }) => {
            const on = activeTab === id;
            return (
              <button key={id} onClick={() => changeTab(id)} aria-current={on ? 'page' : undefined} className="flex flex-col items-center gap-0.5 py-1 min-h-[54px] active:scale-95 transition">
                <span className={`grid place-items-center h-8 w-14 rounded-full transition ${on ? 'bg-forest-100 text-forest-800' : 'text-ink-500'}`}>
                  <Icon className="w-[22px] h-[22px]" strokeWidth={on ? 2.4 : 2} />
                </span>
                <span className={`text-[11px] ${on ? 'font-bold text-forest-800' : 'font-medium text-ink-500'}`}>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ───────── Toast ───────── */}
      {toast && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-8 z-50 animate-slideUp px-4 w-full max-w-md pointer-events-none">
          <div className="bg-forest-900 text-cream-50 text-sm font-medium rounded-2xl px-4 py-3 shadow-pop flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-saffron-500 shrink-0" /> {toast}
          </div>
        </div>
      )}

      {/* ───────── Share & Export sheet ───────── */}
      <Sheet open={showShareModal} onClose={closeShare} title="Share or export your plan">
        <div className="space-y-2.5">
          <button onClick={shareViaWhatsApp} className="btn-primary w-full justify-start !px-4">
            <MessageCircle className="w-5 h-5" /> Share on WhatsApp
          </button>
          <button onClick={shareNative} className="btn-soft w-full justify-start !px-4">
            <Share2 className="w-5 h-5" /> Share to any app
          </button>
          <button onClick={copyShareSummary} className="btn-soft w-full justify-start !px-4">
            {copiedCaption ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
            {copiedCaption ? 'Copied to clipboard!' : 'Copy formatted text'}
          </button>
          <button onClick={exportPlanPDF} className="btn-soft w-full justify-start !px-4">
            <FileText className="w-5 h-5" /> Save / Print as PDF
          </button>
        </div>
      </Sheet>

      {/* ───────── Risk guide sheet ───────── */}
      <Sheet open={showRiskModal} onClose={closeRisk} title="Waste risk & freshness guide">
        <div className="space-y-2.5 text-[14px] leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-tomato-50 border border-tomato-100">
            <strong className="text-tomato-700">High risk.</strong> Spoils fast in the fridge or the Danger Zone (40°F–140°F): fresh herbs, leafy greens, berries, tomatoes, avocados, seafood, and mayo or dairy salads. Buy only what you'll eat in 3–4 days.
          </div>
          <div className="p-3.5 rounded-2xl bg-saffron-50 border border-saffron-100">
            <strong className="text-saffron-700">Medium risk.</strong> Holds 5–7 days refrigerated or freezes well: milk, bread, curries, biryani, roasted meats.
          </div>
          <div className="p-3.5 rounded-2xl bg-forest-50 border border-forest-100">
            <strong className="text-forest-700">Low risk.</strong> Shelf-stable or freezer staples: dry grains, frozen veggies, whole uncut citrus, sealed snacks.
          </div>
        </div>
      </Sheet>
    </div>
  );
}
