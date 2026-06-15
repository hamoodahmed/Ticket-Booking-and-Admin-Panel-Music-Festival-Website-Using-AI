import React, { useState, useEffect } from 'react';
import { 
  Users, Receipt, BarChart3, ShieldCheck, CreditCard, Check, X, ShieldAlert,
  Search, ExternalLink, Trash2, Shield, Calendar, RefreshCw, QrCode, ClipboardCheck
} from 'lucide-react';
import { collection, getDocs, doc, updateDoc, deleteDoc, setDoc, query, writeBatch, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Booking, Ticket, UserProfile } from '../types';

interface AdminPanelProps {
  currentAdminUid: string;
  triggerGlobalNotification: (msg: string) => void;
}

export default function AdminPanel({ currentAdminUid, triggerGlobalNotification }: AdminPanelProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'bookings' | 'verifications' | 'users'>('analytics');
  
  // Search and filter filters
  const [searchQuery, setSearchQuery] = useState('');
  const [idFilter, setIdFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  
  // ID Verification Modals inputs
  const [notesText, setNotesText] = useState('');

  useEffect(() => {
    fetchAllData();
  }, [activeSubTab]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      // Fetch users
      const usersSnap = await getDocs(collection(db, 'users'));
      const usersList = usersSnap.docs.map(doc => doc.data() as UserProfile);
      setUsers(usersList);

      // Fetch bookings
      const bookingsSnap = await getDocs(collection(db, 'bookings'));
      const bookingsList = bookingsSnap.docs.map(doc => doc.data() as Booking);
      setBookings(bookingsList);

      // Fetch tickets
      const ticketsSnap = await getDocs(collection(db, 'tickets'));
      const ticketsList = ticketsSnap.docs.map(doc => doc.data() as Ticket);
      setTickets(ticketsList);
    } catch (error) {
      console.error("Error gathering admin directory data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Metrics helper computations
  const totalSalesRevenue = bookings
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.grandTotal, 0);

  const pendingVerificationCount = bookings
    .filter(b => b.idVerificationStatus === 'pending')
    .length;

  const totalRegisteredAttendees = users.length;

  const totalTicketsSold = bookings
    .filter(b => b.status === 'paid')
    .reduce((sum, b) => sum + b.quantity, 0);

  const ticketsScannedCount = tickets.filter(t => t.isScanned).length;

  // Change Verification handler
  const handleVerifyId = async (booking: Booking, status: 'verified' | 'rejected') => {
    try {
      const bookingRef = doc(db, 'bookings', booking.bookingId);
      await updateDoc(bookingRef, {
        idVerificationStatus: status,
        idVerificationNotes: notesText || (status === 'verified' ? 'Identity verified successfully' : 'Government ID card blurry or mismatched')
      });

      // Automation: If status is approved AND booking is PAID, write tickets!
      if (status === 'verified' && booking.status === 'paid') {
        // Create N tickets for quantity
        const batch = writeBatch(db);
        
        for (let i = 0; i < booking.quantity; i++) {
          const ticketId = `TICKET-${Math.floor(100000 + Math.random() * 900000)}`;
          const ticketCode = `NEON-${booking.ticketTierId.substring(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;
          
          const newTicket: Ticket = {
            ticketId,
            bookingId: booking.bookingId,
            userId: booking.userId,
            ticketTierId: booking.ticketTierId,
            code: ticketCode,
            qrCodeData: `https://neon-oasis-2026.web.app/verify/${ticketId}`,
            ownerName: `${booking.buyerName} [Guest ${i + 1}]`,
            isScanned: false,
            createdAt: new Date().toISOString()
          };

          const ticketRef = doc(db, 'tickets', ticketId);
          batch.set(ticketRef, newTicket);
        }

        await batch.commit();
        triggerGlobalNotification(`🛡️ Booking approved! Associated ${booking.quantity} wristband barcodes printed.`);
      } else {
        triggerGlobalNotification(`📁 Verification updated to state: ${status.toUpperCase()}`);
      }

      setNotesText('');
      fetchAllData();
    } catch (err) {
      console.error(err);
      triggerGlobalNotification("❌ Failed to commit verification. Inspect security layers.");
    }
  };

  // Toggle booking payment manual status
  const handleTogglePayment = async (booking: Booking) => {
    const nextStatus = booking.status === 'paid' ? 'pending' : 'paid';
    try {
      const bookingRef = doc(db, 'bookings', booking.bookingId);
      await updateDoc(bookingRef, {
        status: nextStatus,
        paymentId: nextStatus === 'paid' ? `MOCK-MANUAL-${Math.floor(100000 + Math.random() * 900000)}` : ''
      });

      // If approved state is already 'verified' and status transitions to 'paid', print tickets as well
      if (nextStatus === 'paid' && booking.idVerificationStatus === 'verified') {
        const batch = writeBatch(db);
        for (let i = 0; i < booking.quantity; i++) {
          const ticketId = `TICKET-${Math.floor(100000 + Math.random() * 900000)}`;
          const ticketCode = `NEON-${booking.ticketTierId.substring(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;
          
          const newTicket: Ticket = {
            ticketId,
            bookingId: booking.bookingId,
            userId: booking.userId,
            ticketTierId: booking.ticketTierId,
            code: ticketCode,
            qrCodeData: `https://neon-oasis-2026.web.app/verify/${ticketId}`,
            ownerName: `${booking.buyerName} [Guest ${i + 1}]`,
            isScanned: false,
            createdAt: new Date().toISOString()
          };
          batch.set(doc(db, 'tickets', ticketId), newTicket);
        }
        await batch.commit();
      }

      triggerGlobalNotification(`💳 Order ${booking.bookingId} payment shifted to: ${nextStatus.toUpperCase()}`);
      fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Promote standard User to Admin role
  const handlePromoteUser = async (user: UserProfile) => {
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { role: nextRole });

      // If promoting, add to admins rules index!
      const adminDocRef = doc(db, 'admins', user.uid);
      if (nextRole === 'admin') {
        await setDoc(adminDocRef, {
          email: user.email,
          promotedAt: new Date().toISOString()
        });
      } else {
        await deleteDoc(adminDocRef);
      }

      triggerGlobalNotification(`🛡️ User ${user.fullName} role flipped to: ${nextRole.toUpperCase()}`);
      fetchAllData();
    } catch (err) {
      console.error(err);
      triggerGlobalNotification("❌ Perm denied. Verify current authentication claims.");
    }
  };

  // Simulate scanning a wristband at the Dune Doors
  const handleScanTicket = async (ticket: Ticket) => {
    try {
      const ticketRef = doc(db, 'tickets', ticket.ticketId);
      await updateDoc(ticketRef, {
        isScanned: !ticket.isScanned,
        scannedAt: new Date().toISOString()
      });
      triggerGlobalNotification(`🎟️ Ticket Scan flipped for key: ${ticket.code}`);
      fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Filter lists based on inputs
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = b.buyerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.buyerEmail.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          b.bookingId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = idFilter === 'all' || b.idVerificationStatus === idFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full bg-[#030014]/60 rounded-3xl border border-white/10 overflow-hidden shadow-2xl backdrop-blur-md p-6 md:p-8 text-left animate-scale-up">
      {/* Admin Panel Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-white/10 pb-6 mb-6 gap-4">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-purple-400 font-bold uppercase block mb-1">
            ⚠️ SECURE ROOT INTERNET ACCESS MODULE
          </span>
          <h2 className="text-white font-display font-black text-2xl md:text-3xl tracking-tight leading-none">
            Festival Control Console
          </h2>
        </div>

        {/* Console Nav buttons */}
        <div className="flex flex-wrap bg-white/5 rounded-2xl p-1 border border-white/10 gap-1 text-[11px] font-bold">
          <button
            onClick={() => setActiveSubTab('analytics')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${activeSubTab === 'analytics' ? 'bg-[#f52a78] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            📊 Live Metrics
          </button>
          <button
            onClick={() => setActiveSubTab('bookings')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${activeSubTab === 'bookings' ? 'bg-[#f52a78] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            💸 Bookings & Sales
          </button>
          <button
            onClick={() => setActiveSubTab('verifications')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${activeSubTab === 'verifications' ? 'bg-[#f52a78] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            🛡️ ID Verification 
            {pendingVerificationCount > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-ping inline-block shrink-0" />
            )}
          </button>
          <button
            onClick={() => setActiveSubTab('users')}
            className={`px-4 py-2 rounded-xl transition-all cursor-pointer ${activeSubTab === 'users' ? 'bg-[#f52a78] text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
          >
            👥 Attendee Directory
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <RefreshCw className="animate-spin text-purple-500" size={28} />
          <p className="text-xs font-mono text-slate-500 font-bold">Syncing Security Matrices...</p>
        </div>
      ) : activeSubTab === 'analytics' ? (
        /* ANALYTICS BLOCK */
        <div className="space-y-8 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Sales Volume */}
            <div className="bg-gradient-to-b from-purple-900/10 to-transparent p-5 rounded-2xl border border-white/10">
              <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block mb-1">TOTAL SALES REVENUE</span>
              <h3 className="text-3xl font-display font-black text-emerald-400 font-mono tracking-tight leading-none mt-1">
                ${totalSalesRevenue.toLocaleString()}
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-2">Verified paypal & checks</p>
            </div>

            {/* Verification Queue */}
            <div className="bg-gradient-to-b from-purple-900/10 to-transparent p-5 rounded-2xl border border-purple-500/20 shadow-lg shadow-purple-500/5">
              <span className="text-[9px] font-mono uppercase text-[#f52a78] font-bold block mb-1">ID CHECK QUEUE</span>
              <h3 className={`text-3xl font-display font-black font-mono tracking-tight leading-none mt-1 ${pendingVerificationCount > 0 ? "text-amber-400 animate-pulse" : "text-slate-330"}`}>
                {pendingVerificationCount} PENDING
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-2">Requires manual photo audit</p>
            </div>

            {/* Registered Users */}
            <div className="bg-gradient-to-b from-purple-900/10 to-transparent p-5 rounded-2xl border border-white/10">
              <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block mb-1">USER REGISTRATIONS</span>
              <h3 className="text-3xl font-display font-black text-white font-mono tracking-tight leading-none mt-1">
                {totalRegisteredAttendees} PASSES
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-2">Unique validated user profiles</p>
            </div>

            {/* Passes Sold vs Scanned */}
            <div className="bg-gradient-to-b from-purple-900/10 to-transparent p-5 rounded-2xl border border-white/10">
              <span className="text-[9px] font-mono uppercase text-slate-400 font-bold block mb-1">DUNE GATE LOGS</span>
              <h3 className="text-3xl font-display font-black text-pink-500 font-mono tracking-tight leading-none mt-1">
                {ticketsScannedCount} / {totalTicketsSold}
              </h3>
              <p className="text-[10px] text-slate-500 font-mono mt-2">Scanned admission wristbands</p>
            </div>
          </div>

          {/* Quick Info bar */}
          <div className="p-4 bg-purple-950/15 border border-purple-500/20 rounded-2xl flex items-center gap-2.5 text-xs">
            <Shield className="text-purple-400 shrink-0" size={16} />
            <span className="text-slate-400">
              <strong>Admin Token:</strong> Secure read access allowed. Root overrides are verified directly against security roles.
            </span>
          </div>

          {/* Scaffold live Wristbands list for instant scanned audits */}
          <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
            <h4 className="text-white font-display text-xs font-black uppercase tracking-widest mb-4 border-b border-white/5 pb-2">
              Recent Admission Wristbands Scans
            </h4>
            
            {tickets.length === 0 ? (
              <p className="text-slate-500 text-xs font-mono py-6">No wristband vouchers written yet.</p>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-2.5 pr-2">
                {tickets.map(ticket => (
                  <div key={ticket.ticketId} className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5 text-xs">
                    <div className="flex items-center gap-3">
                      <QrCode size={16} className="text-pink-500 shrink-0" />
                      <div>
                        <p className="font-bold text-white">{ticket.ownerName}</p>
                        <p className="text-[10px] font-mono text-slate-400">CODE: {ticket.code} | ID: {ticket.ticketId}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleScanTicket(ticket)}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-mono font-black uppercase tracking-widest cursor-pointer ${ticket.isScanned ? "bg-red-500/15 border border-red-500/30 text-red-400" : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"}`}
                    >
                      {ticket.isScanned ? "VOID / SCANNED" : "SCAN PASS (TAP)"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : activeSubTab === 'bookings' ? (
        /* BOOKINGS LIST VIEW */
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
              <input
                type="text"
                placeholder="Query bookings (Name, Email, Key)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#030014]/65 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-pink-500"
              />
            </div>

            <div className="flex gap-2 shrink-0">
              {['all', 'pending', 'verified', 'rejected'].map(filterOption => (
                <button
                  key={filterOption}
                  onClick={() => setIdFilter(filterOption as any)}
                  className={`px-3.5 py-1.5 rounded-xl capitalize text-[10px] font-mono font-bold tracking-wider cursor-pointer ${idFilter === filterOption ? "bg-purple-600 text-white" : "bg-white/5 border border-white/10 text-slate-400 hover:text-white"}`}
                >
                  {filterOption === 'all' ? 'All IDs' : `${filterOption} ID`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-xs bg-black/40 border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-slate-400 font-mono text-[10px] uppercase font-bold">
                  <th className="p-4">Customer Details</th>
                  <th className="p-4">Pass Tier & Qty</th>
                  <th className="p-4">Government ID Info</th>
                  <th className="p-4">Financials</th>
                  <th className="p-4 text-center">Security Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500 font-mono">No matching bookings found in ledger</td>
                  </tr>
                ) : (
                  filteredBookings.map(b => (
                    <tr key={b.bookingId} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <p className="font-bold text-white">{b.buyerName}</p>
                        <p className="text-[10px] text-slate-400 font-mono select-all break-all">{b.buyerEmail}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{b.buyerPhone}</p>
                      </td>
                      <td className="p-4">
                        <span className="capitalize font-bold text-slate-350">{b.ticketTierId.replace('_', ' ')}</span>
                        <p className="text-[10px] text-purple-400 font-mono font-bold">Quantity: x{b.quantity}</p>
                      </td>
                      <td className="p-4 uppercase font-bold text-[9px] font-mono">
                        {b.idVerificationStatus === 'verified' && <span className="text-purple-400">🛡️ Verified OK</span>}
                        {b.idVerificationStatus === 'rejected' && <span className="text-red-400">❌ Rejected Blocked</span>}
                        {b.idVerificationStatus === 'pending' && <span className="text-yellow-400 animate-pulse">⏳ Audit Pending</span>}
                        {b.idVerificationNotes && <p className="text-[8px] font-mono text-slate-500 lowercase normal-case mt-0.5">{b.idVerificationNotes}</p>}
                      </td>
                      <td className="p-4">
                        <p className="text-[#f52a78] font-bold font-mono">${b.grandTotal}</p>
                        <p className="text-[9px] text-slate-500 font-mono capitalize">{b.paymentMethod}</p>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleTogglePayment(b)}
                            className={`px-2.5 py-1.5 rounded-lg text-[9px] font-mono uppercase font-black cursor-pointer transition-colors ${b.status === 'paid' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 animate-pulse"}`}
                            title="Alter billing status manually"
                          >
                            {b.status === 'paid' ? 'Mark Unpaid' : 'Mark PAID'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeSubTab === 'verifications' ? (
        /* ID VERIFICATION WORKFLOWS */
        <div className="space-y-6">
          <p className="text-xs text-slate-400 leading-normal bg-white/5 p-4 rounded-xl border border-white/5">
            <strong>Security Instructions:</strong> Spot-audit government cards inside the list below. Verify full legal names and email match perfectly. Approved ID cards automatically issue functional admission barcodes of paid passes.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {bookings.filter(b => b.idVerificationStatus === 'pending').map(b => (
              <div key={b.bookingId} className="bg-white/5 rounded-2xl border border-white/10 p-5 text-xs flex flex-col gap-4 relative justify-between">
                <div>
                  <div className="flex justify-between items-start border-b border-white/5 pb-3">
                    <div>
                      <h4 className="text-white font-bold font-display text-sm truncate">{b.buyerName}</h4>
                      <p className="text-[10px] text-slate-400 font-mono truncate">{b.buyerEmail}</p>
                    </div>
                    <span className="px-2 py-0.5 font-mono text-[9px] font-bold tracking-widest uppercase bg-amber-500/15 border border-amber-500/30 text-amber-400 rounded-full animate-pulse">
                      Pending Audit
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 text-[10px] text-slate-400">
                    <p>Phone: <span className="text-slate-200 font-bold">{b.buyerPhone}</span></p>
                    <p>Quantity: <span className="text-slate-200 font-bold">x{b.quantity}</span></p>
                    <p className="col-span-2 truncate">Address: <span className="text-slate-200 font-bold">{b.buyerAddress}</span></p>
                  </div>

                  {/* ID Image Canvas preview */}
                  <div className="mt-4 bg-black/60 p-2.5 rounded-xl border border-white/5 text-center flex flex-col gap-2 items-center">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">UPLOAdED GOVERNMENT ID DOC</span>
                    <img 
                      src={b.idCardURL} 
                      alt="Uploaded Government ID Doc" 
                      className="max-h-48 w-auto rounded-lg border border-white/10 object-contain hover:scale-102 transition-transform shadow-md"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      onClick={() => {
                        const win = window.open();
                        if (win) {
                          win.document.write(`<img src="${b.idCardURL}" style="max-width:100%; height:auto;" />`);
                        }
                      }}
                      className="text-[#f52a78] font-mono text-[9px] uppercase font-bold tracking-wider hover:underline flex items-center gap-1 mt-1 cursor-pointer"
                    >
                      <ExternalLink size={10} /> Inspect native full resolution
                    </button>
                  </div>
                </div>

                {/* Approve / Reject Controls */}
                <div className="mt-4 pt-3 border-t border-white/5 space-y-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-mono text-slate-500 uppercase">Verification Feedback / Notes</label>
                    <input
                      type="text"
                      placeholder="Note details (e.g. Approved, Blurry Passport...)"
                      value={notesText}
                      onChange={(e) => setNotesText(e.target.value)}
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-pink-500 placeholder-slate-600"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerifyId(b, 'verified')}
                      className="flex-1 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-mono uppercase font-black text-[10px] tracking-widest cursor-pointer transition-colors flex items-center justify-center gap-1"
                    >
                      <Check size={11} /> Approve ID
                    </button>
                    <button
                      onClick={() => handleVerifyId(b, 'rejected')}
                      className="flex-1 py-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 font-mono uppercase font-black text-[10px] tracking-widest cursor-pointer transition-colors flex items-center justify-center gap-1"
                    >
                      <X size={11} /> Reject ID
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {bookings.filter(b => b.idVerificationStatus === 'pending').length === 0 && (
              <div className="col-span-2 text-center py-16 border border-dashed border-white/5 rounded-2xl">
                <ClipboardCheck size={32} className="text-slate-600 mx-auto mb-2" />
                <h4 className="text-white font-bold">Zero items in ID review queue!</h4>
                <p className="text-xs text-slate-500 mt-1">Excellent work. All submitted government cards are verified.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* USERS DIRECTORY VIEW */
        <div className="space-y-6">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
            <input
              type="text"
              placeholder="Query directories (Name, Email)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#030014]/65 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-pink-500"
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-left text-xs bg-black/40 border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-slate-400 font-mono text-[10px] uppercase font-bold">
                  <th className="p-4">Attendee Profile</th>
                  <th className="p-4">Contact Info</th>
                  <th className="p-4">Authorization</th>
                  <th className="p-4">Platform Created At</th>
                  <th className="p-4 text-center">Root Command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500 font-mono">No users found</td>
                  </tr>
                ) : (
                  filteredUsers.map(u => (
                    <tr key={u.uid} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Users size={16} className="text-purple-400" />
                          <span className="font-bold text-white">{u.fullName}</span>
                        </div>
                      </td>
                      <td className="p-4 text-slate-350">
                        <p className="font-mono select-all text-[10px]">{u.email}</p>
                        <p className="text-[10px] text-slate-500 font-sans mt-0.5">{u.phone || 'No phone'}</p>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-mono font-black uppercase tracking-wider ${u.role === 'admin' ? "bg-purple-600 text-white shadow-md border border-purple-500/25" : "bg-white/5 border border-white/10 text-slate-400"}`}>
                          🛡️ {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 font-mono text-[10px] text-slate-400">
                        {new Date(u.createdAt).toLocaleString()}
                      </td>
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handlePromoteUser(u)}
                          disabled={u.uid === currentAdminUid}
                          className={`px-2.5 py-1.5 rounded-lg text-[9px] font-mono uppercase font-black cursor-pointer transition-colors ${u.uid === currentAdminUid ? "opacity-30 cursor-not-allowed bg-white/5" : u.role === 'admin' ? "bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/35 text-rose-400" : "bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/30 text-purple-400"}`}
                        >
                          {u.uid === currentAdminUid ? 'Root Super' : u.role === 'admin' ? 'Revoke Admin' : 'Make ADMIN'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
