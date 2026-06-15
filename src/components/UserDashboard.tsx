import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Phone, MapPin, Receipt, Ticket, ShieldAlert, CheckCircle, 
  Clock, XCircle, Search, QrCode, CreditCard, ChevronRight, RefreshCw, UploadCloud
} from 'lucide-react';
import { getDocs, collection, query, where, doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Booking, Ticket as TicketType, UserProfile } from '../types';

interface UserDashboardProps {
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  triggerGlobalNotification: (msg: string) => void;
}

export default function UserDashboard({ userProfile, onUpdateProfile, triggerGlobalNotification }: UserDashboardProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'profile'>('orders');
  const [loading, setLoading] = useState(false);
  
  // Profile edit state
  const [fullName, setFullName] = useState(userProfile.fullName);
  const [phone, setPhone] = useState(userProfile.phone || '');
  const [address, setAddress] = useState(userProfile.address || '');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, [userProfile.uid]);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      // 1. Fetch user bookings
      const bookingsRef = collection(db, 'bookings');
      const qBookings = query(bookingsRef, where('userId', '==', userProfile.uid));
      const snapBookings = await getDocs(qBookings);
      const bookingsData = snapBookings.docs.map(doc => doc.data() as Booking);
      
      // Sort bookings newest first
      bookingsData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setBookings(bookingsData);

      // 2. Fetch user tickets
      const ticketsRef = collection(db, 'tickets');
      const qTickets = query(ticketsRef, where('userId', '==', userProfile.uid));
      const snapTickets = await getDocs(qTickets);
      const ticketsData = snapTickets.docs.map(doc => doc.data() as TicketType);
      setTickets(ticketsData);
    } catch (error) {
      console.error("Error fetching user dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const userRef = doc(db, 'users', userProfile.uid);
      await updateDoc(userRef, {
        fullName,
        phone,
        address
      });
      
      onUpdateProfile({
        ...userProfile,
        fullName,
        phone,
        address
      });

      triggerGlobalNotification("✨ Profile details successfully updated inside our secure network databases.");
    } catch (err) {
      console.error(err);
      triggerGlobalNotification("❌ Failed to update profile databases. Try again later.");
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'paid':
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono uppercase bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
            <CheckCircle size={10} /> Paid
          </span>
        );
      case 'pending':
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono uppercase bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded-full font-bold animate-pulse">
            <Clock size={10} /> Pending payment
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono uppercase bg-red-500/10 border border-red-500/30 text-red-400 px-2 py-0.5 rounded-full font-bold">
            <XCircle size={10} /> Cancelled
          </span>
        );
    }
  };

  const getVerificationBadge = (status: Booking['idVerificationStatus']) => {
    switch (status) {
      case 'verified':
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono uppercase bg-purple-500/15 border border-purple-500/40 text-purple-400 px-2.5 py-1 rounded-full font-extrabold">
            🛡️ ID Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono uppercase bg-rose-500/15 border border-rose-500/40 text-rose-400 px-2.5 py-1 rounded-full font-extrabold">
            ❌ ID Rejected
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-[9px] font-mono uppercase bg-white/5 border border-white/10 text-slate-400 px-2.5 py-1 rounded-full font-bold">
            ⏳ Verification Pending
          </span>
        );
    }
  };

  return (
    <div className="w-full bg-[#030014]/40 rounded-3xl border border-white/10 overflow-hidden shadow-2xl backdrop-blur-md p-6 md:p-8 animate-scale-up text-left">
      {/* Dashboard Top bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/10 pb-6 mb-6 gap-4">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-[#f52a78] font-bold uppercase block mb-1">
            WAVEFRONT AT Dunes USER LOBBY
          </span>
          <h2 className="text-white font-display font-black text-2xl md:text-3xl tracking-tight leading-none">
            Attendee Hub
          </h2>
        </div>

        {/* Dashboard Tabs Toggle */}
        <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-5 py-2 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'orders' ? 'bg-[#f52a78] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Receipt size={13} />
            My Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-5 py-2 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'profile' ? 'bg-[#f52a78] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <User size={13} />
            My Profile
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <RefreshCw className="animate-spin text-pink-500" size={28} />
          <p className="text-xs font-mono text-slate-500">Querying Waves Database...</p>
        </div>
      ) : activeTab === 'orders' ? (
        /* Orders list */
        bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 border border-dashed border-white/5 rounded-2xl p-6">
            <Ticket size={36} className="text-slate-600 mb-3" />
            <h4 className="text-white font-display font-bold text-sm">No booked passes found</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Secure your ticket options down in the festival lobby to see your barcode and unique codes.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {bookings.map((booking) => {
              // Retrieve tickets matching this booking
              const bookingTickets = tickets.filter(t => t.bookingId === booking.bookingId);
              
              return (
                <div key={booking.bookingId} className="bg-white/5 rounded-2xl border border-white/10 p-5 md:p-6 flex flex-col gap-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
                  
                  {/* Summary Bar */}
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/5 pb-4 gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                          ORDER TOKEN: <span className="text-white font-bold select-all">{booking.bookingId}</span>
                        </span>
                        {getStatusBadge(booking.status)}
                      </div>
                      <h4 className="text-white font-display font-bold text-lg md:text-xl capitalize">
                        {booking.ticketTierId.replace('_', ' ')} Pass x{booking.quantity}
                      </h4>
                    </div>

                    <div className="flex flex-col items-end gap-1 text-right">
                      <span className="text-[10px] font-mono text-slate-400">GRAND TOTAL</span>
                      <span className="text-lg text-pink-500 font-mono font-bold leading-none">
                        ${booking.grandTotal}
                      </span>
                    </div>
                  </div>

                  {/* Booking Details details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300">
                    <div className="flex flex-col gap-2 bg-white/5 p-4 rounded-xl border border-white/5">
                      <h5 className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">Credential Details</h5>
                      <p className="font-bold flex items-center gap-1"><User size={12} className="text-[#f52a78]" /> {booking.buyerName}</p>
                      <p className="text-slate-400 flex items-center gap-1"><Mail size={12} /> {booking.buyerEmail}</p>
                      <p className="text-slate-400 flex items-center gap-1"><Phone size={12} /> {booking.buyerPhone}</p>
                      <p className="text-slate-400 flex items-center gap-1"><MapPin size={12} /> {booking.buyerAddress}</p>
                    </div>

                    <div className="flex flex-col gap-2 bg-white/5 p-4 rounded-xl border border-white/5 justify-between">
                      <div>
                        <h5 className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">Security Verification</h5>
                        <p className="mt-2">{getVerificationBadge(booking.idVerificationStatus)}</p>
                      </div>
                      {booking.idVerificationNotes && (
                        <div className="p-2 bg-red-500/10 rounded-lg border border-red-500/20 text-[10px] text-red-300 mt-1">
                          Reason: {booking.idVerificationNotes}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5 bg-white/5 p-4 rounded-xl border border-white/5">
                      <h5 className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">Payment Profile</h5>
                      <span className="font-mono text-[10px] text-slate-400 uppercase mt-1">Provider:</span>
                      <span className="font-bold uppercase text-white flex items-center gap-1">
                        <CreditCard size={12} className="text-[#f52a78]" /> {booking.paymentMethod}
                      </span>
                      {booking.paymentId && (
                        <>
                          <span className="font-mono text-[10px] text-slate-400 uppercase mt-1">Transaction Ref:</span>
                          <span className="font-mono text-[10px] text-white break-all">{booking.paymentId}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* ID Card preview URL */}
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between p-3.5 bg-black/40 rounded-xl border border-white/5 text-xs gap-3">
                    <span className="text-slate-400 flex items-center gap-1.5 font-mono text-[10px]">
                      📄 UPLOAD_GOVT_ID: Supported card is securely archived in database blob.
                    </span>
                    <button
                      onClick={() => {
                        const win = window.open();
                        if (win) {
                          win.document.write(`<img src="${booking.idCardURL}" style="max-width:100%; height:auto;" />`);
                        } else {
                          triggerGlobalNotification("Blocked pop-up! ID Card URL exists as Base64.");
                        }
                      }}
                      className="text-[#f52a78] hover:text-pink-400 underline font-mono text-[10px] uppercase font-bold cursor-pointer"
                    >
                      Inspect uploaded ID Card
                    </button>
                  </div>

                  {/* Passes Area */}
                  {booking.status === 'paid' && booking.idVerificationStatus === 'verified' ? (
                    <div className="mt-2">
                      <h4 className="text-white font-display text-xs font-black tracking-widest uppercase mb-4 text-[#f52a78] border-b border-white/5 pb-2">
                        Admission wristbands with Verified QR Barcodes
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {bookingTickets.length > 0 ? (
                          bookingTickets.map((ticket, index) => (
                            <div key={ticket.ticketId} className="bg-black/60 rounded-xl border border-pink-500/20 p-4.5 flex gap-4 items-center">
                              {/* Public Live QR API */}
                              <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${ticket.code}&color=ec4899&bgcolor=030014`} 
                                alt="Access QR Code"
                                referrerPolicy="no-referrer"
                                className="w-24 h-24 rounded-lg bg-white p-1 hover:scale-105 transition-transform shrink-0" 
                              />
                              <div className="text-left flex flex-col gap-1.5 justify-center">
                                <span className="text-[10px] font-mono bg-pink-500/15 text-[#f52a78] px-2 py-0.5 rounded-full font-bold w-fit uppercase">
                                  Attendee Pass {index + 1}
                                </span>
                                <h5 className="text-white font-bold leading-tight uppercase font-display text-sm">{ticket.ownerName}</h5>
                                <div className="text-[10px] text-slate-400 font-mono">
                                  CODE: <span className="text-slate-200 font-bold tracking-wider">{ticket.code}</span>
                                </div>
                                <div className="text-[10px] text-slate-500">
                                  {ticket.isScanned ? (
                                    <span className="text-red-400 font-bold">☠️ WRISTBAND REGISTERED (SCANNED)</span>
                                  ) : (
                                    <span className="text-emerald-400 font-extrabold flex items-center gap-1">• GATES ACTIVE</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="col-span-2 text-center py-4 text-xs font-mono text-slate-500">
                            ⚙️ Compiling active wristbands... Please refresh in a few seconds!
                          </div>
                        )}
                      </div>
                    </div>
                  ) : booking.status === 'paid' ? (
                    <div className="bg-purple-600/10 border border-purple-500/20 rounded-xl p-4 flex items-start gap-3 mt-1.5 text-xs">
                      <ShieldAlert className="text-purple-400 mt-0.5 shrink-0" size={16} />
                      <div className="flex-grow">
                        <h5 className="text-white font-bold mb-1">ID Card Verification Processing</h5>
                        <p className="text-slate-400 leading-relaxed text-[11px]">
                          Your Paypal billing is confirmed. Our lobby security agents are verifying your uploaded Government ID Card. Your Gates QR Wristband and passes will become active immediately upon ID validation approval.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-amber-600/10 border border-amber-500/20 rounded-xl p-4 flex items-start gap-3 mt-1.5 text-xs text-left">
                      <CreditCard className="text-amber-400 mt-0.5 shrink-0" size={16} />
                      <div className="flex-grow">
                        <h5 className="text-white font-bold mb-1">Invoice Pending</h5>
                        <p className="text-slate-400 leading-relaxed text-[11px]">
                          Please secure payment using the payment gates to finalize your booking ticket. Unpaid bookings forfeit queue reservations after 2 hours.
                        </p>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )
      ) : (
        /* Profile Management Form */
        <form onSubmit={handleProfileSave} className="space-y-6 max-w-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold">Account Email</label>
              <input
                type="email"
                disabled
                value={userProfile.email}
                className="w-full bg-white/5 border border-white/5 text-slate-500 rounded-xl px-4 py-3 text-xs outline-none cursor-not-allowed"
              />
              <span className="text-[9px] text-slate-500 font-mono">Email is immutable for registered passholders.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono tracking-widest text-[#f52a78] uppercase font-bold">Full Name</label>
              <input
                id="profile-name-edit"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#030014]/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-pink-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold">Mobile Phone</label>
              <input
                id="profile-phone-edit"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#030014]/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-pink-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold">Residential Billing Address</label>
              <input
                id="profile-address-edit"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-[#030014]/60 border border-white/10 rounded-xl px-4 py-3 text-xs text-white outline-none focus:border-pink-500"
              />
            </div>
          </div>

          <button
            id="profile-save-btn"
            type="submit"
            disabled={isUpdating}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-display font-bold text-xs tracking-widest uppercase shadow-lg shadow-pink-500/15 hover:shadow-pink-500/30 hover:scale-[1.01] transition-all cursor-pointer border-none outline-none"
          >
            {isUpdating ? "Persisting to cloud..." : "Apply Security Updates"}
          </button>
        </form>
      )}
    </div>
  );
}
