import { useState, useMemo, useEffect } from "react";
import { supabase } from "./supabaseClient";
const ADMIN_CODE = "1234455";
const STORAGE_KEY = "ya_scorlat_promax_v1";

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "سماعات لاسلكية عازلة للضجيج X1",
    category: "إلكترونيك",
    price: 349,
    oldPrice: 499,
    rating: "4.9",
    isNew: true,
    isDeal: true,
    options: ["Matte Black", "Silver Edition", "Pro Bundle"],
    description:
      "صوت نقي وعزل ضجيج فعال للاستخدام اليومي، السفر، والتركيز الطويل مع بطارية تدوم ساعات.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 2,
    name: "حقيبة ظهر عملية مقاومة للماء",
    category: "حقايب وسفر",
    price: 279,
    oldPrice: 360,
    rating: "4.8",
    isNew: false,
    isDeal: true,
    options: ["20L Noir", "28L Voyage", "35L Expedition"],
    description:
      "تصميم عملي وخفيف بهيكل مقاوم للرذاذ والماء مع جيوب منظمة للبيسي والأغراض اليومية.",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 3,
    name: "ساعة رياضية بهيكل معدني",
    category: "أكسيسوارات",
    price: 420,
    oldPrice: 550,
    rating: "4.9",
    isNew: true,
    isDeal: false,
    options: ["41mm Steel", "45mm Stealth", "Sport Strap"],
    description:
      "هيكل متين ومظهر أنيق يجمع بين الطابع الرياضي واللمسة الفاخرة للنهار والليل.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 4,
    name: "مصباح مكتبي حديث بإنارة قابلة للتعديل",
    category: "منزل ومكتب",
    price: 189,
    oldPrice: 240,
    rating: "4.7",
    isNew: true,
    isDeal: true,
    options: ["Warm White", "Daylight", "Desk Pro"],
    description:
      "إضاءة مريحة للعين مناسبة للمذاكرة، العمل، أو إعداد زاوية مكتب أنيقة وهادئة.",
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 5,
    name: "نظارة شمسية بتصميم عصري",
    category: "أزياء وأكسيسوارات",
    price: 149,
    oldPrice: 199,
    rating: "4.8",
    isNew: false,
    isDeal: true,
    options: ["Classic Frame", "Oversized", "Tinted Lens"],
    description:
      "إطار خفيف وثابت مع عدسات حماية من الأشعة لإطلالة يومية حادة ومريحة.",
    image:
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: 6,
    name: "مقلاة هوائية صغيرة للمطبخ اليومي",
    category: "منزل ومطبخ",
    price: 590,
    oldPrice: 720,
    rating: "4.9",
    isNew: true,
    isDeal: false,
    options: ["4.5L Compact", "6.0L Family"],
    description:
      "تحضير سريع ونظيف للوجبات اليومية بتحكم سهل في الحرارة والوقت.",
    image:
      "https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80",
  },
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [products, setProducts] = useState(saved?.products || INITIAL_PRODUCTS);
  const [view, setView] = useState("home");

  // الشريط الإعلاني و EVENT
  const [announcement, setAnnouncement] = useState(
    saved?.announcement ||
      "YA_SCORLAT PRO MAX — استعمل كود YS10 لخصم 10% • توصيل سريع لجميع المدن"
  );
  const [eventEnabled, setEventEnabled] = useState(
    saved?.eventEnabled !== undefined ? saved.eventEnabled : true
  );
  const [eventBadge, setEventBadge] = useState(
    saved?.eventBadge || "DROP & EVENT"
  );
  const [eventTitle, setEventTitle] = useState(
    saved?.eventTitle || "YA_SCORLAT — نسخة الإطلاق الخاصة"
  );
  const [eventText, setEventText] = useState(
    saved?.eventText ||
      "اكتشف أحدث القطع والعروض الحصرية — تقدر تتحكم في الإيفينت أو تخفيه وتدخل نيشان للرئيسية من Admin Panel."
  );

  // Admin Panel
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminTab, setAdminTab] = useState("event");
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [adminToast, setAdminToast] = useState("");

  // إضافة منتوج جديد
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "أزياء وأكسيسوارات",
    price: "",
    oldPrice: "",
    optionsText: "Standard, Pro",
    description:
      "منتوج مختار بعناية من تشكيلة YA_SCORLAT بجودة عالية وأداء موثوق.",
    isNew: true,
    isDeal: false,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  });

  // البحث، الفئة، الترتيب، المفضلة، المعاينة السريعة
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("الكل");
  const [sortBy, setSortBy] = useState("featured");
  const [wishlist, setWishlist] = useState(saved?.wishlist || []);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [quickOption, setQuickOption] = useState("");

  // السلة، الخصم، الطلبات
  const [cart, setCart] = useState(saved?.cart || []);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoMessage, setPromoMessage] = useState("");
  const [orderDone, setOrderDone] = useState(false);
  const [formError, setFormError] = useState("");
  const [orders, setOrders] = useState(saved?.orders || []);
  const [customer, setCustomer] = useState({
    fullName: "",
    phone: "",
    city: "",
    notes: "",
  });
useEffect(() => {
    const fetchFromSupabase = async () => {
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('*')
        .order('id', { ascending: false });

      if (!productsError && productsData) {
        setProducts(productsData);
      }

      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .order('id', { ascending: false });

      if (!ordersError && ordersData) {
        setOrders(ordersData);
      }
    };

    fetchFromSupabase();
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          products,
          announcement,
          eventEnabled,
          eventBadge,
          eventTitle,
          eventText,
          wishlist,
          cart,
          orders,
        })
      );
    } catch {
      // تجاهل أخطاء التخزين المحلي إن وجدت
    }
  }, [
    products,
    announcement,
    eventEnabled,
    eventBadge,
    eventTitle,
    eventText,
    wishlist,
    cart,
    orders,
  ]);

  const notifyAdmin = (msg) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(""), 2600);
  };

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ["الكل", ...unique];
  }, [products]);

  const dealsProducts = useMemo(
    () => products.filter((p) => p.isDeal),
    [products]
  );
  const newProducts = useMemo(
    () => products.filter((p) => p.isNew),
    [products]
  );

  const allFilteredProducts = useMemo(() => {
    const filtered = products.filter((item) => {
      const matchesCategory =
        selectedCategory === "الكل" || item.category === selectedCategory;
      const matchesQuery =
        item.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        item.category.toLowerCase().includes(query.trim().toLowerCase());
      return matchesCategory && matchesQuery;
    });

    const sorted = [...filtered];
    if (sortBy === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (sortBy === "discount") {
      const disc = (p) =>
        p.oldPrice && p.oldPrice > p.price
          ? (p.oldPrice - p.price) / p.oldPrice
          : 0;
      sorted.sort((a, b) => disc(b) - disc(a));
    }
    return sorted;
  }, [products, query, selectedCategory, sortBy]);

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const openQuickView = (product) => {
    setQuickViewProduct(product);
    setQuickOption(product.options?.[0] || "Standard");
  };

  const addToCart = (product, chosenOption = null) => {
    const opt = chosenOption || product.options?.[0] || "Standard";
    const lineKey = `${product.id}__${opt}`;
    setOrderDone(false);

    setCart((prev) => {
      const existing = prev.find((entry) => entry.lineKey === lineKey);
      if (existing) {
        return prev.map((entry) =>
          entry.lineKey === lineKey ? { ...entry, qty: entry.qty + 1 } : entry
        );
      }
      return [
        ...prev,
        {
          ...product,
          lineKey,
          selectedOption: opt,
          qty: 1,
        },
      ];
    });
  };

  const updateQty = (lineKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.lineKey === lineKey ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (lineKey) => {
    setCart((prev) => prev.filter((item) => item.lineKey !== lineKey));
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === "YS10") {
      setPromoApplied(true);
      setPromoMessage("تم تفعيل خصم 10% بكود YS10");
    } else {
      setPromoApplied(false);
      setPromoMessage("الكود غير صحيح — جرب YS10");
    }
  };

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const discountAmount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const shippingFee = subtotal === 0 || subtotal >= 400 ? 0 : 25;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const fullName = customer.fullName.trim();
    const phone = customer.phone.trim();
    const city = customer.city.trim();

    if (fullName.length < 2 || phone.length < 6 || city.length < 2) {
      setFormError(
        "خاصك تدخل معلوماتك كاملة (الاسم الكامل، رقم الهاتف، والمدينة/العنوان) باش تكمل الكوموند."
      );
      return;
    }

    setFormError("");
    const newOrder = {
      id: Date.now(),
      status: "جديد",
      customer: {
        fullName,
        phone,
        city,
        notes: customer.notes.trim(),
      },
      items: cart,
      discountAmount,
      shippingFee,
      total: finalTotal,
      createdAt: new Date().toLocaleString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setOrders((prev) => [newOrder, ...prev]);
    const { error } = await supabase
    .from('orders')
    .insert([
      {
        customer_name: customer.fullName,
        phone: customer.phone,
        city: customer.city,
        notes: customer.notes,
        items: cart,
        discount_amount: discountAmount,
        shipping_fee: shippingFee,
        total: finalTotal,
        status: 'قيد الانتظار'
      }
    ]);

  if (error) {
    console.error('Error saving order:', error);
  }
    setOrderDone(true);
    setCart([]);
    setPromoApplied(false);
    setPromoInput("");
    setPromoMessage("");
    setCustomer({ fullName: "", phone: "", city: "", notes: "" });
  };

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (codeInput.trim() === ADMIN_CODE) {
      setIsAdminUnlocked(true);
      setCodeError("");
      setCodeInput("");
    } else {
      setCodeError("الكود غالط! الكود الصحيح هو 1234455");
    }
  };

  const handleToggleEvent = () => {
    const nextState = !eventEnabled;
    setEventEnabled(nextState);
    if (!nextState) {
      setView("home");
    }
    notifyAdmin(
      nextState
        ? "تم تفعيل قسم EVENT في الصفحة الأولى."
        : "تم إخفاء EVENT والرجوع نيشان للصفحة الرئيسية."
    );
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const cleanName = newProduct.name.trim();
    const cleanCategory = newProduct.category.trim();
    const priceNum = Number(newProduct.price);
    const oldPriceNum = newProduct.oldPrice ? Number(newProduct.oldPrice) : null;

    if (!cleanName || !cleanCategory || !priceNum || priceNum <= 0) {
      notifyAdmin("تأكد من إدخال اسم المنتوج، الفئة، والثمن الصحيح.");
      return;
    }

    const parsedOptions = newProduct.optionsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const created = {
      id: Date.now(),
      name: cleanName,
      category: cleanCategory,
      price: priceNum,
      oldPrice: oldPriceNum && oldPriceNum > priceNum ? oldPriceNum : null,
      rating: "5.0",
      options: parsedOptions.length > 0 ? parsedOptions : ["Standard"],
      description:
        newProduct.description.trim() ||
        "منتوج جديد من تشكيلة YA_SCORLAT.",
      isNew: Boolean(newProduct.isNew),
      isDeal: Boolean(newProduct.isDeal),
      image:
        newProduct.image.trim() ||
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    };

    setProducts((prev) => [created, ...prev]);
    const { error } = await supabase
    .from('products')
    .insert([
      {
        name: created.name,
        price: created.price,
        old_price: created.oldPrice || null,
        description: created.description,
        is_new: created.isNew,
        is_deal: created.isDeal,
        image: created.image
      }
    ]);

  if (error) {
    console.error('Error adding product:', error);
  }
    setNewProduct({
      ...newProduct,
      name: "",
      price: "",
      oldPrice: "",
    });
    notifyAdmin("تزاد المنتوج الجديد بنجاح في المتجر!");
  };

  const handleDeleteProduct = async (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting product:', error);
  }
    notifyAdmin("تم حذف المنتوج.");
  };

  const handleOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
  };

  const renderProductCard = (product) => {
    const hasDiscount = product.oldPrice && product.oldPrice > product.price;
    const discount = hasDiscount
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : null;
    const isFav = wishlist.includes(product.id);

    return (
      <article
        key={product.id}
        className="group bg-white border border-slate-200 hover:border-[#1D4ED8]/70 rounded-2xl overflow-hidden flex flex-col justify-between transition shadow-xs hover:shadow-md"
      >
        <div>
          <div className="relative h-52 bg-slate-100 overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              onClick={() => openQuickView(product)}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300 cursor-pointer"
            />

            <div className="absolute top-3 right-3 flex flex-wrap gap-1.5">
              {product.isNew && (
                <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-[#1D4ED8] text-white">
                  جديد
                </span>
              )}
              {discount && (
                <span className="text-[11px] font-extrabold px-2 py-1 rounded-lg bg-emerald-400 text-slate-950">
                  -{discount}%
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              title="المفضلة"
              className={`absolute top-3 left-3 w-8 h-8 rounded-full flex items-center justify-center text-sm font-black border transition cursor-pointer ${
                isFav
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-white/90 text-slate-700 border-slate-200 hover:bg-white"
              }`}
            >
              ♥
            </button>

            <button
              type="button"
              onClick={() => openQuickView(product)}
              className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-slate-950/80 hover:bg-slate-950 text-white text-[11px] font-bold transition cursor-pointer"
            >
              معاينة سريعة
            </button>
          </div>

          <div className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
              <span>{product.category}</span>
              <span className="text-amber-500">★ {product.rating || "4.9"}</span>
            </div>
            <h3
              onClick={() => openQuickView(product)}
              className="font-bold text-base leading-snug text-slate-900 hover:text-[#1D4ED8] transition cursor-pointer"
            >
              {product.name}
            </h3>
          </div>
        </div>

        <div className="px-4 pb-4 pt-2.5 flex items-center justify-between border-t border-slate-100">
          <div>
            <span className="text-lg font-black text-slate-900">
              {product.price} درهم
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through mr-2">
                {product.oldPrice}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1D4ED8] text-white text-xs font-extrabold transition cursor-pointer"
          >
            + أضف للسلة
          </button>
        </div>
      </article>
    );
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F4F6FA] text-[#0F172A] font-sans">
      {/* شريط إعلاني علوي */}
      <div className="bg-[#0F172A] text-amber-300 text-xs font-bold py-2 px-4 text-center tracking-wide">
        {announcement}
      </div>

      {/* الهيدر */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div
            onClick={() => setView("home")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0F172A] border-2 border-[#1D4ED8] text-white flex items-center justify-center font-black tracking-tighter text-sm">
              YS
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg tracking-wider leading-none text-[#0F172A]">
                  YA_SCORLAT
                </span>
                <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#1D4ED8]/10 text-[#1D4ED8]">
                  PRO MAX
                </span>
              </div>
              <span className="text-[11px] text-emerald-700 font-semibold block mt-0.5">
                متجر متكامل للتجربة والطلب
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setView("home")}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                view === "home"
                  ? "bg-white text-[#1D4ED8] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => setView("all")}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                view === "all"
                  ? "bg-white text-[#1D4ED8] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              المنتوجات
            </button>
            <button
              type="button"
              onClick={() => setView("wishlist")}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                view === "wishlist"
                  ? "bg-white text-[#1D4ED8] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              المفضلة ({wishlist.length})
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAdminOpen(true)}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold border border-slate-200 transition cursor-pointer"
            >
              Admin
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition cursor-pointer"
            >
              <span>السلة</span>
              <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-400 text-slate-950 font-extrabold">
                {totalItems}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* الصفحة الرئيسية */}
      {view === "home" && (
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-10">
          {eventEnabled ? (
            <section className="rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#111C36] to-[#1D4ED8]/40 text-white p-6 sm:p-10 border border-slate-800 space-y-5 shadow-lg">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs font-extrabold px-3.5 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30">
                  {eventBadge}
                </span>
                <button
                  type="button"
                  onClick={() => setIsAdminOpen(true)}
                  className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 transition cursor-pointer"
                >
                  تحكم في EVENT / المنتوجات
                </button>
              </div>

              <div className="space-y-2.5 max-w-2xl">
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                  {eventTitle}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {eventText}
                </p>
              </div>

              <div className="pt-1 flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => setView("all")}
                  className="px-5 py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs sm:text-sm font-extrabold transition cursor-pointer"
                >
                  تصفح جميع المنتوجات
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("الكل");
                    setSortBy("discount");
                    setView("all");
                  }}
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
                >
                  أقوى التخفيضات
                </button>
              </div>
            </section>
          ) : (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h1 className="text-xl font-black text-slate-900">
                  الواجهة الرئيسية — YA_SCORLAT
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  قسم EVENT مخفي حالياً — يمكنك تفعيله أو إضافة منتوجات جديدة من Admin Panel.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView("all")}
                className="px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-extrabold transition cursor-pointer"
              >
                جميع المنتوجات
              </button>
            </div>
          )}

          {/* مميزات المتجر */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-extrabold text-[#1D4ED8]">جودة مختارة</p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                منتوجات متنوعة بتفاصيل واضحة ومعاينة سريعة
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-extrabold text-emerald-700">توصيل مجاني فوق 400 درهم</p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                أو 25 درهم للطلبات الأقل من 400 درهم
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-extrabold text-amber-700">كود خصم YS10</p>
              <p className="text-sm font-bold text-slate-900 mt-1">
                استعملو داخل السلة باش تستافد من خصم 10%
              </p>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">تخفيضات مميزة</h2>
              <button
                type="button"
                onClick={() => setView("all")}
                className="text-xs font-extrabold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                شوف الكل ←
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {dealsProducts.map(renderProductCard)}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900">حوايج جداد</h2>
              <button
                type="button"
                onClick={() => setView("all")}
                className="text-xs font-extrabold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                شوف الكل ←
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {newProducts.map(renderProductCard)}
            </div>
          </section>
        </main>
      )}

      {/* صفحة جميع المنتوجات */}
      {view === "all" && (
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900">
                جميع المنتوجات ({allFilteredProducts.length})
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                بحث فوري، تصفية حسب الفئة، وترتيب حسب الثمن أو التخفيض.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="قلّب على أي منتوج..."
                className="w-full sm:w-64 px-4 py-2 text-sm bg-white border border-slate-200 focus:border-[#1D4ED8] rounded-xl outline-none"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3.5 py-2 text-sm bg-white border border-slate-200 focus:border-[#1D4ED8] rounded-xl outline-none font-semibold"
              >
                <option value="featured">الترتيب: افتراضي</option>
                <option value="price-asc">الثمن: من الأرخص للأغلى</option>
                <option value="price-desc">الثمن: من الأغلى للأرخص</option>
                <option value="discount">أكبر نسبة تخفيض</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer border ${
                    active
                      ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {allFilteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500">
              ما كاين حتى منتوج كيطابق البحث أو الفئة المختارة.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {allFilteredProducts.map(renderProductCard)}
            </div>
          )}
        </main>
      )}

      {/* صفحة المفضلة */}
      {view === "wishlist" && (
        <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              قائمة المفضلة ({wishlist.length})
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              المنتوجات اللي حفظتيهم باش ترجع ليهم فينما بغيتي.
            </p>
          </div>

          {wishlist.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-500">
                المفضلة خاوية دابا — برك على ♥ في أي منتوج باش تضيفو هنا.
              </p>
              <button
                type="button"
                onClick={() => setView("all")}
                className="px-4 py-2 rounded-xl bg-[#1D4ED8] text-white text-xs font-extrabold cursor-pointer"
              >
                استكشف المنتوجات
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products
                .filter((p) => wishlist.includes(p.id))
                .map(renderProductCard)}
            </div>
          )}
        </main>
      )}

      {/* معاينة سريعة للمنتوج */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
            <div className="h-64 md:h-auto bg-slate-100">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#1D4ED8]">
                    {quickViewProduct.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuickViewProduct(null)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-extrabold cursor-pointer"
                  >
                    إغلاق
                  </button>
                </div>

                <h3 className="text-xl font-black text-slate-900">
                  {quickViewProduct.name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {quickViewProduct.description}
                </p>

                <div className="pt-1">
                  <p className="text-xs font-extrabold text-slate-700 mb-2">
                    اختار النسخة / الخيار:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(quickViewProduct.options || ["Standard"]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuickOption(opt)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          quickOption === opt
                            ? "bg-[#0F172A] text-white border-[#0F172A]"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xl font-black text-slate-900">
                    {quickViewProduct.price} درهم
                  </span>
                  {quickViewProduct.oldPrice &&
                    quickViewProduct.oldPrice > quickViewProduct.price && (
                      <span className="text-xs text-slate-400 line-through mr-2">
                        {quickViewProduct.oldPrice}
                      </span>
                    )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(quickViewProduct, quickOption);
                    setQuickViewProduct(null);
                    setIsCartOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-extrabold transition cursor-pointer"
                >
                  أضف واذهب للسلة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* السلة وإتمام الطلب */}
      {isCartOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-950/50">
          <div className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <span className="font-black text-lg">سلة الطلب ({totalItems})</span>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-bold cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {orderDone && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm">
                  <p className="font-extrabold">تم تسجيل طلبك بنجاح!</p>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    معلوماتك والطلب تسجلو، وتقدر تشوفهم في Admin Panel &gt; الطلبات.
                  </p>
                </div>
              )}

              {cart.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-10">
                  السلة خاوية دابا. ضيف شي منتوج باش تكوموندي.
                </p>
              ) : (
                <>
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.lineKey}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-lg object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold truncate">{item.name}</h3>
                          <p className="text-[11px] text-slate-500 font-semibold">
                            الخيار: {item.selectedOption}
                          </p>
                          <p className="text-xs font-extrabold text-[#1D4ED8] mt-0.5">
                            {item.price * item.qty} درهم
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateQty(item.lineKey, -1)}
                            className="px-2 py-0.5 rounded bg-white border border-slate-200 font-bold text-xs cursor-pointer"
                          >
                            -
                          </button>
                          <span className="text-xs font-bold w-5 text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.lineKey, 1)}
                            className="px-2 py-0.5 rounded bg-white border border-slate-200 font-bold text-xs cursor-pointer"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.lineKey)}
                            className="px-1.5 py-0.5 rounded text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* كود الخصم */}
                  <form onSubmit={handleApplyPromo} className="space-y-1.5 pt-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="كود الخصم (جرب YS10)"
                        className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 focus:border-[#1D4ED8] outline-none"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold cursor-pointer"
                      >
                        تطبيق
                      </button>
                    </div>
                    {promoMessage && (
                      <p
                        className={`text-xs font-bold ${
                          promoApplied ? "text-emerald-700" : "text-rose-600"
                        }`}
                      >
                        {promoMessage}
                      </p>
                    )}
                  </form>

                  {/* معلومات الكليان الإلزامية */}
                  <form
                    onSubmit={handleCheckout}
                    className="space-y-3 pt-3 border-t border-slate-200"
                  >
                    <p className="text-xs font-extrabold text-slate-800">
                      معلومات الكليان (إلزامية لإتمام الطلب)
                    </p>

                    {formError && (
                      <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                        {formError}
                      </p>
                    )}

                    <input
                      type="text"
                      required
                      minLength={2}
                      value={customer.fullName}
                      onChange={(e) =>
                        setCustomer({ ...customer, fullName: e.target.value })
                      }
                      placeholder="الاسم الكامل *"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-[#1D4ED8] outline-none"
                    />
                    <input
                      type="tel"
                      required
                      minLength={6}
                      value={customer.phone}
                      onChange={(e) =>
                        setCustomer({ ...customer, phone: e.target.value })
                      }
                      placeholder="رقم الهاتف *"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-[#1D4ED8] outline-none"
                    />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={customer.city}
                      onChange={(e) =>
                        setCustomer({ ...customer, city: e.target.value })
                      }
                      placeholder="المدينة والعنوان *"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:border-[#1D4ED8] outline-none"
                    />
                    <input
                      type="text"
                      value={customer.notes}
                      onChange={(e) =>
                        setCustomer({ ...customer, notes: e.target.value })
                      }
                      placeholder="ملاحظة إضافية للتوصيل (اختياري)"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1D4ED8] outline-none"
                    />

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-extrabold text-sm transition cursor-pointer"
                    >
                      تأكيد الطلب — {finalTotal} درهم
                    </button>
                  </form>
                </>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>المجموع الفرعي:</span>
                <span className="font-bold">{subtotal} درهم</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>خصم YS10:</span>
                  <span>-{discountAmount} درهم</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>التوصيل:</span>
                <span className="font-bold">
                  {shippingFee === 0 ? "مجاني" : `${shippingFee} درهم`}
                </span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t border-slate-200">
                <span>المجموع النهائي:</span>
                <span>{finalTotal} درهم</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Panel Pro Max */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  YA_SCORLAT — Admin Panel Pro Max
                </h2>
                <p className="text-xs text-slate-500">
                  إدارة EVENT والصفحة الرئيسية، إضافة وحذف المنتوجات، ومتابعة الطلبات.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAdminOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-extrabold cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            {!isAdminUnlocked ? (
              <form onSubmit={handleUnlockAdmin} className="space-y-4">
                <label className="block text-sm font-bold text-slate-800">
                  أدخل كود الدخول للأدمين
                </label>
                <input
                  type="password"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="الكود السري..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-[#1D4ED8] outline-none text-sm"
                />
                {codeError && (
                  <p className="text-xs font-bold text-rose-600">{codeError}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1D4ED8] text-white text-sm font-extrabold transition cursor-pointer"
                >
                  فتح لوحة التحكم
                </button>
              </form>
            ) : (
              <div className="space-y-5">
                {adminToast && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-extrabold">
                    {adminToast}
                  </div>
                )}

                <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setAdminTab("event")}
                    className={`flex-1 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                      adminTab === "event"
                        ? "bg-white text-[#1D4ED8] shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    EVENT والرئيسية
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab("products")}
                    className={`flex-1 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                      adminTab === "products"
                        ? "bg-white text-[#1D4ED8] shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    المنتوجات ({products.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminTab("orders")}
                    className={`flex-1 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                      adminTab === "orders"
                        ? "bg-white text-[#1D4ED8] shadow-xs"
                        : "text-slate-600"
                    }`}
                  >
                    الطلبات ({orders.length})
                  </button>
                </div>

                {adminTab === "event" && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-sm font-black text-slate-900">
                        حالة EVENT في الصفحة الأولى
                      </span>
                      <button
                        type="button"
                        onClick={handleToggleEvent}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                          eventEnabled
                            ? "bg-rose-600 hover:bg-rose-700 text-white"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white"
                        }`}
                      >
                        {eventEnabled
                          ? "إخفاء EVENT والذهاب للرئيسية"
                          : "تفعيل EVENT"}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={eventBadge}
                        onChange={(e) => setEventBadge(e.target.value)}
                        placeholder="شارة الإيفينت (Badge)"
                        className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold outline-none"
                      />
                      <input
                        type="text"
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                        placeholder="عنوان الإيفينت"
                        className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold outline-none"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={eventText}
                      onChange={(e) => setEventText(e.target.value)}
                      placeholder="وصف الإيفينت"
                      className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs outline-none"
                    />

                    <div className="pt-2 border-t border-slate-200 space-y-1.5">
                      <label className="block text-xs font-extrabold text-slate-700">
                        نص الشريط الإعلاني العلوي
                      </label>
                      <input
                        type="text"
                        value={announcement}
                        onChange={(e) => setAnnouncement(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs outline-none"
                      />
                    </div>
                  </div>
                )}

                {adminTab === "products" && (
                  <div className="space-y-4">
                    <form
                      onSubmit={handleAddProduct}
                      className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3"
                    >
                      <h3 className="text-sm font-black text-slate-900">
                        إضافة منتوج جديد
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          value={newProduct.name}
                          onChange={(e) =>
                            setNewProduct({ ...newProduct, name: e.target.value })
                          }
                          placeholder="اسم المنتوج *"
                          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs outline-none"
                        />
                        <input
                          type="text"
                          required
                          value={newProduct.category}
                          onChange={(e) =>
                            setNewProduct({
                              ...newProduct,
                              category: e.target.value,
                            })
                          }
                          placeholder="الفئة *"
                          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs outline-none"
                        />
                        <input
                          type="number"
                          required
                          min="1"
                          value={newProduct.price}
                          onChange={(e) =>
                            setNewProduct({ ...newProduct, price: e.target.value })
                          }
                          placeholder="الثمن بالدرهم *"
                          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs outline-none"
                        />
                        <input
                          type="number"
                          min="1"
                          value={newProduct.oldPrice}
                          onChange={(e) =>
                            setNewProduct({
                              ...newProduct,
                              oldPrice: e.target.value,
                            })
                          }
                          placeholder="الثمن القديم قبل التخفيض (اختياري)"
                          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs outline-none"
                        />
                      </div>

                      <input
                        type="text"
                        value={newProduct.optionsText}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            optionsText: e.target.value,
                          })
                        }
                        placeholder="الخيارات مفصولة بفاصلة (مثلاً: S, M, L, XL)"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs outline-none"
                      />

                      <input
                        type="url"
                        value={newProduct.image}
                        onChange={(e) =>
                          setNewProduct({ ...newProduct, image: e.target.value })
                        }
                        placeholder="رابط صورة المنتوج"
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs outline-none"
                      />

                      <div className="flex items-center gap-5 text-xs font-bold text-slate-700">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newProduct.isNew}
                            onChange={(e) =>
                              setNewProduct({
                                ...newProduct,
                                isNew: e.target.checked,
                              })
                            }
                          />
                          <span>حوايج جداد</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newProduct.isDeal}
                            onChange={(e) =>
                              setNewProduct({
                                ...newProduct,
                                isDeal: e.target.checked,
                              })
                            }
                          />
                          <span>تخفيضات</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white text-xs font-extrabold transition cursor-pointer"
                      >
                        + نشر المنتوج
                      </button>
                    </form>

                    <div className="space-y-2 max-h-52 overflow-y-auto">
                      {products.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                        >
                          <div className="truncate">
                            <span className="font-extrabold">{p.name}</span>
                            <span className="text-slate-400 mr-2">
                              ({p.price} درهم)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold hover:bg-rose-100 cursor-pointer shrink-0"
                          >
                            حذف
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminTab === "orders" && (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto">
                    {orders.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-6">
                        ما كاين حتى طلب دابا.
                      </p>
                    ) : (
                      orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5"
                        >
                          <div className="flex items-center justify-between font-extrabold">
                            <span>{ord.customer.fullName}</span>
                            <span className="text-[#1D4ED8]">{ord.total} درهم</span>
                          </div>
                          <p className="text-slate-600">
                            الهاتف: {ord.customer.phone} — المدينة: {ord.customer.city}
                          </p>
                          {ord.customer.notes && (
                            <p className="text-slate-500">
                              ملاحظة: {ord.customer.notes}
                            </p>
                          )}
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-slate-400">{ord.createdAt}</span>
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                handleOrderStatus(ord.id, e.target.value)
                              }
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-bold text-xs outline-none"
                            >
                              <option value="جديد">جديد</option>
                              <option value="مؤكد">مؤكد</option>
                              <option value="تم الشحن">تم الشحن</option>
                            </select>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}