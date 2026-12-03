import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, CalendarDays, MapPin, MessageCircle, PackageCheck, Pencil, Save, ShieldCheck, Trash2, X } from 'lucide-react';
import { getAssetUrl, getErrorMessage, listingAPI, messageAPI, transactionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Listing } from '../types';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [listing, setListing] = useState<Listing | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [returnTime, setReturnTime] = useState('');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: '', description: '', price: '', securityDeposit: '', condition: '', hostelBlock: '' });
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingListing, setSavingListing] = useState(false);
  const [removingListing, setRemovingListing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    listingAPI.get(Number(id))
      .then(({ data }) => {
        if (active) {
          setListing(data);
          setEditForm({
            title: data.title,
            description: data.description,
            price: String(data.price),
            securityDeposit: String(data.security_deposit),
            condition: data.condition,
            hostelBlock: data.hostel_block || '',
          });
          setSelectedImage(data.images?.find((image: { is_primary: boolean }) => image.is_primary)?.image_url || data.images?.[0]?.image_url || null);
          setError('');
        }
      })
      .catch((loadError: any) => {
        if (active) setError(loadError.response?.data?.detail || 'This listing could not be loaded.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const requestBorrow = async () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!listing) return;
    const expectedReturn = new Date(returnTime);
    if (!returnTime || Number.isNaN(expectedReturn.getTime()) || expectedReturn <= new Date()) {
      setError('Choose a future expected return date and time.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await transactionAPI.create({
        listing_id: listing.id,
        start_date: new Date().toISOString(),
        end_date: expectedReturn.toISOString(),
      });
      navigate('/transactions');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your request could not be sent. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const contactOwner = async () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!listing) return;
    setSubmitting(true);
    setError('');
    try {
      const { data } = await messageAPI.createConversation(listing.owner_id);
      navigate(`/messages?conversation=${data.id}`);
    } catch (messageError) {
      setError(getErrorMessage(messageError, 'Could not open a conversation. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const saveListing = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!listing) return;
    const title = editForm.title.trim();
    const description = editForm.description.trim();
    const condition = editForm.condition.trim();
    if (!title || !description || !condition) {
      setError('Title, description, and condition are required.');
      return;
    }
    setSavingListing(true);
    setError('');
    try {
      const { data } = await listingAPI.update(listing.id, {
        title,
        description,
        price: Number(editForm.price),
        security_deposit: Number(editForm.securityDeposit),
        condition,
        hostel_block: editForm.hostelBlock.trim(),
      });
      setListing(data);
      setEditing(false);
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Listing details could not be saved.'));
    } finally {
      setSavingListing(false);
    }
  };

  const removeListing = async () => {
    if (!listing) return;
    setRemovingListing(true);
    setError('');
    try {
      await listingAPI.delete(listing.id);
      navigate('/marketplace', { replace: true });
    } catch (removeError) {
      setError(getErrorMessage(removeError, 'This listing could not be removed.'));
      setRemovingListing(false);
    }
  };

  if (loading) return <main className="mx-auto max-w-6xl px-5 py-20 text-center text-slate-500">Loading item details…</main>;
  if (!listing) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-20 text-center">
        <PackageCheck size={36} className="mx-auto text-slate-300" />
        <h1 className="mt-4 text-2xl font-black text-slate-900">We couldn’t find this item</h1>
        <p className="mt-2 text-slate-500">{error || 'The listing may have been removed.'}</p>
        <Link to="/marketplace" className="mt-6 inline-flex rounded-xl bg-primary-700 px-5 py-3 font-bold text-white hover:bg-primary-800">Back to marketplace</Link>
      </main>
    );
  }

  const isOwner = user?.id === listing.owner_id;
  const images = listing.images || [];

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
        <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary-800"><ArrowLeft size={16} /> Back to marketplace</Link>
        {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <section>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-50 to-slate-200">
              {selectedImage ? (
                <img src={getAssetUrl(selectedImage)} alt={listing.title} className="h-[360px] w-full object-cover sm:h-[500px]" />
              ) : (
                <div className="flex h-[360px] items-center justify-center text-primary-300 sm:h-[500px]"><PackageCheck size={64} /></div>
              )}
              {listing.price === 0 && <span className="absolute left-5 top-5 rounded-full bg-primary-600 px-4 py-2 text-sm font-bold text-white shadow">Free to borrow</span>}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button key={image.id} type="button" onClick={() => setSelectedImage(image.image_url)} aria-label={`View photo ${index + 1}`} className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${selectedImage === image.image_url ? 'border-primary-600' : 'border-transparent'}`}>
                    <img src={getAssetUrl(image.image_url)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-700">Campus listing</p>
                <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">{listing.title}</h1>
              </div>
              <span className="shrink-0 rounded-2xl bg-primary-50 px-4 py-2 text-lg font-black text-primary-800">{listing.price === 0 ? 'Free' : `₹${listing.price}`}<small className="block text-center text-[10px] font-semibold uppercase tracking-wide text-primary-700">{listing.price === 0 ? 'borrow' : 'per day'}</small></span>
            </div>
            <p className="mt-5 whitespace-pre-line leading-7 text-slate-600">{listing.description}</p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-50 p-4"><span className="text-xs font-bold uppercase tracking-wide text-slate-400">Condition</span><p className="mt-1 font-bold capitalize text-slate-800">{listing.condition}</p></div>
              <div className="rounded-2xl bg-slate-50 p-4"><span className="text-xs font-bold uppercase tracking-wide text-slate-400">Deposit</span><p className="mt-1 font-bold text-slate-800">{listing.security_deposit ? `₹${listing.security_deposit}` : 'None'}</p></div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-100 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100 text-primary-800"><BadgeCheck size={20} /></span>
                <div><p className="font-bold text-slate-900">{listing.owner_name || `Student #${listing.owner_id}`}</p><p className="text-xs text-slate-500">ShareKaro student</p></div>
              </div>
              <span className="text-xs font-semibold text-primary-700"><ShieldCheck size={15} className="inline" /> Campus</span>
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-slate-600"><MapPin size={16} className="text-primary-700" /> {listing.hostel_block || 'Arrange pickup on campus'}</div>
            <p className="mt-2 flex items-center gap-2 text-xs text-slate-400"><CalendarDays size={14} /> Coordinate pickup and return directly with the owner.</p>

            <div className="mt-7 space-y-3">
              {isOwner ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  <Link to="/transactions" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-700 px-4 py-3 text-sm font-bold text-white hover:bg-primary-800">Manage requests</Link>
                  <button type="button" onClick={() => { setEditing((current) => !current); setConfirmRemove(false); }} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"><Pencil size={16} /> {editing ? 'Close editor' : 'Edit listing'}</button>
                  <button type="button" onClick={() => { setConfirmRemove(true); setEditing(false); }} className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-700 hover:bg-red-50"><Trash2 size={16} /> Remove</button>
                </div>
              ) : (
                <>
                  <label className="block text-sm font-semibold text-slate-700" htmlFor="expected-return">Expected return date and time</label>
                  <input id="expected-return" type="datetime-local" value={returnTime} onChange={(event) => setReturnTime(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" />
                  <button type="button" onClick={requestBorrow} disabled={submitting || !listing.is_available} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 py-4 font-bold text-white shadow-sm transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:bg-slate-300">
                    <PackageCheck size={18} /> {submitting ? 'Sending request…' : listing.is_available ? user ? 'Request to borrow' : 'Sign in to request' : 'Currently unavailable'}
                  </button>
                </>
              )}
              {!isOwner && (
                <button type="button" onClick={contactOwner} disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 font-bold text-slate-700 transition hover:border-primary-200 hover:bg-primary-50 disabled:opacity-60">
                  <MessageCircle size={17} /> {user ? 'Message the owner' : 'Sign in to message the owner'}
                </button>
              )}
            </div>
            {editing && isOwner && (
              <form onSubmit={saveListing} className="mt-6 space-y-4 rounded-2xl border border-primary-100 bg-primary-50/50 p-4">
                <h2 className="font-bold text-slate-900">Edit item details</h2>
                <label className="block text-sm font-semibold text-slate-700">Title<input required maxLength={255} value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-primary-500" /></label>
                <label className="block text-sm font-semibold text-slate-700">Description<textarea required rows={4} value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-primary-500" /></label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-slate-700">Price per day (₹)<input type="number" min="0" step="0.01" value={editForm.price} onChange={(event) => setEditForm({ ...editForm, price: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-primary-500" /></label>
                  <label className="block text-sm font-semibold text-slate-700">Refundable deposit (₹)<input type="number" min="0" step="0.01" value={editForm.securityDeposit} onChange={(event) => setEditForm({ ...editForm, securityDeposit: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-primary-500" /></label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-slate-700">Condition<input required value={editForm.condition} onChange={(event) => setEditForm({ ...editForm, condition: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-primary-500" /></label>
                  <label className="block text-sm font-semibold text-slate-700">Pickup location<input value={editForm.hostelBlock} onChange={(event) => setEditForm({ ...editForm, hostelBlock: event.target.value })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-primary-500" /></label>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={savingListing} className="inline-flex items-center gap-2 rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-800 disabled:opacity-60"><Save size={16} /> {savingListing ? 'Saving…' : 'Save changes'}</button>
                  <button type="button" onClick={() => setEditing(false)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"><X size={16} /> Cancel</button>
                </div>
              </form>
            )}
            {confirmRemove && isOwner && (
              <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-bold text-red-900">Remove this item from the marketplace?</p>
                <p className="mt-1 text-xs leading-5 text-red-800">It will no longer be publicly listed. Existing borrowing history will be kept.</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => void removeListing()} disabled={removingListing} className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-800 disabled:opacity-60">{removingListing ? 'Removing…' : 'Confirm removal'}</button>
                  <button type="button" onClick={() => setConfirmRemove(false)} disabled={removingListing} className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-bold text-red-800 hover:bg-red-100"><X size={16} /> Keep listing</button>
                </div>
              </div>
            )}
            <p className="mt-4 text-center text-xs leading-5 text-slate-400">No payments are processed in the app. Agree on the terms and meet safely on campus.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
