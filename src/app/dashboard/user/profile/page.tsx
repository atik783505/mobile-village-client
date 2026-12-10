'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { User, Mail, Phone, MapPin, Image as ImageIcon, Lock, Package, Heart, Save, Loader2, Wrench, RefreshCw } from 'lucide-react';
import { useSession, authClient } from '@/lib/auth-client';
import { getProfileAction, updateProfileAction } from '@/lib/actions/profile';
import { friendlyError } from '@/lib/friendly-error';
import { isValidBdPhone, normalizeBdPhone, BD_PHONE_ERROR } from '@/lib/phone';

const EXTRAS_KEY = 'mv_profile_extras';

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name ?? '');
      setEmail(session.user.email ?? '');
      setImage(session.user.image ?? '');
      setRole((session.user as { role?: string }).role ?? 'user');
    }
    try {
      const extras = JSON.parse(localStorage.getItem(EXTRAS_KEY) || '{}');
      if (extras.phone) setPhone(extras.phone);
      if (extras.address) setAddress(extras.address);
    } catch {}
    getProfileAction().then((res) => {
      if (res.success && res.data) {
        setName(res.data.name); setEmail(res.data.email);
        setImage(res.data.image ?? ''); setRole(res.data.role);
        setPhone((prev) => prev || res.data!.phone || '');
        setAddress((prev) => prev || res.data!.address || '');
      }
    }).catch(() => {});
  }, [session?.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isPending) return <p className="py-16 text-center text-sm text-slate-500">Loading profile…</p>;
  if (!session?.user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Please sign in</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in to manage your profile, orders and wishlist.</p>
        <Link href="/signin?callbackUrl=/dashboard/user/profile" className="mt-5 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Sign In</Link>
      </div>
    );
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.trim() && !isValidBdPhone(phone)) { setMessage({ ok: false, text: BD_PHONE_ERROR }); return; }
    setSaving(true); setMessage(null);
    try {
      localStorage.setItem(EXTRAS_KEY, JSON.stringify({ phone: normalizeBdPhone(phone) ?? '', address: address.trim() }));
      const res = await updateProfileAction({ name: name.trim(), image: image.trim() || null });
      if (!res.success) throw new Error(res.message || 'Could not update profile.');
      await authClient.updateUser({ name: name.trim(), image: image.trim() || undefined }).catch(() => {});
      setMessage({ ok: true, text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({ ok: false, text: friendlyError(err, 'Could not update profile.') });
    } finally { setSaving(false); }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) { setPwMessage({ ok: false, text: 'New password must be at least 8 characters.' }); return; }
    setPwSaving(true); setPwMessage(null);
    try {
      const res = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: false });
      if (res.error) throw new Error(res.error.message || 'Could not change password.');
      setCurrentPassword(''); setNewPassword('');
      setPwMessage({ ok: true, text: 'Password changed successfully.' });
    } catch (err) {
      setPwMessage({ ok: false, text: friendlyError(err, 'Could not change password. Google sign-in accounts may not have a password.') });
    } finally { setPwSaving(false); }
  };

  const field = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Manage your account information.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/dashboard/user/orders" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700">
          <Package className="h-4 w-4 text-emerald-600" /> My Orders
        </Link>
        <Link href="/dashboard/user/wishlist" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700">
          <Heart className="h-4 w-4 text-emerald-600" /> My Wishlist
        </Link>
        <Link href="/dashboard/user/repairs" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700">
          <Wrench className="h-4 w-4 text-emerald-600" /> My Repairs
        </Link>
        <Link href="/dashboard/user/trade-ins" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-500 hover:text-emerald-700">
          <RefreshCw className="h-4 w-4 text-emerald-600" /> My Trade-Ins
        </Link>
      </div>

      <form onSubmit={save} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-emerald-500/10 text-2xl font-bold text-emerald-600">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt={name || 'Profile'} className="h-full w-full object-cover" />
            ) : (name.slice(0, 2).toUpperCase() || <User className="h-7 w-7" />)}
          </div>
          <div>
            <p className="font-bold text-slate-900">{name || 'User'}</p>
            <p className="text-sm text-slate-500">{email}</p>
            <span className="mt-1 inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">{role}</span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">Full name
            <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} className={`${field} mt-1.5`} />
          </label>
          <label className="block text-sm font-medium text-slate-700">Email
            <span className="relative mt-1.5 block">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={email} disabled className={`${field} bg-slate-50 pl-10 text-slate-500`} />
            </span>
          </label>
          <label className="block text-sm font-medium text-slate-700">Phone
            <span className="relative mt-1.5 block">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="01XXXXXXXXX" className={`${field} pl-10`} />
            </span>
          </label>
          <label className="block text-sm font-medium text-slate-700">Profile photo URL
            <span className="relative mt-1.5 block">
              <ImageIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" className={`${field} pl-10`} />
            </span>
          </label>
        </div>
        <label className="block text-sm font-medium text-slate-700">Address
          <span className="relative mt-1.5 block">
            <MapPin className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
            <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3} placeholder="House, road, area, district" className={`${field} pl-10`} />
          </span>
        </label>
        <p className="text-xs text-slate-400">Phone and address are saved on this device for faster checkout; name and photo are saved to your account.</p>
        {message && <p role="status" className={`rounded-xl px-4 py-3 text-sm font-medium ${message.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>{message.text}</p>}
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>

      <form onSubmit={changePassword} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 font-bold text-slate-900"><Lock className="h-4 w-4 text-emerald-600" /> Change Password</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">Current password
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required autoComplete="current-password" className={`${field} mt-1.5`} />
          </label>
          <label className="block text-sm font-medium text-slate-700">New password
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} autoComplete="new-password" className={`${field} mt-1.5`} />
          </label>
        </div>
        {pwMessage && <p role="status" className={`rounded-xl px-4 py-3 text-sm font-medium ${pwMessage.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>{pwMessage.text}</p>}
        <button type="submit" disabled={pwSaving} className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-60">
          {pwSaving ? 'Changing…' : 'Change Password'}
        </button>
      </form>
    </div>
  );
}
