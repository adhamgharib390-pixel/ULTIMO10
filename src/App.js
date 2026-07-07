import React, { useState, useEffect, useRef } from "react";
import Client from "shopify-buy";

// ==========================================
// 🚀 SHOPIFY INTEGRATION (PUT YOUR KEYS HERE)
// ==========================================
const shopifyDomain = ""; // Ektab hna el domain bta3k lma yb2a gahez
const storefrontAccessToken = ""; // Ektab hna el token mn Shopify lma yb2a gahez

const shopifyClient =
  shopifyDomain && storefrontAccessToken
    ? Client.buildClient({ domain: shopifyDomain, storefrontAccessToken })
    : null;
// ==========================================

// --- APPLE-LIKE SCROLL ANIMATION COMPONENT ---
const FadeIn = ({ children, delay = 0 }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={domRef}
      className={`transition-all duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible
          ? "opacity-100 translate-y-0 blur-none"
          : "opacity-0 translate-y-12 blur-[4px]"
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

// --- PRODUCT DATA (HIGH-END IMAGES ONLY) ---
const FALLBACK_PRODUCTS = [
  {
    id: "01",
    name: "Heavy Origin Tee",
    category: "TOPS",
    price: "1,150",
    badge: "SELLING FAST",
    img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=800",
    details:
      "100% Heavyweight organic cotton. Boxy, oversized fit with dropped shoulders. Preshrunk for lasting shape.",
  },
  {
    id: "02",
    name: "Pleated Trousers",
    category: "BOTTOMS",
    price: "1,450",
    badge: "",
    img: "https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&q=80&w=800",
    details:
      "Relaxed fit pleated trousers made from a premium wool-blend. Features a hidden drawcord waist and slight taper.",
  },
  {
    id: "03",
    name: "Utility Systems Jacket",
    category: "OUTERWEAR",
    price: "1,900",
    badge: "LOW STOCK",
    img: "https://images.unsplash.com/photo-1520975954732-57dd22299614?auto=format&fit=crop&q=80&w=800",
    details:
      "Water-resistant multi-pocket utility jacket. Matte finish with silver-tone hardware and adjustable hem.",
  },
  {
    id: "04",
    name: "Boxy Loopback Hoodie",
    category: "TOPS",
    price: "1,750",
    badge: "NEW",
    img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=800",
    details:
      "Premium heavyweight 500gsm loopback cotton hoodie. Cropped body with elongated sleeves.",
  },
  {
    id: "05",
    name: "Parachute Cargo Pants",
    category: "BOTTOMS",
    price: "1,600",
    badge: "",
    img: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&q=80&w=800",
    details:
      "Lightweight technical nylon parachute pants. Articulated knees and adjustable bungee cord hems.",
  },
  {
    id: "06",
    name: "Thermal Puffer Vest",
    category: "OUTERWEAR",
    price: "2,200",
    badge: "LIMITED",
    img: "https://images.unsplash.com/photo-1559582798-678dfc71cee4?auto=format&fit=crop&q=80&w=800",
    details:
      "Sleeveless insulated vest for optimal layering. Matte ripstop outer shell with hidden zip pockets.",
  },
];

const FAQS = [
  {
    q: "What is the standard delivery time?",
    a: "Orders are processed within 24 hours. Standard shipping across Egypt takes 2-4 business days.",
  },
  {
    q: "What is your return/exchange policy?",
    a: "We offer a 14-day return and exchange window. Items must be unworn with original tags and packaging intact.",
  },
  {
    q: "How do I know my correct size?",
    a: "Our garments feature a signature oversized fit. We recommend checking the 'Size Guide' button on any product page before purchasing.",
  },
  {
    q: "Do you restock sold-out items?",
    a: "To maintain exclusivity, our drops are strictly limited. Once an item is sold out, it is rarely restocked. Join the waitlist to stay updated.",
  },
];

export default function App() {
  const [isBooting, setIsBooting] = useState(true);
  const [systemNotification, setSystemNotification] = useState(null);
  const [timeLeft, setTimeLeft] = useState("");

  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [isShopifyLive, setIsShopifyLive] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem("ultimo_cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem("ultimo_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [openFAQ, setOpenFAQ] = useState(null);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCheckoutSubmitted, setIsCheckoutSubmitted] = useState(false);
  const [checkoutData, setCheckoutData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    note: "",
  });

  const [promoInput, setPromoInput] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMessage, setPromoMessage] = useState({ text: "", type: "" });

  // Shopify Fetch
  useEffect(() => {
    if (shopifyClient) {
      shopifyClient.product
        .fetchAll()
        .then((shopifyProducts) => {
          const mappedProducts = shopifyProducts.map((p) => ({
            id: p.id,
            shopifyVariantId: p.variants[0]?.id,
            name: p.title,
            category: p.productType || "ALL",
            price: p.variants[0]?.price?.amount || "0",
            badge: !p.availableForSale ? "SOLD OUT" : "",
            img: p.images[0]?.src || "",
            details: p.description || "Premium ÚLTIMO garment.",
          }));
          if (mappedProducts.length > 0) {
            setProducts(mappedProducts);
            setIsShopifyLive(true);
          }
        })
        .catch((err) => console.error("Shopify fetch error:", err));
    }
    setTimeout(() => setIsBooting(false), 2500);
  }, []);

  useEffect(() => {
    const target = new Date().getTime() + 5 * 24 * 60 * 60 * 1000;
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const d = target - now;
      const days = Math.floor(d / (1000 * 60 * 60 * 24));
      const hours = Math.floor((d % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((d % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((d % (1000 * 60)) / 1000);
      setTimeLeft(`${days}d : ${hours}h : ${mins}m : ${secs}s`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const triggerNotification = (message) => {
    setSystemNotification(message);
    setTimeout(() => setSystemNotification(null), 4000);
  };

  const subtotal = cartItems.reduce(
    (total, item) => total + parseInt(String(item.price).replace(/,/g, ""), 10),
    0
  );
  const discountAmount = subtotal * discountPercent;
  const finalTotal = subtotal - discountAmount;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === "ULTIMO10") {
      setDiscountPercent(0.1);
      setPromoMessage({ text: "10% DISCOUNT APPLIED", type: "success" });
    } else if (promoInput.trim() === "") {
      setPromoMessage({ text: "", type: "" });
    } else {
      setDiscountPercent(0);
      setPromoMessage({ text: "INVALID CODE", type: "error" });
    }
  };

  const handleProceedToCheckout = () => {
    if (isShopifyLive && shopifyClient) {
      setIsCartOpen(false);
      triggerNotification("INITIALIZING SECURE CHECKOUT...");
      shopifyClient.checkout
        .create()
        .then((checkout) => {
          const lineItemsToAdd = cartItems.map((item) => ({
            variantId: item.shopifyVariantId,
            quantity: 1,
            customAttributes: [{ key: "Size", value: item.size }],
          }));
          shopifyClient.checkout
            .addLineItems(checkout.id, lineItemsToAdd)
            .then((checkout) => {
              window.location.href = checkout.webUrl;
            });
        })
        .catch((err) => {
          console.error(err);
          triggerNotification("CHECKOUT ERROR. PLEASE TRY AGAIN.");
        });
    } else {
      setIsCartOpen(false);
      setIsCheckoutOpen(true);
    }
  };

  // --- MANUAL CHECKOUT (WITH CAPTCHA DISABLED) ---
  const handleManualCheckoutSubmit = (e) => {
    e.preventDefault();
    const orderItemsList = cartItems
      .map((item) => `${item.name} (Size: ${item.size}) - LE ${item.price}`)
      .join("  |  ");
    fetch("https://formsubmit.co/ajax/adhamgharib390@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: `New Order from ${
          checkoutData.name
        } - LE ${finalTotal.toLocaleString()}`,
        _replyto: checkoutData.email,
        _captcha: "false", // <-- DISABLES CAPTCHA
        Customer_Name: checkoutData.name,
        Customer_Email: checkoutData.email,
        Phone_Number: checkoutData.phone,
        Shipping_Address: checkoutData.address,
        Customer_Note: checkoutData.note || "No notes provided.",
        Promo_Code_Used: promoInput.toUpperCase() || "None",
        Discount_Amount: `LE ${discountAmount.toLocaleString()}`,
        Order_Details: orderItemsList,
        Total_Amount: `LE ${finalTotal.toLocaleString()}`,
      }),
    })
      .then(() => {
        setIsCheckoutSubmitted(true);
        triggerNotification("ORDER CONFIRMED. SYSTEM UPDATED.");
        setTimeout(() => {
          setIsCheckoutOpen(false);
          setIsCheckoutSubmitted(false);
          setCartItems([]);
          setCheckoutData({
            name: "",
            email: "",
            phone: "",
            address: "",
            note: "",
          });
          setPromoInput("");
          setDiscountPercent(0);
          setPromoMessage({ text: "", type: "" });
        }, 4000);
      })
      .catch((err) => {
        console.log(err);
        setIsCheckoutSubmitted(true);
        setTimeout(() => {
          setIsCheckoutOpen(false);
          setIsCheckoutSubmitted(false);
          setCartItems([]);
        }, 4000);
      });
  };

  // --- WAITLIST SUBMIT (WITH CAPTCHA DISABLED) ---
  const handleSubmit = (e) => {
    e.preventDefault();
    fetch("https://formsubmit.co/ajax/adhamgharib390@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: "New Waitlist Signup for ÚLTIMO!",
        email: email,
        _captcha: "false", // <-- DISABLES CAPTCHA
      }),
    })
      .then((response) => response.json())
      .then(() => {
        setIsSubmitted(true);
        setTimeout(() => {
          setIsModalOpen(false);
          setIsSubmitted(false);
          setEmail("");
        }, 2500);
      })
      .catch((error) => console.log(error));
  };

  const addToCart = () => {
    if (selectedProduct) {
      setCartItems([...cartItems, { ...selectedProduct, size: selectedSize }]);
      setSelectedProduct(null);
      triggerNotification(
        `[${selectedProduct.name}] - SIZE: ${selectedSize} ADDED`
      );
    }
  };

  const removeFromCart = (indexToRemove) => {
    setCartItems(cartItems.filter((_, index) => index !== indexToRemove));
  };

  const scrollToSection = (id) => {
    setIsMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const filteredProducts =
    activeCategory === "ALL"
      ? products
      : products.filter((p) => p.category === activeCategory);

  if (isBooting) {
    return (
      <div className="fixed inset-0 bg-[#0a0a0a] z-[99999] flex flex-col items-center justify-center text-white font-mono transition-opacity duration-1000">
        <div className="text-[#8A9A5B] text-xs tracking-[0.5em] uppercase animate-pulse mb-4">
          Último OS // V1.0.0
        </div>
        <div className="w-48 h-[1px] bg-white/20 relative overflow-hidden">
          <div className="absolute top-0 left-0 h-full bg-[#8A9A5B] animate-[load_2s_ease-in-out_forwards]"></div>
        </div>
        <style>{`@keyframes load { 0% { width: 0%; } 50% { width: 70%; } 100% { width: 100%; } }`}</style>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F0EB] relative font-sans text-[#1A1A1A] antialiased selection:bg-[#8A9A5B] selection:text-white overflow-x-hidden">
      <div className="fixed top-0 left-0 w-full h-10 md:h-8 bg-[#1A1A1A] text-white z-[9999] flex items-center justify-center text-[7px] md:text-[8px] font-bold tracking-[0.2em] md:tracking-[0.4em] uppercase px-4 text-center">
        Free Shipping in Egypt on all orders over 3,000 LE
      </div>

      <div
        className={`fixed top-[4.5rem] md:top-14 left-1/2 -translate-x-1/2 z-[9998] bg-[#1A1A1A] text-white px-6 md:px-8 py-3 md:py-4 rounded-full flex items-center justify-center gap-3 shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] w-max max-w-[90vw] text-center border border-white/10 ${
          systemNotification
            ? "translate-y-0 opacity-100 scale-100"
            : "-translate-y-20 opacity-0 scale-90 pointer-events-none"
        }`}
      >
        <div className="w-2 h-2 rounded-full bg-[#8A9A5B] animate-pulse shrink-0"></div>
        <span className="text-[8px] md:text-[10px] font-bold tracking-[0.2em] uppercase truncate">
          {systemNotification}
        </span>
      </div>

      <div className="absolute top-0 left-0 w-full h-[95vh] z-0 overflow-hidden pointer-events-none mt-10 md:mt-8">
        {/* ORIGINAL BACKGROUND IMAGE RESTORED */}
        <img
          src="https://images.unsplash.com/photo-1615873968403-89e068629265?w=1600&q=80"
          alt="Aesthetic Background"
          className="w-full h-full object-cover opacity-[0.38] grayscale-[30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F0F0EB]/10 via-[#F0F0EB]/50 to-[#F0F0EB]"></div>
      </div>

      <a
        href="https://wa.me/201000000000"
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 z-[90] bg-[#1A1A1A] text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 hover:bg-[#8A9A5B] transition-all duration-300 ease-out cursor-pointer"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-7 h-7">
          <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.786 5.768.019 3.181 2.586 5.768 5.768 5.786 3.181 0 5.768-2.585 5.786-5.768-.018-3.182-2.585-5.786-5.768-5.786zm3.12 8.163c-.156.435-.747.85-1.12.919-.373.07-.803.111-2.533-.604-2.072-.857-3.414-2.981-3.518-3.12-.104-.14-1.026-1.378-1.006-2.617.02-1.24.643-1.841.871-2.09.228-.249.497-.31.663-.31.165 0 .331-.004.476.002.155.006.353-.058.55.414.207.497.683 1.678.745 1.802.062.124.103.27.021.435-.083.165-.124.27-.248.414-.124.145-.258.32-.372.435-.124.124-.258.26-.114.507.145.248.642 1.056 1.378 1.708.948.839 1.738 1.107 1.986 1.231.248.124.393.103.538-.062.145-.165.621-.724.786-.972.165-.248.331-.207.559-.124.228.083 1.45.683 1.708.807.258.124.435.186.497.29.062.104.062.622-.094 1.057z" />
        </svg>
      </a>

      <nav className="fixed top-10 md:top-8 w-full z-[100] bg-[#F0F0EB]/90 backdrop-blur-xl saturate-[150%] border-b border-black/5 p-4 md:px-10 transition-all duration-500">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          <div className="hidden md:flex gap-8 text-[11px] uppercase tracking-[0.3em] font-bold w-1/3 opacity-60">
            <span
              onClick={() => scrollToSection("shop")}
              className="cursor-pointer hover:opacity-100 transition-all duration-300"
            >
              Shop
            </span>
            <span
              onClick={() => scrollToSection("faq")}
              className="cursor-pointer hover:opacity-100 transition-all duration-300"
            >
              FAQ
            </span>
          </div>
          <div className="md:hidden flex items-center w-1/3">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="text-2xl opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
            >
              ☰
            </button>
          </div>
          <h1
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="text-2xl md:text-4xl tracking-tighter font-black uppercase text-center w-1/3 cursor-pointer hover:opacity-70 transition-all duration-300"
          >
            ÚLTIMO
          </h1>
          <div className="flex justify-end w-1/3">
            <div
              onClick={() => setIsCartOpen(true)}
              className="text-[11px] uppercase tracking-[0.3em] font-bold opacity-60 cursor-pointer hover:opacity-100 transition-all duration-300 flex items-center gap-2"
            >
              <span className="hidden md:inline">Cart</span>
              <span className="bg-[#1A1A1A] text-white w-6 h-6 flex items-center justify-center rounded-full text-[9px]">
                {cartItems.length}
              </span>
            </div>
          </div>
        </div>
      </nav>

      <main className="relative z-10 pt-48 md:pt-60">
        <section className="px-6 text-center mb-40 relative">
          <FadeIn delay={0}>
            <span className="text-[#8A9A5B] text-[10px] tracking-[0.6em] uppercase mb-4 block font-bold drop-shadow-sm">
              Origin Drop
            </span>
          </FadeIn>
          <FadeIn delay={150}>
            <h2 className="text-6xl md:text-[150px] font-black tracking-tighter leading-none mb-10 text-[#1A1A1A]">
              ÚLTIMO
            </h2>
          </FadeIn>
          <FadeIn delay={300}>
            <div className="inline-block px-8 py-5 md:px-10 md:py-6 bg-white/70 backdrop-blur-md border border-black/5 font-mono text-xl md:text-5xl rounded-2xl shadow-sm mb-12 relative overflow-hidden group">
              <div className="absolute inset-0 bg-[#8A9A5B]/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out"></div>
              <span className="relative z-10">{timeLeft}</span>
            </div>
          </FadeIn>
          <br />
          <FadeIn delay={450}>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#1A1A1A] text-white px-16 py-6 text-[10px] uppercase tracking-[0.4em] font-bold rounded-full hover:scale-105 active:scale-95 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-xl hover:shadow-2xl hover:bg-[#8A9A5B] cursor-pointer"
            >
              Join the Waitlist
            </button>
          </FadeIn>
        </section>

        <section
          id="shop"
          className="px-4 md:px-12 max-w-[1600px] mx-auto pb-32 pt-20"
        >
          <FadeIn>
            <div className="flex flex-wrap gap-2 md:gap-3 justify-center mb-16">
              {["ALL", "TOPS", "BOTTOMS", "OUTERWEAR"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-[8px] md:text-[9px] uppercase font-bold tracking-widest px-4 py-2 md:px-6 md:py-3 rounded-full transition-all duration-300 cursor-pointer ${
                    activeCategory === cat
                      ? "bg-[#1A1A1A] text-white shadow-md"
                      : "bg-white/60 text-[#1A1A1A] border border-black/5 hover:bg-[#8A9A5B] hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {filteredProducts.map((item, index) => (
              <FadeIn key={`${item.id}-${activeCategory}`} delay={index * 150}>
                <div
                  onClick={() => {
                    setSelectedProduct(item);
                    setSelectedSize("M");
                  }}
                  className="bg-white rounded-3xl overflow-hidden shadow-sm border border-black/5 group hover:shadow-2xl transition-all duration-700 cursor-pointer"
                >
                  <div className="relative aspect-[4/5] bg-stone-200 overflow-hidden">
                    {item.badge && (
                      <div
                        className={`absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full text-[8px] font-bold tracking-widest uppercase shadow-md ${
                          item.badge === "SOLD OUT"
                            ? "bg-red-900/90 text-white"
                            : "bg-white/90 text-[#1A1A1A] backdrop-blur-md"
                        }`}
                      >
                        {item.badge}
                      </div>
                    )}
                    <img
                      src={item.img}
                      alt={item.name}
                      className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                    />
                    <div className="absolute bottom-4 left-4 right-4 p-5 bg-white/80 backdrop-blur-xl saturate-[150%] rounded-2xl flex justify-between items-center border border-white/40 shadow-lg md:opacity-0 md:translate-y-4 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]">
                      <div>
                        <h4 className="text-[11px] font-black uppercase tracking-widest">
                          {item.name}
                        </h4>
                        <p className="text-[#8A9A5B] text-[10px] font-mono mt-1 font-bold">
                          LE {item.price}
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-[#1A1A1A] text-white flex items-center justify-center font-light text-2xl group-hover:bg-[#8A9A5B] transition-all duration-500 group-hover:rotate-180">
                        +
                      </div>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        <section
          id="faq"
          className="px-6 py-32 max-w-3xl mx-auto border-t border-black/5"
        >
          <FadeIn>
            <div className="text-center mb-16">
              <h3 className="text-3xl font-black uppercase tracking-tighter mb-4 text-[#1A1A1A]">
                F.A.Q
              </h3>
              <p className="text-[10px] uppercase tracking-widest opacity-60">
                Frequently Asked Questions
              </p>
            </div>
          </FadeIn>

          <div className="flex flex-col gap-4">
            {FAQS.map((faq, index) => (
              <FadeIn key={index} delay={index * 100}>
                <div
                  onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                  className={`bg-white rounded-2xl p-6 cursor-pointer border transition-all duration-300 shadow-sm hover:shadow-md ${
                    openFAQ === index ? "border-[#8A9A5B]" : "border-black/5"
                  }`}
                >
                  <div className="flex justify-between items-center text-[#1A1A1A]">
                    <span className="text-[10px] font-bold uppercase tracking-widest leading-loose pr-4">
                      {faq.q}
                    </span>
                    <span
                      className={`text-lg font-light transition-transform duration-500 ${
                        openFAQ === index
                          ? "rotate-45 text-[#8A9A5B]"
                          : "rotate-0"
                      }`}
                    >
                      +
                    </span>
                  </div>
                  <div
                    className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      openFAQ === index
                        ? "max-h-40 mt-4 opacity-100"
                        : "max-h-0 opacity-0"
                    }`}
                  >
                    <p className="text-[10px] uppercase tracking-widest opacity-50 leading-loose border-t border-black/5 pt-4">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-black/5 pt-20 pb-10 px-8 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div>
            <h4 className="text-xl font-black uppercase tracking-tighter mb-4">
              ÚLTIMO
            </h4>
            <p className="text-[10px] uppercase tracking-widest opacity-60 leading-loose">
              Premium heavyweight garments.
              <br />
              Engineered for longevity.
            </p>
          </div>
          <div>
            <h4 className="text-[11px] font-black uppercase tracking-[0.2em] mb-6">
              Explore
            </h4>
            <ul className="text-[10px] uppercase tracking-widest opacity-60 space-y-4">
              <li
                onClick={() => scrollToSection("shop")}
                className="cursor-pointer hover:text-[#8A9A5B] hover:opacity-100 transition-colors"
              >
                Shop All
              </li>
              <li
                onClick={() => scrollToSection("faq")}
                className="cursor-pointer hover:text-[#8A9A5B] hover:opacity-100 transition-colors"
              >
                F.A.Q
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-[11px] font-black uppercase tracking-[0.2em] mb-6">
              Support
            </h4>
            <ul className="text-[10px] uppercase tracking-widest opacity-60 space-y-4">
              <li className="cursor-pointer hover:text-[#8A9A5B] hover:opacity-100 transition-colors">
                Instagram
              </li>
              <li className="cursor-pointer hover:text-[#8A9A5B] hover:opacity-100 transition-colors">
                Return Policy
              </li>
              <li className="cursor-pointer hover:text-[#8A9A5B] hover:opacity-100 transition-colors">
                Contact Us
              </li>
            </ul>
          </div>
        </div>
        <div className="text-center mt-24 opacity-30 text-[8px] uppercase tracking-[1.2em]">
          ÚLTIMO SYSTEM © 2026
        </div>
      </footer>

      <div
        className={`fixed inset-0 z-[6000] flex flex-col justify-center items-center bg-[#F0F0EB]/95 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isMobileMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <button
          onClick={() => setIsMobileMenuOpen(false)}
          className="absolute top-10 right-10 text-4xl font-light hover:text-[#8A9A5B] transition-colors cursor-pointer"
        >
          ×
        </button>
        <div className="flex flex-col gap-10 text-center">
          <span
            onClick={() => scrollToSection("shop")}
            className="text-2xl font-black uppercase tracking-widest cursor-pointer hover:text-[#8A9A5B] transition-colors"
          >
            Shop
          </span>
          <span
            onClick={() => scrollToSection("faq")}
            className="text-2xl font-black uppercase tracking-widest cursor-pointer hover:text-[#8A9A5B] transition-colors"
          >
            FAQ
          </span>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-[2500] flex items-center justify-center p-4 md:p-6 transition-all duration-700 ${
          selectedProduct ? "visible" : "invisible"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/40 backdrop-blur-md transition-opacity duration-700 ${
            selectedProduct ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setSelectedProduct(null)}
        ></div>

        {selectedProduct && (
          <div
            className={`bg-[#F0F0EB] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl relative border border-white/30 transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              selectedProduct
                ? "scale-100 opacity-100 translate-y-0"
                : "scale-90 opacity-0 translate-y-10"
            } flex flex-col md:flex-row relative`}
          >
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-6 text-3xl z-10 hover:text-[#8A9A5B] transition-colors cursor-pointer bg-white/50 rounded-full w-10 h-10 flex items-center justify-center backdrop-blur-md md:bg-transparent md:w-auto md:h-auto"
            >
              ×
            </button>
            <div className="w-full md:w-1/2 h-[50vh] md:h-auto aspect-square md:aspect-auto shrink-0">
              <img
                src={selectedProduct.img}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-full md:w-1/2 p-6 md:p-12 flex flex-col justify-center bg-white relative">
              <div
                className={`absolute inset-0 bg-white z-20 p-8 md:p-12 flex flex-col justify-center transition-all duration-500 ${
                  isSizeGuideOpen
                    ? "opacity-100 visible"
                    : "opacity-0 invisible"
                }`}
              >
                <button
                  onClick={() => setIsSizeGuideOpen(false)}
                  className="absolute top-6 right-6 text-2xl hover:text-[#8A9A5B] cursor-pointer"
                >
                  ×
                </button>
                <h3 className="text-xl font-black uppercase tracking-tighter mb-6">
                  SIZE GUIDE (CM)
                </h3>
                <table className="w-full text-left text-[10px] uppercase tracking-widest">
                  <thead>
                    <tr className="border-b border-black/10">
                      <th className="py-3">Size</th>
                      <th className="py-3">Chest</th>
                      <th className="py-3">Length</th>
                      <th className="py-3">Shoulder</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-black/5">
                      <td className="py-3 font-bold">S</td>
                      <td>54</td>
                      <td>70</td>
                      <td>48</td>
                    </tr>
                    <tr className="border-b border-black/5">
                      <td className="py-3 font-bold">M</td>
                      <td>56</td>
                      <td>72</td>
                      <td>50</td>
                    </tr>
                    <tr className="border-b border-black/5">
                      <td className="py-3 font-bold">L</td>
                      <td>58</td>
                      <td>74</td>
                      <td>52</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-bold">XL</td>
                      <td>60</td>
                      <td>76</td>
                      <td>54</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tighter mb-2 text-[#1A1A1A]">
                {selectedProduct.name}
              </h3>
              <p className="text-[#8A9A5B] font-mono text-lg font-bold mb-6">
                LE {selectedProduct.price}
              </p>
              <p className="text-[11px] uppercase tracking-widest opacity-60 leading-loose mb-8">
                {selectedProduct.details}
              </p>

              <div className="mb-8">
                <div className="flex justify-between items-end mb-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em]">
                    Select Size:
                  </p>
                  <p
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="text-[9px] font-bold uppercase tracking-widest text-[#8A9A5B] cursor-pointer hover:underline"
                  >
                    Size Guide
                  </p>
                </div>
                <div className="flex gap-2 md:gap-3">
                  {["S", "M", "L", "XL"].map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                        selectedSize === size
                          ? "bg-[#1A1A1A] text-white"
                          : "bg-[#F0F0EB] text-[#1A1A1A] hover:bg-[#8A9A5B] hover:text-white"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={addToCart}
                className="w-full bg-[#1A1A1A] text-white py-5 rounded-2xl text-[10px] font-bold tracking-[0.4em] uppercase shadow-lg hover:shadow-xl hover:bg-[#8A9A5B] active:scale-95 transition-all cursor-pointer mt-auto"
              >
                Add to Cart
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        className={`fixed inset-0 z-[3000] flex justify-end transition-all duration-700 ${
          isCartOpen ? "visible" : "invisible"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-700 ${
            isCartOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsCartOpen(false)}
        ></div>
        <div
          className={`w-full max-w-md bg-[#F0F0EB] h-full shadow-2xl relative flex flex-col transform transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isCartOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-6 md:p-8 pb-4 flex justify-between items-center bg-[#F0F0EB]">
            <h2 className="text-xl font-black uppercase tracking-tighter text-[#1A1A1A]">
              SYSTEM CART
            </h2>
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-2xl font-light hover:text-[#8A9A5B] transition-colors cursor-pointer"
            >
              ×
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 md:p-8 pt-4">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-40">
                <p className="text-[10px] uppercase tracking-[0.4em] font-bold">
                  Cart is empty
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {cartItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-black/5"
                  >
                    <div>
                      <p className="text-[10px] md:text-[11px] font-black uppercase tracking-widest text-[#1A1A1A]">
                        {item.name}
                      </p>
                      <p className="text-[#8A9A5B] text-[10px] font-mono mt-1 font-bold">
                        LE {item.price}
                      </p>
                      <p className="text-[9px] md:text-[10px] uppercase font-bold tracking-wider opacity-40 mt-1">
                        Size: {item.size}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(index)}
                      className="text-[8px] md:text-[9px] uppercase tracking-widest font-bold text-red-900/40 hover:text-red-900 transition-colors cursor-pointer"
                    >
                      REMOVE
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cartItems.length > 0 && (
            <div className="p-6 md:p-8 bg-white border-t border-black/5">
              <div className="flex justify-between items-center mb-6 text-[12px] font-black uppercase tracking-widest text-[#1A1A1A]">
                <span>SUBTOTAL</span>
                <span className="font-mono text-[#8A9A5B]">
                  LE {subtotal.toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className="w-full bg-[#1A1A1A] text-white py-5 rounded-xl text-[11px] font-bold tracking-[0.4em] uppercase shadow-lg hover:bg-[#8A9A5B] active:scale-95 transition-all cursor-pointer"
              >
                PROCEED TO CHECKOUT
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        className={`fixed inset-0 z-[4000] flex items-center justify-center p-4 md:p-6 transition-all duration-700 ${
          isCheckoutOpen ? "visible" : "invisible"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-700 ${
            isCheckoutOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => !isCheckoutSubmitted && setIsCheckoutOpen(false)}
        ></div>
        <div
          className={`bg-[#F0F0EB] w-full max-w-lg p-6 md:p-10 rounded-2xl shadow-2xl relative transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isCheckoutOpen
              ? "scale-100 opacity-100 translate-y-0"
              : "scale-90 opacity-0 translate-y-10"
          } max-h-[95vh] overflow-y-auto`}
        >
          {!isCheckoutSubmitted && (
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="absolute top-4 right-6 text-2xl hover:text-[#8A9A5B] transition-colors cursor-pointer"
            >
              ×
            </button>
          )}

          {!isCheckoutSubmitted ? (
            <div className="text-center mt-2">
              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tighter mb-2 text-[#1A1A1A]">
                SECURE CHECKOUT
              </h3>
              <p className="text-[9px] md:text-[10px] uppercase tracking-widest opacity-60 mb-6">
                Please enter your shipping details.
              </p>
              <form
                onSubmit={handleManualCheckoutSubmit}
                className="flex flex-col gap-3 relative z-50 text-left"
              >
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] md:text-[9px] uppercase font-bold tracking-widest opacity-50 px-1">
                    Full Name
                  </label>
                  <input
                    required
                    type="text"
                    value={checkoutData.name}
                    onChange={(e) =>
                      setCheckoutData({ ...checkoutData, name: e.target.value })
                    }
                    placeholder="Ahmed Mohamed"
                    className="bg-white border border-black/10 p-3 rounded-xl text-[10px] md:text-[11px] outline-none focus:border-[#8A9A5B] transition-colors shadow-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] md:text-[9px] uppercase font-bold tracking-widest opacity-50 px-1">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    value={checkoutData.email}
                    onChange={(e) =>
                      setCheckoutData({
                        ...checkoutData,
                        email: e.target.value,
                      })
                    }
                    placeholder="email@example.com"
                    className="bg-white border border-black/10 p-3 rounded-xl text-[10px] md:text-[11px] outline-none focus:border-[#8A9A5B] transition-colors shadow-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] md:text-[9px] uppercase font-bold tracking-widest opacity-50 px-1">
                    Phone Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={checkoutData.phone}
                    onChange={(e) =>
                      setCheckoutData({
                        ...checkoutData,
                        phone: e.target.value,
                      })
                    }
                    placeholder="01xxxxxxxxx"
                    className="bg-white border border-black/10 p-3 rounded-xl text-[10px] md:text-[11px] outline-none focus:border-[#8A9A5B] transition-colors shadow-sm"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] md:text-[9px] uppercase font-bold tracking-widest opacity-50 px-1">
                    Full Address
                  </label>
                  <textarea
                    required
                    value={checkoutData.address}
                    onChange={(e) =>
                      setCheckoutData({
                        ...checkoutData,
                        address: e.target.value,
                      })
                    }
                    placeholder="City, Street, Building, Floor"
                    rows="1"
                    className="bg-white border border-black/10 p-3 rounded-xl text-[10px] md:text-[11px] outline-none focus:border-[#8A9A5B] transition-colors shadow-sm resize-none"
                  ></textarea>
                </div>
                <div className="flex flex-col gap-1 mb-2">
                  <label className="text-[8px] md:text-[9px] uppercase font-bold tracking-widest opacity-50 px-1">
                    Order Note (Optional)
                  </label>
                  <textarea
                    value={checkoutData.note}
                    onChange={(e) =>
                      setCheckoutData({ ...checkoutData, note: e.target.value })
                    }
                    placeholder="Any special requests..."
                    rows="1"
                    className="bg-white border border-black/10 p-3 rounded-xl text-[10px] md:text-[11px] outline-none focus:border-[#8A9A5B] transition-colors shadow-sm resize-none"
                  ></textarea>
                </div>

                <div className="flex flex-col gap-1 pt-2 border-t border-black/5">
                  <label className="text-[8px] md:text-[9px] uppercase font-bold tracking-widest opacity-50 px-1">
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="e.g., ULTIMO10"
                      className="flex-1 bg-white border border-black/10 p-3 rounded-xl text-[10px] md:text-[11px] uppercase outline-none focus:border-[#8A9A5B] transition-colors shadow-sm"
                    />
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="bg-[#8A9A5B] text-white px-4 rounded-xl text-[9px] font-bold tracking-widest uppercase hover:bg-[#1A1A1A] transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {promoMessage.text && (
                    <span
                      className={`text-[8px] md:text-[9px] font-bold tracking-widest uppercase px-1 mt-1 ${
                        promoMessage.type === "success"
                          ? "text-[#8A9A5B]"
                          : "text-red-900/60"
                      }`}
                    >
                      {promoMessage.text}
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2 mt-2 px-1 text-[11px] font-bold uppercase tracking-widest">
                  <div className="flex justify-between items-center opacity-50">
                    <span>Subtotal:</span>
                    <span className="font-mono">
                      LE {subtotal.toLocaleString()}
                    </span>
                  </div>
                  {discountPercent > 0 && (
                    <div className="flex justify-between items-center text-[#8A9A5B]">
                      <span>Discount (10%):</span>
                      <span className="font-mono">
                        - LE {discountAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2 border-t border-black/10 text-[12px] text-[#1A1A1A]">
                    <span>Total To Pay:</span>
                    <span className="font-mono text-[#8A9A5B]">
                      LE {finalTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-[#1A1A1A] text-white py-4 mt-2 rounded-xl text-[10px] font-bold tracking-[0.4em] uppercase shadow-lg hover:bg-[#8A9A5B] active:scale-95 transition-all cursor-pointer"
                >
                  CONFIRM ORDER
                </button>
              </form>
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="text-[#8A9A5B] text-5xl mb-4">✓</div>
              <h3 className="text-2xl font-black uppercase tracking-tighter mb-2 text-[#1A1A1A]">
                ORDER PLACED
              </h3>
              <p className="text-[10px] uppercase tracking-widest opacity-60 leading-loose">
                We have received your order.
                <br />A confirmation email has been sent.
              </p>
            </div>
          )}
        </div>
      </div>

      <div
        className={`fixed inset-0 z-[5000] flex items-center justify-center p-6 transition-all duration-700 ${
          isModalOpen ? "visible" : "invisible"
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/60 backdrop-blur-md transition-opacity duration-700 ${
            isModalOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setIsModalOpen(false)}
        ></div>
        <div
          className={`bg-[#F0F0EB] w-full max-w-lg p-10 md:p-14 rounded-2xl shadow-2xl relative transform transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isModalOpen
              ? "scale-100 opacity-100 translate-y-0"
              : "scale-90 opacity-0 translate-y-10"
          }`}
        >
          <button
            onClick={() => setIsModalOpen(false)}
            className="absolute top-6 right-6 text-2xl hover:text-[#8A9A5B] transition-colors cursor-pointer"
          >
            ×
          </button>
          {!isSubmitted ? (
            <div className="text-center">
              <h3 className="text-2xl font-black uppercase tracking-tighter mb-4 text-[#1A1A1A]">
                JOIN THE DROP
              </h3>
              <p className="text-[10px] uppercase tracking-widest opacity-60 mb-8 leading-loose max-w-xs mx-auto">
                Enter your email to receive early access and drop notification.
                Limited units only.
              </p>
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-5 relative z-50"
              >
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS"
                  className="bg-white border border-black/10 p-5 rounded-2xl text-[10px] tracking-widest outline-none focus:border-[#8A9A5B] transition-colors shadow-sm"
                />
                <button className="bg-[#1A1A1A] text-white py-5 rounded-2xl text-[10px] font-bold tracking-[0.4em] uppercase shadow-lg hover:bg-[#8A9A5B] active:scale-95 transition-all cursor-pointer">
                  NOTIFY ME
                </button>
              </form>
            </div>
          ) : (
            <div className="text-center py-10">
              <div className="text-[#8A9A5B] text-5xl mb-4">✓</div>
              <h3 className="text-2xl font-black uppercase tracking-tighter mb-2 text-[#1A1A1A]">
                YOU'RE IN
              </h3>
              <p className="text-[10px] uppercase tracking-widest opacity-60">
                Check your inbox soon.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
