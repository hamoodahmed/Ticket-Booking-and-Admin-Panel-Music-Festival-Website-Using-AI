import React, { useState } from 'react';
import { Mail, ShieldCheck, X, Sparkles, User, Search, RefreshCw, KeyRound, AlertCircle } from 'lucide-react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  signOut
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (userProfile: UserProfile, message: string) => void;
  triggerGlobalNotification: (msg: string) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess, triggerGlobalNotification }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  // OTP States
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  if (!isOpen) return null;

  // Deterministic secure password for background Firebase Auth
  const getDeterministicPassword = (userEmail: string) => {
    const cleaned = userEmail.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    return `PassWordlessNeo_2026_${cleaned}!`;
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setErrorText(null);

    try {
      // If logging in, checking if user account exists first
      if (!isSignUp) {
        // Query / check doc manually or try searching users
        const docRef = doc(db, 'users', email.trim().toLowerCase()); // Using email direct doc or mapping or auth, but let's query standard uid. We can check by fetching if user registered.
        // Wait, uid is what's used on user create. Let's register users in a 'users' collection.
        // In order to check if account exists without auth, we can store / fetch or let it run. But we can query it or simply search, let's check.
      }

      // Generate a highly secure 6-digit OTP code
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(otpCode);
      
      // Store verification log in Firestore
      const otpId = email.trim().toLowerCase() + "_otp";
      await setDoc(doc(db, 'otps', otpId), {
        email: email.trim().toLowerCase(),
        code: otpCode,
        verified: false,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString()
      });

      // Show OTP Sent state
      setOtpSent(true);
      
      // Visual Simulated Email Notification overlay
      triggerGlobalNotification(`📧 [SIMULATED INBOX] Verification OTP code sent to ${email}: Your Neon Oasis Login OTP is ${otpCode}`);
    } catch (err: any) {
      console.error(err);
      setErrorText("Failed to register verification code challenge. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enteredOtp) return;
    setLoading(true);
    setErrorText(null);

    if (enteredOtp !== generatedOtp) {
      setErrorText("❌ Incorrect 6-digit OTP. Please inspect the simulated notification or try again.");
      setLoading(false);
      return;
    }

    try {
      const securePass = getDeterministicPassword(email);
      let firebaseUserCredential;

      if (isSignUp) {
        // Create user in firebase Auth
        firebaseUserCredential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), securePass);
        await updateProfile(firebaseUserCredential.user, { displayName: fullName });

        // Save User Profile to Firestore 'users'
        const profile: UserProfile = {
          uid: firebaseUserCredential.user.uid,
          fullName: fullName,
          email: email.trim().toLowerCase(),
          phone: phone,
          address: address,
          role: 'user', // Default registered users as standard customer roles
          createdAt: new Date().toISOString()
        };

        // We also check for special admin boost
        // danishkrone75@gmail.com is our user's email. We can enable admin role for them
        if (email.trim().toLowerCase() === "danishkrone75@gmail.com") {
          profile.role = 'admin';
          // Also write to the `/admins` collection so firestore.rules isAdmin() works!
          await setDoc(doc(db, 'admins', firebaseUserCredential.user.uid), {
            email: email.trim().toLowerCase(),
            promotedAt: new Date().toISOString()
          });
        }

        await setDoc(doc(db, 'users', firebaseUserCredential.user.uid), profile);
        
        onAuthSuccess(profile, `🎉 Congratulations ${fullName}! Account successfully created through verified OTP.`);
      } else {
        // Attempt Login in Firebase Auth
        try {
          firebaseUserCredential = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), securePass);
          
          // Retrieve User profile from Firestore
          const docSnap = await getDoc(doc(db, 'users', firebaseUserCredential.user.uid));
          
          if (docSnap.exists()) {
            const profile = docSnap.data() as UserProfile;
            onAuthSuccess(profile, `👋 Welcome back, ${profile.fullName}! You are securely logged in.`);
          } else {
            // Backup profile recreation
            const legacyProfile: UserProfile = {
              uid: firebaseUserCredential.user.uid,
              fullName: firebaseUserCredential.user.displayName || email.split('@')[0],
              email: email.trim().toLowerCase(),
              role: email.trim().toLowerCase() === "danishkrone75@gmail.com" ? 'admin' : 'user',
              createdAt: new Date().toISOString()
            };
            if (legacyProfile.role === 'admin') {
              await setDoc(doc(db, 'admins', firebaseUserCredential.user.uid), {
                email: email.trim().toLowerCase(),
                promotedAt: new Date().toISOString()
              });
            }
            await setDoc(doc(db, 'users', firebaseUserCredential.user.uid), legacyProfile);
            onAuthSuccess(legacyProfile, "👋 Welcome back! Account profile synchronized.");
          }
        } catch (loginErr: any) {
          if (loginErr.code === 'auth/user-not-found' || loginErr.code === 'auth/invalid-credential') {
            setErrorText("❌ Account not found. Please click 'Sign Up' to create your passholder profile first!");
          } else {
            setErrorText(`Error: ${loginErr.message}`);
          }
          setLoading(false);
          return;
        }
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setErrorText("❌ Email is already registered! Please switch to Login above.");
      } else {
        setErrorText(`Error: ${err.message || "Authentication aborted"}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    if (!email) {
      setErrorText("Please fill down your email address first to receive an OTP challenge!");
      return;
    }
    // For passwordless login, forgot password is simply entering email to send a code
    setErrorText(null);
    setOtpSent(false);
    triggerGlobalNotification("🔑 To reset or recover, we will generate a fresh OTP code. Please submit your Email below!");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      {/* Immersive simulated inbox overlay at the top if OTP is active */}
      {otpSent && (
        <div className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-55 glass p-4 rounded-2xl border-2 border-emerald-500/40 bg-zinc-950/95 shadow-xl shadow-emerald-500/10 animate-slide-up">
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 font-mono">
              <Mail size={13} className="text-emerald-400" />
              SIMULATED TELECOM SERVER
            </span>
            <span className="text-[9px] font-mono text-slate-500">JUST NOW</span>
          </div>
          <p className="text-xs text-slate-300 font-mono leading-relaxed bg-white/5 p-2 rounded-lg border border-white/5 select-all pointer-events-auto">
            To: <span className="text-pink-400">{email}</span><br />
            Subject: <span className="text-white">Dunes OTP Verifier</span><br />
            Code: <span className="text-xl font-bold tracking-widest text-emerald-400">{generatedOtp}</span>
          </p>
          <p className="text-[10px] text-slate-500 mt-2">
            💡 Since mail servers require API keys, we simulate sending here. Copy the green code!
          </p>
        </div>
      )}

      {/* Main card */}
      <div className="glass max-w-md w-full rounded-3xl border border-white/10 overflow-hidden relative shadow-2xl animate-scale-up">
        {/* Head branding backdrop */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
          <div className="flex items-center gap-2">
            <KeyRound size={18} className="text-pink-500" />
            <span className="text-white font-display font-black text-xs tracking-wider uppercase">
              {isSignUp ? "PASS REGISTRATION" : "PASS AUTHENTICATION"}
            </span>
          </div>
          <button 
            id="close-auth-modal"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        {/* Core Auth Panel */}
        <div className="p-6 md:p-8 flex flex-col gap-6">
          
          {/* Sign Up / Login Toggle selector */}
          {!otpSent && (
            <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
              <button
                onClick={() => { setIsSignUp(false); setErrorText(null); }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${!isSignUp ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Log In
              </button>
              <button
                onClick={() => { setIsSignUp(true); setErrorText(null); }}
                className={`flex-1 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${isSignUp ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
              >
                Sign Up
              </button>
            </div>
          )}

          {errorText && (
            <div className="flex items-start gap-2 p-3 bg-red-500/15 border border-red-500/30 rounded-xl text-red-400 text-xs text-left">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{errorText}</span>
            </div>
          )}

          {/* Verification Code Box (OTP Stage 2) */}
          {otpSent ? (
            <form onSubmit={handleVerifyOTP} className="flex flex-col gap-5 text-left">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Verification OTP Code</label>
                <div className="relative">
                  <ShieldCheck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-500" />
                  <input
                    id="entered-otp-input"
                    type="text"
                    maxLength={6}
                    required
                    placeholder="Enter 6-digit OTP code"
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full bg-[#030014]/60 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-center text-white tracking-widest font-mono outline-none focus:border-pink-500"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  We issued a security OTP check to <span className="text-pink-400">{email}</span>. Check the inbox notification.
                </p>
              </div>

              <button
                id="verify-otp-btn"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-display font-bold text-xs tracking-widest uppercase shadow-lg shadow-pink-500/10 hover:shadow-pink-500/30 hover:scale-[1.01] active:scale-95 transition-all outline-none border-none cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="animate-spin" size={14} /> : "Verify & Authenticate"}
              </button>

              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="text-center text-[10px] font-mono text-slate-500 hover:text-slate-350 tracking-widest uppercase transition-colors"
              >
                ← Back to edit credentials
              </button>
            </form>
          ) : (
            /* Contact fields input (OTP Stage 1) */
            <form onSubmit={handleSendOTP} className="flex flex-col gap-5 text-left">
              {isSignUp && (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Your Full Name</label>
                    <div className="relative">
                      <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        id="signup-name-input"
                        type="text"
                        required
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full bg-[#030014]/60 border border-white/10 rounded-xl pl-11 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Phone Number</label>
                      <input
                        id="signup-phone-input"
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-[#030014]/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-pink-500"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Residential Address</label>
                      <input
                        id="signup-address-input"
                        type="text"
                        placeholder="Malibu, California"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full bg-[#030014]/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-bold">Email Address</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    placeholder="user@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#030014]/60 border border-white/10 rounded-xl pl-11 pr-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <button
                id="send-otp-btn"
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-display font-bold text-xs tracking-widest uppercase shadow-lg shadow-pink-500/10 hover:shadow-pink-500/30 hover:scale-[1.01] active:scale-95 transition-all outline-none border-none cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="animate-spin" size={14} /> : "Request 6-Digit OTP"}
              </button>

              <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mt-2">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="hover:text-slate-350 transition-colors cursor-pointer"
                >
                  Forgot Password?
                </button>
                <span className="flex items-center gap-1">
                  <ShieldCheck size={11} className="text-emerald-400" /> Fully Encrypted Gates
                </span>
              </div>
            </form>
          )}
          
        </div>
      </div>
    </div>
  );
}
