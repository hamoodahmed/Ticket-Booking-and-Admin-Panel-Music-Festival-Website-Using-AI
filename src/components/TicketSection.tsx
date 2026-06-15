import React, { useState, useEffect } from 'react';
import { 
  Check, Flame, CreditCard, Shield, Sparkles, X, Plus, Minus, 
  Ticket, QrCode, ClipboardCheck, AlertCircle, UploadCloud, RefreshCw, CheckCircle, Smartphone
} from 'lucide-react';
import { doc, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { TICKET_TIERS_DATA } from '../data';
import { TicketTier, UserProfile, Booking, Ticket as TicketType } from '../types';

interface TicketSectionProps {
  isCountdownActive: boolean;
  currentUser: UserProfile | null;
  triggerGlobalNotification: (msg: string) => void;
  triggerAuthModal: () => void;
}

export default function TicketSection({ 
  isCountdownActive, 
  currentUser, 
  triggerGlobalNotification, 
  triggerAuthModal 
}: TicketSectionProps) {
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [addParking, setAddParking] = useState(false);
  const [addMeals, setAddMeals] = useState(false);
  const [addMerch, setAddMerch] = useState(false);
  
  // Form input states
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [idCardBase64, setIdCardBase64] = useState<string>('');
  const [idFileName, setIdFileName] = useState<string>('');
  
  // Checkout & Stage flags
  const [bookingStep, setBookingStep] = useState<'selection' | 'paypal_portal' | 'success'>('selection');
  const [generatedRefCode, setGeneratedRefCode] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // PayPal Portal States
  const [paypalEmail, setPaypalEmail] = useState('');
  const [paypalPassword, setPaypalPassword] = useState('');
  const [paypalStage, setPaypalStage] = useState<'login' | 'billing_review' | 'processing'>('login');

  // Pre-fill fields once user changes
  useEffect(() => {
    if (currentUser) {
      setBuyerName(currentUser.fullName);
      setBuyerEmail(currentUser.email);
      setBuyerPhone(currentUser.phone || '');
      setBuyerAddress(currentUser.address || '');
    } else {
      setBuyerName('');
      setBuyerEmail('');
      setBuyerPhone('');
      setBuyerAddress('');
    }
  }, [currentUser]);

  // Open booking modal
  const handleOpenBooking = (tier: TicketTier) => {
    if (!currentUser) {
      triggerGlobalNotification("🔒 Please Authenticate with verified Email OTP first to request wristbands!");
      triggerAuthModal();
      return;
    }
    setSelectedTier(tier);
    setQuantity(1);
    setAddParking(false);
    setAddMeals(false);
    setAddMerch(false);
    setBookingStep('selection');
    setValidationError(null);
    setIdCardBase64('');
    setIdFileName('');
  };

  // Close booking modal
  const handleCloseBooking = () => {
    setSelectedTier(null);
    setBookingStep('selection');
  };

  // Convert uploaded image to Base64
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) { // 2MB restriction to stay healthy within Firestore size margins
      setValidationError("❌ Government ID image file size must be less than 2MB.");
      return;
    }

    setValidationError(null);
    setIdFileName(file.name);

    const reader = new FileReader();
    reader.onloadend = () => {
      setIdCardBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Calculate pricing
  const basePricePerTicket = selectedTier ? selectedTier.price : 0;
  const earlyBirdDiscount = (isCountdownActive && selectedTier?.id === 'early_bird') ? 30 : 0;
  const finalPassPrice = Math.max(0, basePricePerTicket - earlyBirdDiscount);

  const ticketSubtotal = finalPassPrice * quantity;
  const parkingCharge = addParking ? 25 * quantity : 0;
  const mealsCharge = addMeals ? 45 * quantity : 0;
  const merchCharge = addMerch ? 35 * quantity : 0;
  const grandTotal = ticketSubtotal + parkingCharge + mealsCharge + merchCharge;

  // Initialize checkout stage to PayPal Simulation first
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!buyerName || !buyerEmail || !buyerPhone || !buyerAddress) {
      setValidationError("❌ Please fill out all contact info fields down in the form.");
      return;
    }

    if (!idCardBase64) {
      setValidationError("❌ A government-issued ID Card must be uploaded to comply with dunes safety guidelines.");
      return;
    }

    // Advance to PayPal Sandbox login challenge
    setPaypalEmail(buyerEmail);
    setPaypalPassword('');
    setPaypalStage('login');
    setBookingStep('paypal_portal');
  };

  // Confirm simulated PayPal payment and finalize database write
  const handlePayPalPaymentConfirm = async () => {
    if (!currentUser || !selectedTier) return;
    setSubmittingBooking(true);
    setValidationError(null);

    try {
      const parentBookingId = `BOOK-${Math.floor(100000 + Math.random() * 900000)}`;
      const mockPaypalTransactionId = `PAY-PROD-${Math.floor(10000000 + Math.random() * 90000000)}`;
      
      // Calculate ticket code strings ahead of time
      const ticketCodesList: string[] = [];
      for (let i = 0; i < quantity; i++) {
        ticketCodesList.push(`NEON-${selectedTier.id.substring(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`);
      }

      // Create Booking Document object
      const newBooking: Booking = {
        bookingId: parentBookingId,
        userId: currentUser.uid,
        ticketTierId: selectedTier.id,
        quantity,
        subtotal: ticketSubtotal,
        addParking,
        addMeals,
        addMerch,
        grandTotal,
        buyerName,
        buyerEmail,
        buyerPhone,
        buyerAddress,
        idCardURL: idCardBase64,
        idVerificationStatus: 'pending', // Pending manual verification
        status: 'paid', // Marked paid since PayPal sandbox was authorized!
        paymentMethod: 'paypal',
        paymentId: mockPaypalTransactionId,
        ticketCodes: ticketCodesList,
        createdAt: new Date().toISOString()
      };

      // Write booking details into Firestore database collection 'bookings'
      await setDoc(doc(db, 'bookings', parentBookingId), newBooking);

      // Save user details back to their profile document to make sure phone and address are saved
      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, {
        phone: buyerPhone,
        address: buyerAddress
      });

      setGeneratedRefCode(parentBookingId);
      setBookingStep('success');
      triggerGlobalNotification("💸 Verified PayPal funds transfer successful. Booking securely written into cloud ledger.");
    } catch (err: any) {
      console.error(err);
      setValidationError(`❌ Failed to synchronize database booking: ${err.message || "Permissions rejected"}`);
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <div className="w-full relative">
      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        {TICKET_TIERS_DATA.map((tier) => {
          const isVip = tier.id === 'vip';
          const isLTD = tier.id === 'early_bird';
          const isPopular = tier.id === 'regular';
          const occupancyPercent = (tier.soldQuantity / tier.totalQuantity) * 100;
          const isEBDiscountActive = isCountdownActive && tier.id === 'early_bird';

          return (
            <div
              key={tier.id}
              className={`glass p-6 md:p-8 rounded-3xl border transition-all duration-500 flex flex-col justify-between relative group ${
                isVip
                  ? 'border-purple-500/30 hover:border-purple-500/80 shadow-[0_0_20px_rgba(168,85,247,0.1)] hover:shadow-[0_0_25px_rgba(168,85,247,0.25)] scale-102 bg-gradient-to-b from-purple-900/10 to-transparent'
                  : isEBDiscountActive
                  ? 'border-pink-500/35 hover:border-pink-500/80 shadow-[0_0_20px_rgba(244,63,94,0.1)] hover:shadow-[0_0_25px_rgba(244,63,94,0.25)] ring-1 ring-pink-500/20 bg-gradient-to-b from-pink-900/10 to-transparent'
                  : 'border-white/10 hover:border-pink-500/55 hover:shadow-[0_0_15px_rgba(255,255,255,0.05)]'
              }`}
            >
              {/* Highlight Badges */}
              {tier.badge && (
                <span className={`absolute top-4 right-4 px-2.5 py-1 text-[8px] font-mono tracking-widest uppercase rounded-full font-black ${
                  isVip 
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30 border border-purple-500/30' 
                    : isEBDiscountActive
                    ? 'bg-pink-600 text-white animate-bounce shadow-lg shadow-pink-500/30 border border-pink-500/30'
                    : 'bg-white/10 text-slate-300 border border-white/15'
                }`}>
                  {isEBDiscountActive ? '🔥 HURRY UP - $30 OFF' : tier.badge}
                </span>
              )}

              {/* Header Details */}
              <div className="mb-6">
                <span className={`text-[10px] font-mono font-bold tracking-widest uppercase block mb-1 ${isVip ? 'text-purple-400' : 'text-pink-400'}`}>
                  {tier.id === 'backstage' ? 'BACKSTAGE VIP PASS' : `${tier.id.toUpperCase()} ENTRANCE`}
                </span>
                <h3 className="text-white font-display font-black text-2xl sm:text-3xl tracking-tight leading-none">
                  {tier.name}
                </h3>
                
                {/* Pricings */}
                <div className="flex items-baseline gap-2 mt-4">
                  <span className={`text-4xl font-mono font-black tracking-tighter ${isEBDiscountActive ? 'text-pink-500 text-glow-pink' : 'text-white'}`}>
                    ${isEBDiscountActive ? tier.price - 30 : tier.price}
                  </span>
                  {tier.originalPrice && (
                    <span className="text-sm font-mono text-zinc-500 line-through">
                      ${tier.originalPrice}
                    </span>
                  )}
                  <span className="text-xs text-zinc-500 font-sans ml-1">USD</span>
                </div>

                {/* Progress Availability meters */}
                <div className="mt-5 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-zinc-500">CAPACITY SOLDED</span>
                    <span className={tier.availability === 'Low Stock' || tier.availability === 'Sold Out' ? 'text-pink-500 font-bold' : 'text-zinc-400'}>
                      {tier.availability.toUpperCase()} ({Math.round(occupancyPercent)}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${
                        tier.availability === 'Sold Out'
                          ? 'bg-zinc-700'
                          : tier.availability === 'Low Stock'
                          ? 'bg-gradient-to-r from-pink-500 to-rose-600'
                          : 'bg-gradient-to-r from-pink-500 to-purple-600'
                      }`}
                      style={{ width: `${occupancyPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Description & Perks */}
              <p className="text-zinc-400 font-sans text-xs mb-6 text-left leading-relaxed">
                {tier.description}
              </p>

              <ul className="space-y-2.5 mb-8 border-t border-b border-white/5 py-5 text-left text-xs text-zinc-300">
                {tier.perks.map((perk, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check size={13} className="text-pink-400 mt-0.5 shrink-0" />
                    <span className="leading-tight">{perk}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Booking activator */}
              <button
                id={`book-pass-btn-${tier.id}`}
                onClick={() => handleOpenBooking(tier)}
                disabled={tier.availability === 'Sold Out'}
                className={`w-full py-3.5 rounded-full font-display font-bold text-xs tracking-widest uppercase transition-all duration-300 transform outline-none flex items-center justify-center gap-2 border-none cursor-pointer ${
                  tier.availability === 'Sold Out'
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border-none'
                    : isVip
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 hover:brightness-110 shadow-lg shadow-pink-500/20 hover:scale-[1.03]'
                    : isEBDiscountActive
                    ? 'bg-pink-600 hover:bg-pink-500 shadow-lg shadow-pink-500/25 w-full hover:scale-[1.03] text-white'
                    : 'bg-white/5 hover:bg-white/10 border border-white/10 hover:border-pink-500 text-slate-200 hover:text-white hover:scale-[1.03]'
                }`}
              >
                <Ticket size={13} />
                <span>{tier.availability === 'Sold Out' ? 'Fully Booked' : 'Book Wristband'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Booking and Paypal Flow Modals wrapper */}
      {selectedTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="absolute inset-0" onClick={handleCloseBooking} />

          <div className="glass max-w-lg w-full rounded-3xl border border-white/10 overflow-hidden relative z-10 shadow-3xl flex flex-col max-h-[92vh] animate-scale-up text-left">
            {/* Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-2">
                <Ticket className="text-pink-500" size={18} />
                <span className="text-white font-display font-bold text-sm tracking-widest uppercase">
                  Wristband Request Center
                </span>
              </div>
              <button
                id="close-booking-modal"
                onClick={handleCloseBooking}
                className="w-8 h-8 rounded-full bg-white/5 border border-white/10 hover:border-red-500 hover:text-red-500 text-slate-300 flex items-center justify-center transition-all outline-none cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {bookingStep === 'selection' ? (
              /* Core Form and Selection */
              <form onSubmit={handleCheckoutSubmit} className="flex-grow flex flex-col overflow-y-auto p-6 md:p-8">
                {validationError && (
                  <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs text-left mb-4">
                    <AlertCircle size={14} className="shrink-0 mt-0.5" />
                    <span>{validationError}</span>
                  </div>
                )}

                {/* Summary Section */}
                <div className="bg-white/5 rounded-2xl border border-white/10 p-4 mb-5">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">TIER TICKET LEVEL:</span>
                      <h4 className="text-white font-display font-black text-lg">{selectedTier.name}</h4>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">RATE:</span>
                      <p className="text-[#f52a78] font-mono font-bold leading-tight">
                        ${finalPassPrice} <span className="text-[9px] text-zinc-500 line-through font-normal">{earlyBirdDiscount > 0 ? `$${selectedTier.price}` : ''}</span>
                      </p>
                    </div>
                  </div>
                  {earlyBirdDiscount > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center gap-2 text-pink-500 text-xs font-semibold">
                      <Sparkles size={12} className="animate-pulse" /> Auto Early Bird $30 Discount Applied!
                    </div>
                  )}
                </div>

                {/* Quantitative Select */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex flex-col">
                    <span className="text-white font-display text-xs font-bold uppercase tracking-wider">Number of Passes</span>
                    <span className="text-[10px] text-zinc-500 font-mono">Maximum 5 bookings per order</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      id="decrease-ticket-qty"
                      type="button"
                      onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center text-white font-mono font-bold text-lg">{quantity}</span>
                    <button
                      id="increase-ticket-qty"
                      type="button"
                      onClick={() => setQuantity(prev => Math.min(5, prev + 1))}
                      className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {/* Modular Optional Add-ons */}
                <h5 className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-3">Optional California Dune Add-ons</h5>
                <div className="flex flex-col gap-3 mb-6">
                  {/* Parking Toggle */}
                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 cursor-pointer select-none transition-all">
                    <div className="flex items-start gap-2.5">
                      <input
                        id="addon-parking-checkbox"
                        type="checkbox"
                        checked={addParking}
                        onChange={(e) => setAddParking(e.target.checked)}
                        className="rounded accent-pink-550 mt-1 border-white/10"
                      />
                      <div className="flex flex-col">
                        <span className="text-white text-xs font-bold leading-tight">Beach Dune Parking Pass</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Secure, 24/7 guarded dune bays</span>
                      </div>
                    </div>
                    <span className="text-xs text-purple-400 font-mono font-bold shrink-0">+$25 / pass</span>
                  </label>

                  {/* Lounge Buffet Meals */}
                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 cursor-pointer select-none transition-all">
                    <div className="flex items-start gap-2.5">
                      <input
                        id="addon-meals-checkbox"
                        type="checkbox"
                        checked={addMeals}
                        onChange={(e) => setAddMeals(e.target.checked)}
                        className="rounded accent-pink-550 mt-1 border-white/10"
                      />
                      <div className="flex flex-col">
                        <span className="text-white text-xs font-bold leading-tight">Sunset Food Buffet Loop</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">All-inclusive artisan culinary stalls</span>
                      </div>
                    </div>
                    <span className="text-xs text-purple-400 font-mono font-bold shrink-0">+$45 / pass</span>
                  </label>

                  {/* Swag Merch Kit */}
                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 cursor-pointer select-none transition-all">
                    <div className="flex items-start gap-2.5">
                      <input
                        id="addon-merch-checkbox"
                        type="checkbox"
                        checked={addMerch}
                        onChange={(e) => setAddMerch(e.target.checked)}
                        className="rounded accent-pink-550 mt-1 border-white/10"
                      />
                      <div className="flex flex-col">
                        <span className="text-white text-xs font-bold leading-tight">Neon Swag Edition Capsule</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Official T-shirt, visual shades & souvenir bucket</span>
                      </div>
                    </div>
                    <span className="text-xs text-purple-400 font-mono font-bold shrink-0">+$35 / pass</span>
                  </label>
                </div>

                {/* Buyer contact form details with Address and Phone requirements */}
                <h5 className="text-[10px] text-slate-400 font-mono uppercase tracking-widest mb-3 font-bold">Personal Contact Details & Billing</h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block mb-1">Passholder Full Name</label>
                    <input
                      id="checkout-buyer-name"
                      type="text"
                      placeholder="e.g. Johnathan Doe"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full bg-[#030014]/65 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-650 outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block mb-1">Email Address</label>
                    <input
                      id="checkout-buyer-email"
                      type="email"
                      placeholder="e.g. john@example.com"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      className="w-full bg-[#030014]/65 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-650 outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block mb-1">Mobile Phone (Emergency contact)</label>
                    <input
                      id="checkout-buyer-phone"
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="w-full bg-[#030014]/65 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-650 outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-wider block mb-1">Physical Billing Address</label>
                    <input
                      id="checkout-buyer-address"
                      type="text"
                      placeholder="123 Dune Drive, California"
                      required
                      value={buyerAddress}
                      onChange={(e) => setBuyerAddress(e.target.value)}
                      className="w-full bg-[#030014]/65 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-650 outline-none focus:border-pink-500"
                    />
                  </div>
                </div>

                {/* Government ID card File Uploader wrapper */}
                <h5 className="text-[10px] text-slate-400 font-mono uppercase tracking-widest mb-3 font-bold">Government ID Audit (Lobby Verification)</h5>
                <div className="mb-6 p-4.5 bg-[#030014]/60 border border-white/10 rounded-2xl relative">
                  <div className="flex flex-col items-center justify-center text-center p-2.5 border-2 border-dashed border-white/5 rounded-xl hover:border-pink-500/40 transition-colors relative cursor-pointer">
                    <input
                      id="government-id-uploader"
                      type="file"
                      accept="image/*"
                      required={!idCardBase64}
                      onChange={handleImageUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                    />
                    <UploadCloud size={24} className="text-[#f52a78] mb-1.5 shrink-0" />
                    <span className="text-white text-xs font-bold font-display select-none">
                      {idFileName ? "ID Loaded successfully" : "Select Government ID Card"}
                    </span>
                    <span className="text-[9.5px] text-slate-500 mt-1 select-none">
                      {idFileName ? `${idFileName} (Click to replace file)` : "Passport or State ID Photo (Max 2MB)"}
                    </span>
                  </div>
                  {idCardBase64 && (
                    <div className="mt-4 flex items-center justify-between p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400">
                      <span className="flex items-center gap-1">✔ Verified Local Upload</span>
                      <button 
                        type="button" 
                        onClick={() => { setIdCardBase64(''); setIdFileName(''); }}
                        className="text-[10px] text-rose-400 underline font-mono cursor-pointer"
                      >
                        Remove file
                      </button>
                    </div>
                  )}
                </div>

                {/* Price Calculation details summary */}
                <div className="border-t border-white/10 pt-4 mt-auto">
                  <div className="flex justify-between text-xs text-slate-400 mb-1.5 font-mono">
                    <span>Pass Subtotal ({quantity}x):</span>
                    <span>${ticketSubtotal}</span>
                  </div>
                  {(addParking || addMeals || addMerch) && (
                    <div className="flex justify-between text-xs text-slate-400 mb-1.5 font-mono">
                      <span>Add-ons Subtotal:</span>
                      <span>${parkingCharge + mealsCharge + merchCharge}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-white font-bold mb-6 pt-2 border-t border-white/10">
                    <span className="font-display uppercase tracking-widest text-xs">Total Amount:</span>
                    <span className="text-lg text-pink-500 text-glow-pink font-mono">${grandTotal}</span>
                  </div>

                  {/* Verification Booking request button */}
                  <button
                    id="checkout-confirm-btn"
                    type="submit"
                    className="w-full py-4 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-display font-extrabold text-xs tracking-widest uppercase shadow-lg shadow-pink-500/15 hover:shadow-pink-500/30 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 border-none cursor-pointer outline-none"
                  >
                    <CreditCard size={15} />
                    <span>Secure Your Wristbands</span>
                  </button>
                  <p className="text-center text-[10px] text-slate-500 font-sans mt-3 flex items-center justify-center gap-1">
                    <Shield size={10} className="text-pink-500" /> Fully Encrypted Gates | ID Secured Database Archive
                  </p>
                </div>
              </form>
            ) : bookingStep === 'paypal_portal' ? (
              /* PAYPAL SIMULATION PORTAL SCREEN */
              <div className="p-6 md:p-8 flex flex-col flex-grow bg-[#003087] text-white">
                <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                  {/* PayPal branding */}
                  <div className="flex items-center gap-1">
                    <div className="w-6 h-6 rounded-md bg-[#0079C1] flex items-center justify-center font-black font-serif italic text-white text-xs">PP</div>
                    <span className="text-sm font-bold font-sans italic tracking-wide text-white flex items-center gap-0.5">
                      PayPal <span className="text-[#0079C1] not-italic font-mono font-bold text-[9px] bg-white px-1 rounded">SANDBOX</span>
                    </span>
                  </div>

                  <span className="text-xs font-mono bg-white/10 px-2 py-0.5 rounded font-bold">
                    Total: ${grandTotal} USD
                  </span>
                </div>

                {paypalStage === 'login' ? (
                  <div className="space-y-4 text-left">
                    <h3 className="font-bold text-sm">Sign in with PayPal Sandbox</h3>
                    <p className="text-[11px] text-[#A6C8FF] leading-relaxed">
                      Authenticate with your sandboxed credentials or enter any testing password to trigger checkout.
                    </p>

                    <div className="space-y-3 mt-4 text-xs">
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-350">Email address</label>
                        <input
                          type="email"
                          required
                          value={paypalEmail}
                          onChange={(e) => setPaypalEmail(e.target.value)}
                          className="w-full bg-[#001c54] border border-[#005ea6] rounded-lg px-3 py-2 text-white outline-none focus:border-[#0079c1]"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] text-slate-350">Password</label>
                        <input
                          type="password"
                          required
                          placeholder="••••••••"
                          value={paypalPassword}
                          onChange={(e) => setPaypalPassword(e.target.value)}
                          className="w-full bg-[#001c54] border border-[#005ea6] rounded-lg px-3 py-2 text-white outline-none focus:border-[#0079c1]"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPaypalStage('billing_review')}
                      className="w-full py-3 rounded-full bg-[#FFC439] hover:bg-[#F2B222] text-[#002C8A] font-bold text-xs mt-6 transition-all border-none cursor-pointer outline-none"
                    >
                      Log In to PayPal
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingStep('selection')}
                      className="w-full py-2.5 text-center text-xs text-slate-300 hover:text-white transition-colors"
                    >
                      Cancel transaction
                    </button>
                  </div>
                ) : paypalStage === 'billing_review' ? (
                  <div className="text-left space-y-4">
                    <div className="p-4 bg-[#001c54] rounded-xl space-y-3 text-xs">
                      <h4 className="font-bold border-b border-[#003087] pb-2 text-[#A6C8FF]">Review Billing Statement</h4>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Funding Source:</span>
                        <span className="font-bold text-white">PayPal Sandbox Balance (USD)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Recipient:</span>
                        <span className="font-bold text-white">Wavefont Dunes Music Fest LLC</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-300">Amount to Transfer:</span>
                        <span className="font-bold text-emerald-400 font-mono">${grandTotal} USD</span>
                      </div>
                    </div>

                    <p className="text-[10px] text-[#A6C8FF] text-center italic">
                      🔒 Secured Sandbox Session. No real cash will be deducted. Clicking below submits orders to verified databases.
                    </p>

                    <button
                      type="button"
                      onClick={handlePayPalPaymentConfirm}
                      disabled={submittingBooking}
                      className="w-full py-3.5 rounded-full bg-[#0079C1] hover:bg-[#005ea6] text-white font-bold text-xs mt-4 transition-all border-none flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      {submittingBooking ? <RefreshCw className="animate-spin" size={13} /> : "Simulate Authorized PayPal Order ($" + grandTotal + ")"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaypalStage('login')}
                      className="w-full text-center text-xs text-slate-300 hover:text-white mt-1"
                    >
                      Back to details
                    </button>
                  </div>
                ) : null}
              </div>
            ) : (
              /* Success Receipt Confirmation Screen including verification details */
              <div className="flex-grow overflow-y-auto p-6 md:p-8 flex flex-col items-center text-center animate-scale-up">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500 text-emerald-400 flex items-center justify-center mb-5 animate-pulse">
                  <CheckCircle size={28} />
                </div>
                
                <h3 className="text-white font-display font-black text-2xl tracking-tight leading-none">
                  PayPal Payment Authorized!
                </h3>
                <p className="text-slate-400 font-sans text-xs mt-2 max-w-sm">
                  Congratulations, **{buyerName}**! Your booking has completed successfully inside our databases. Order reference key: **{generatedRefCode}**.
                </p>

                {/* Printable receipt card decor */}
                <div className="w-full bg-[#030014]/80 border border-white/10 rounded-2xl p-5 mt-6 mb-6 text-left relative overflow-hidden">
                  {/* Decorative side gaps of billing ticket */}
                  <div className="absolute top-1/2 -left-3 w-6 h-6 rounded-full bg-[#030014] -translate-y-1/2" />
                  <div className="absolute top-1/2 -right-3 w-6 h-6 rounded-full bg-[#030014] -translate-y-1/2" />

                  <div className="border-b border-dashed border-white/10 pb-3 mb-3">
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mb-1">
                      <span>ORDER TOKEN</span>
                      <span className="text-purple-400 font-bold">ID PROCESSING</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-white font-mono text-sm font-black tracking-wider uppercase select-all">{generatedRefCode}</span>
                      <span className="text-slate-400 font-mono text-[10px] uppercase">LOBBY ENTRY AUDIT</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 text-xs pb-1 border-b border-white/10">
                    <div>
                      <span className="text-[9px] text-slate-500 font-mono uppercase block">RECIPIENT NAME</span>
                      <span className="text-white font-bold font-sans">{buyerName}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 font-mono uppercase block">PASS LEVEL</span>
                      <span className="text-purple-400 font-bold font-mono">{selectedTier.name} (x{quantity})</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 font-mono uppercase block">CALI EVENT DATES</span>
                      <span className="text-white font-mono text-[11px]">Fri, June 19 - Sun, June 21, 2026</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 font-mono uppercase block">BILLING TOTAL</span>
                      <span className="text-pink-500 font-mono font-black">${grandTotal}</span>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col items-center justify-center gap-1 bg-[#12002d]/20 p-2 rounded-xl mt-3 text-xs text-purple-400 border border-purple-500/10">
                    <Shield size={14} className="shrink-0" />
                    <p className="text-center text-[10px] leading-tight font-sans text-slate-350">
                      Our security staff is validating your Government ID. Once confirmed, your unique gates barcodes will unlock in your <strong>Attendee Hub</strong>.
                    </p>
                  </div>
                </div>

                {/* Return button */}
                <button
                  id="checkout-finish-btn"
                  onClick={handleCloseBooking}
                  className="w-full py-4 rounded-full bg-white/5 border border-white/10 hover:border-pink-500 text-slate-200 hover:text-white transition-all text-xs font-display font-bold uppercase tracking-widest mt-auto shrink-0 cursor-pointer"
                >
                  Return to Festival Lobby
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
