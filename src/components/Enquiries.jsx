import { useEffect, useState } from 'react';
import { deleteEnquiry, getEnquiries, updateEnquiryStatus } from '../api';
import { confirmDialog } from './ConfirmDialog';
import Icon from './Icon';

const filters = [
  ['all', 'All'],
  ['new', 'New'],
  ['contacted', 'Contacted'],
];

// "2 Nov 2026, 14:05". Purani enquiries mein createdAt nahi, to MongoDB id ke pehle 8 hex se time
function formatDate(enquiry) {
  const date =
    enquiry.createdAt || parseInt(enquiry._id.slice(0, 8), 16) * 1000;
  return new Date(date).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Table ki ek row. "Read more" se poora message neeche wali row mein khulta hai
function EnquiryRow({ enquiry, onStatus, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const isNew = enquiry.status !== 'contacted';
  const cell = 'border-t border-line px-4 py-3.5 align-top';
  // 2 line se lamba message hi "Read more" se khulta hai
  const isLong =
    enquiry.message?.length > 70 || enquiry.message?.includes('\n');

  return (
    <>
      <tr className={isNew ? 'bg-gold-light/30' : 'bg-white'}>
        <td className={`${cell} text-xs whitespace-nowrap text-muted`}>
          {formatDate(enquiry)}
          <span className="mt-1 block">from {enquiry.page || '/'}</span>
        </td>
        <td className={`${cell} font-bold whitespace-nowrap`}>{enquiry.name}</td>
        <td className={cell}>
          <div className="flex flex-col gap-1">
            {/* Purani enquiries (form theek hone se pehle ki) mein sirf naam aur email hai */}
            {enquiry.phone && (
              <a
                href={`tel:${enquiry.phone.replace(/\s/g, '')}`}
                className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap text-ink no-underline hover:text-purple"
              >
                <Icon name="phone" size={13} className="text-muted" />
                {enquiry.phone}
              </a>
            )}
            <a
              href={`mailto:${enquiry.email}`}
              className="inline-flex items-center gap-1.5 text-ink no-underline hover:text-purple"
            >
              <Icon name="mail" size={13} className="shrink-0 text-muted" />
              {enquiry.email}
            </a>
          </div>
        </td>
        <td className={cell}>
          {enquiry.service ? (
            <span className="inline-block rounded-lg bg-purple/10 px-2.5 py-1 text-xs font-bold whitespace-nowrap text-purple">
              {enquiry.service}
            </span>
          ) : (
            <span className="text-muted">–</span>
          )}
        </td>
        <td className={`${cell} min-w-48 max-w-72`}>
          {enquiry.message ? (
            <>
              <p className="m-0 line-clamp-2 leading-relaxed">{enquiry.message}</p>
              {isLong && (
                <button
                  type="button"
                  onClick={() => setIsOpen(!isOpen)}
                  className="mt-1 cursor-pointer border-0 bg-transparent p-0 font-sans text-xs font-bold text-purple hover:underline"
                  aria-expanded={isOpen}
                >
                  {isOpen ? 'Hide' : 'Read more'}
                </button>
              )}
            </>
          ) : (
            <span className="text-muted italic">No message</span>
          )}
          <span className="mt-1 block text-xs text-muted">
            Marketing: {enquiry.marketing ? 'Yes' : 'No'}
          </span>
        </td>
        <td className={cell}>
          <span
            className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
              isNew
                ? 'bg-gold-light text-gold-dark'
                : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {isNew ? 'New' : 'Contacted'}
          </span>
        </td>
        <td className={cell}>
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => onStatus(enquiry, isNew ? 'contacted' : 'new')}
              className={`icon-button size-8 ${isNew ? 'bg-purple! text-white!' : ''}`}
              aria-label={isNew ? 'Mark as contacted' : 'Mark as new'}
              title={isNew ? 'Mark as contacted' : 'Mark as new'}
            >
              <Icon name={isNew ? 'check' : 'back'} size={14} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(enquiry)}
              className="icon-button size-8 text-red-500! hover:border-red-500!"
              aria-label={`Delete enquiry from ${enquiry.name}`}
              title="Delete"
            >
              <Icon name="trash" size={14} />
            </button>
          </div>
        </td>
      </tr>
      {isOpen && (
        <tr className="bg-page">
          <td colSpan={columns.length} className="border-t border-line px-4 py-4">
            <p className="m-0 max-w-3xl text-sm leading-relaxed whitespace-pre-line">
              {enquiry.message}
            </p>
          </td>
        </tr>
      )}
    </>
  );
}

const columns = ['Date', 'Customer', 'Contact', 'Service', 'Message', 'Status', ''];

// Website ke "Get your free quote" form se aayi enquiries
export default function Enquiries() {
  const [enquiries, setEnquiries] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  function load() {
    setError('');
    getEnquiries()
      .then(setEnquiries)
      .catch((error) => setError(error.message));
  }

  useEffect(load, []);

  async function changeStatus(enquiry, status) {
    try {
      const updated = await updateEnquiryStatus(enquiry._id, status);
      setEnquiries(enquiries.map((item) => (item._id === updated._id ? updated : item)));
    } catch (error) {
      setError(error.message);
    }
  }

  async function remove(enquiry) {
    const isConfirmed = await confirmDialog({
      title: 'Delete this enquiry?',
      message: `The enquiry from ${enquiry.name} will be permanently deleted. This cannot be undone.`,
      icon: 'trash',
      confirmLabel: 'Delete',
    });
    if (!isConfirmed) return;
    try {
      await deleteEnquiry(enquiry._id);
      setEnquiries(enquiries.filter((item) => item._id !== enquiry._id));
    } catch (error) {
      setError(error.message);
    }
  }

  const counts = {
    all: enquiries?.length || 0,
    new: enquiries?.filter((item) => item.status !== 'contacted').length || 0,
    contacted: enquiries?.filter((item) => item.status === 'contacted').length || 0,
  };

  // Naam, email, phone ya service se dhoondo
  const query = search.trim().toLowerCase();
  const shown = (enquiries || []).filter((item) => {
    const status = item.status === 'contacted' ? 'contacted' : 'new';
    if (filter !== 'all' && status !== filter) return false;
    return [item.name, item.email, item.phone, item.service]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="m-0 text-2xl font-extrabold tracking-tight">Enquiries</h1>
          <p className="m-0 mt-1 text-sm text-muted">
            Enquiries sent through the quote forms on your website, newest first.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="button rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink"
        >
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-xl border border-line bg-white p-1">
          {filters.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`cursor-pointer rounded-lg border-0 px-3.5 py-2 font-sans text-[13px] font-bold transition ${
                filter === key
                  ? 'bg-purple text-white'
                  : 'bg-transparent text-muted hover:text-purple'
              }`}
            >
              {label} ({counts[key]})
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email, phone or service"
          aria-label="Search enquiries"
          className="input max-w-sm flex-1"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="m-0 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {error}
        </p>
      )}

      {!enquiries && !error && <p className="m-0 text-muted">Loading...</p>}

      {enquiries && shown.length === 0 && (
        <div className="card grid place-items-center gap-2 px-6 py-14 text-center">
          <Icon name="mail" size={28} className="text-muted" />
          <strong>
            {enquiries.length === 0 ? 'No enquiries yet.' : 'No enquiries found.'}
          </strong>
          <span className="text-sm text-muted">
            {enquiries.length === 0
              ? 'Enquiries from your website quote forms will appear here.'
              : 'Try a different filter or search.'}
          </span>
        </div>
      )}

      {shown.length > 0 && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-page">
                {columns.map((column) => (
                  <th
                    key={column || 'actions'}
                    scope="col"
                    className="px-4 py-3 text-[11px] font-extrabold tracking-[.06em] whitespace-nowrap text-muted uppercase"
                  >
                    {column || <span className="sr-only">Actions</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((enquiry) => (
                <EnquiryRow
                  key={enquiry._id}
                  enquiry={enquiry}
                  onStatus={changeStatus}
                  onDelete={remove}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
