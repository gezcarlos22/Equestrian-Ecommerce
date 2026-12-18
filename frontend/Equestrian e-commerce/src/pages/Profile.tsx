import { useState } from 'react';
import { CheckCircle2, Heart, KeyRound, LogOut, MapPin, ShoppingBag, User as UserIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProfilePage() {
  const { user, updateProfile, changePassword, logout } = useAuth();
  const { totalItems, favorites } = useCart();
  const navigate = useNavigate();

  const [firstName,  setFirstName]  = useState(user?.firstName  ?? '');
  const [lastName,   setLastName]   = useState(user?.lastName   ?? '');
  const [phone,      setPhone]      = useState(user?.phone      ?? '');
  const [address,    setAddress]    = useState(user?.address    ?? '');
  const [city,       setCity]       = useState(user?.city       ?? '');
  const [postalCode, setPostalCode] = useState(user?.postalCode ?? '');
  const [country,    setCountry]    = useState(user?.country    ?? '');

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd,     setNewPwd]     = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  const [profileError,   setProfileError]   = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [pwdError,       setPwdError]       = useState('');
  const [pwdSuccess,     setPwdSuccess]     = useState('');
  const [saving,         setSaving]         = useState(false);
  const [changingPwd,    setChangingPwd]    = useState(false);

  if (!user) return null;

  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase() || 'R';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');
    if (!firstName.trim() || !lastName.trim()) {
      setProfileError('First name and last name are required.');
      return;
    }
    setSaving(true);
    const result = await updateProfile({ firstName: firstName.trim(), lastName: lastName.trim(), phone, address, city, postalCode, country });
    setSaving(false);
    if (!result.ok) { setProfileError(result.message ?? 'Unable to update profile.'); return; }
    setProfileError('');
    setProfileSuccess(result.message ?? 'Profile saved.');
    window.setTimeout(() => setProfileSuccess(''), 3500);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdSuccess('');
    if (!currentPwd || !newPwd || !confirmPwd) { setPwdError('All password fields are required.'); return; }
    if (newPwd.length < 8) { setPwdError('New password must be at least 8 characters.'); return; }
    if (newPwd !== confirmPwd) { setPwdError('Passwords do not match.'); return; }
    setChangingPwd(true);
    const result = await changePassword(currentPwd, newPwd);
    setChangingPwd(false);
    if (!result.ok) { setPwdError(result.message ?? 'Could not change password.'); return; }
    setPwdError('');
    setPwdSuccess('Password updated successfully.');
    setCurrentPwd(''); setNewPwd(''); setConfirmPwd('');
    window.setTimeout(() => setPwdSuccess(''), 3500);
  };

  const handleLogout = () => { logout(); navigate('/home', { replace: true }); };

  const inputCls = 'w-full px-4 py-3 border border-gray-300 rounded-xl text-sm font-open-sans text-[#232321] bg-white focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors';

  return (
    <section className="w-full py-10 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">

        {/* Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-neutral-200/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#4A69E2] text-white flex items-center justify-center font-rubik font-black text-2xl shrink-0">
              {initials}
            </div>
            <div>
              <span className="inline-block text-xs font-rubik font-bold uppercase tracking-wider text-[#4A69E2] mb-1">Rider Account</span>
              <h1 className="text-2xl sm:text-3xl font-black font-rubik text-[#232321] uppercase tracking-tight">
                {user.firstName} {user.lastName}
              </h1>
              <p className="text-sm font-open-sans text-neutral-600">{user.email}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout}
            className="flex items-center gap-2 px-5 py-3 bg-[#232321] hover:bg-red-600 text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer">
            <LogOut size={16} /> Log Out
          </button>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left: forms */}
          <div className="lg:col-span-8 flex flex-col gap-6">

            {/* Personal details */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-neutral-200/60">
              <div className="flex items-center gap-2.5 mb-6">
                <UserIcon size={22} className="text-[#4A69E2]" />
                <h2 className="text-2xl font-extrabold font-rubik text-[#232321]">Personal &amp; Shipping Details</h2>
              </div>

              {profileSuccess && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-open-sans font-medium flex items-center gap-2">
                  <CheckCircle2 size={18} className="shrink-0" /><span>{profileSuccess}</span>
                </div>
              )}
              {profileError && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-open-sans font-medium">{profileError}</div>
              )}

              <form onSubmit={handleSave} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">First Name *</label>
                    <input type="text" value={firstName} onChange={e => { setFirstName(e.target.value); setProfileError(''); }} className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">Last Name *</label>
                    <input type="text" value={lastName} onChange={e => { setLastName(e.target.value); setProfileError(''); }} className={inputCls} />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">Email Address</label>
                    <input type="email" value={user.email} readOnly className={`${inputCls} bg-gray-50 cursor-not-allowed text-neutral-400`} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">Phone Number</label>
                    <input type="tel" placeholder="+1 (234) 567-890" value={phone} onChange={e => setPhone(e.target.value)} className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">Shipping Address</label>
                  <input type="text" placeholder="Street address" value={address} onChange={e => setAddress(e.target.value)} className={inputCls} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">City</label>
                    <input type="text" placeholder="City" value={city} onChange={e => setCity(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">Postal Code</label>
                    <input type="text" placeholder="Postal Code" value={postalCode} onChange={e => setPostalCode(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">Country</label>
                    <input type="text" placeholder="Country" value={country} onChange={e => setCountry(e.target.value)} className={inputCls} />
                  </div>
                </div>
                <div className="pt-2">
                  <button type="submit" disabled={saving}
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#4A69E2] hover:bg-[#3b59d4] disabled:opacity-60 text-white rounded-xl font-rubik font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer">
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>

            {/* Change password */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-neutral-200/60">
              <div className="flex items-center gap-2.5 mb-6">
                <KeyRound size={22} className="text-[#4A69E2]" />
                <h2 className="text-2xl font-extrabold font-rubik text-[#232321]">Change Password</h2>
              </div>

              {pwdSuccess && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-open-sans font-medium flex items-center gap-2">
                  <CheckCircle2 size={18} className="shrink-0" /><span>{pwdSuccess}</span>
                </div>
              )}
              {pwdError && (
                <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-open-sans font-medium">{pwdError}</div>
              )}

              <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">Current Password</label>
                  <input type="password" value={currentPwd} onChange={e => { setCurrentPwd(e.target.value); setPwdError(''); }} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">New Password</label>
                  <input type="password" value={newPwd} onChange={e => { setNewPwd(e.target.value); setPwdError(''); }} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">Confirm New Password</label>
                  <input type="password" value={confirmPwd} onChange={e => { setConfirmPwd(e.target.value); setPwdError(''); }} className={inputCls} />
                </div>
                <div className="pt-1">
                  <button type="submit" disabled={changingPwd}
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#232321] hover:bg-black disabled:opacity-60 text-white rounded-xl font-rubik font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors cursor-pointer">
                    {changingPwd ? 'Updating…' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right: overview */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-neutral-200/60 flex flex-col gap-4">
              <h3 className="text-lg font-extrabold font-rubik text-[#232321] uppercase">Account Overview</h3>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="flex items-center gap-2 text-sm text-neutral-600 font-open-sans">
                  <ShoppingBag size={18} className="text-[#4A69E2]" /> Items in Bag
                </span>
                <span className="font-rubik font-bold text-[#232321]">{totalItems}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="flex items-center gap-2 text-sm text-neutral-600 font-open-sans">
                  <Heart size={18} className="text-red-500" /> Saved Favorites
                </span>
                <span className="font-rubik font-bold text-[#232321]">{favorites.length}</span>
              </div>
              <div className="pt-1">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1">
                  <MapPin size={15} className="text-[#4A69E2]" /> Default Shipping
                </span>
                <p className="text-sm font-open-sans text-neutral-700">
                  {user.address
                    ? `${user.address}${user.city ? `, ${user.city}` : ''}${user.country ? `, ${user.country}` : ''}`
                    : 'No shipping address saved yet.'}
                </p>
              </div>
              <div className="flex flex-col gap-2.5 pt-2">
                <Link to="/cart" className="w-full py-3 text-center bg-[#232321] hover:bg-neutral-800 text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors">
                  Go to Bag
                </Link>
                <Link to="/shop" className="w-full py-3 text-center border border-gray-300 hover:bg-gray-50 text-[#232321] rounded-xl font-rubik font-bold text-xs uppercase tracking-wider transition-colors">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
