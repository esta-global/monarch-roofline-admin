import { useEffect, useState } from 'react';
import { getEnquiries, SITE_URL } from '../api';
import Icon from './Icon';

// Dashboard par kitni latest enquiries dikhani hain
const LATEST_COUNT = 5;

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

function StatCard({ label, value, tone }) {
  return (
    <div className="card flex flex-col gap-1 px-6 py-5">
      <span className="text-xs font-extrabold tracking-[.08em] text-muted uppercase">
        {label}
      </span>
      <span className={`text-3xl font-extrabold ${tone}`}>{value}</span>
    </div>
  );
}

function LatestEnquiry({ enquiry }) {
  const isNew = enquiry.status !== 'contacted';

  return (
    <li className="flex flex-wrap items-start justify-between gap-4 border-t border-line px-6 py-4 first:border-t-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <strong className="text-[15px]">{enquiry.name}</strong>
          {enquiry.service && (
            <span className="rounded-lg bg-purple/10 px-2.5 py-0.5 text-xs font-bold text-purple">
              {enquiry.service}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {enquiry.phone && (
            <a
              href={`tel:${enquiry.phone.replace(/\s/g, '')}`}
              className="inline-flex items-center gap-1.5 text-ink no-underline hover:text-purple"
            >
              <Icon name="phone" size={13} className="text-muted" />
              {enquiry.phone}
            </a>
          )}
          <a
            href={`mailto:${enquiry.email}`}
            className="inline-flex items-center gap-1.5 text-ink no-underline hover:text-purple"
          >
            <Icon name="mail" size={13} className="text-muted" />
            {enquiry.email}
          </a>
        </div>
        {enquiry.message && (
          <p className="m-0 line-clamp-1 text-sm text-muted">
            {enquiry.message}
          </p>
        )}
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
            isNew
              ? 'bg-gold-light text-gold-dark'
              : 'bg-emerald-50 text-emerald-700'
          }`}
        >
          {isNew ? 'New' : 'Contacted'}
        </span>
        <span className="text-xs whitespace-nowrap text-muted">
          {formatDate(enquiry)}
        </span>
      </div>
    </li>
  );
}

export default function Dashboard({ onViewAll }) {
  const [enquiries, setEnquiries] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getEnquiries()
      .then(setEnquiries)
      .catch((error) => setError(error.message));
  }, []);

  const newCount =
    enquiries?.filter((item) => item.status !== 'contacted').length || 0;
  // API nayi enquiry pehle bhejta hai
  const latest = (enquiries || []).slice(0, LATEST_COUNT);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
      {/* Website ke hero jaisa welcome banner */}
      <div className="relative flex flex-col justify-center overflow-hidden rounded-[28px] px-7 py-9 shadow-[0_8px_30px_-12px_#2459b8] text-[#2459b8] sm:px-10 sm:py-12">
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div className="flex max-w-xl flex-col gap-3">
            <span className="text-sm font-bold text-gold">Home Page CMS</span>
            <h1 className="m-0 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
              Welcome back!
            </h1>
            <p className="m-0 text-[15px] leading-relaxed text-black/70">
              Website ke quote form se aayi latest enquiries neeche hain. Pages
              edit karne ke liye sidebar use karein.
            </p>
          </div>
          <a
            href={SITE_URL}
            target="_blank"
            className="button bg-gold text-purple-dark no-underline"
          >
            View website
            <Icon name="external" size={16} />
          </a>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard
          label="Total enquiries"
          value={enquiries ? enquiries.length : '–'}
          tone="text-ink"
        />
        <StatCard
          label="New"
          value={enquiries ? newCount : '–'}
          tone="text-gold-dark"
        />
        <StatCard
          label="Contacted"
          value={enquiries ? enquiries.length - newCount : '–'}
          tone="text-emerald-700"
        />
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="m-0 text-xs font-extrabold tracking-[.08em] text-gold-dark uppercase">
            Latest enquiries
          </h2>
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-sans text-sm font-bold text-purple hover:underline"
          >
            View all
            <Icon name="arrow" size={15} />
          </button>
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

        {enquiries && latest.length === 0 && (
          <div className="card grid place-items-center gap-2 px-6 py-14 text-center">
            <Icon name="mail" size={28} className="text-muted" />
            <strong>Abhi koi enquiry nahi aayi.</strong>
            <span className="text-sm text-muted">
              Website ke quote form se aayi enquiries yahan dikhengi.
            </span>
          </div>
        )}

        {latest.length > 0 && (
          <ul className="card m-0 list-none p-0">
            {latest.map((enquiry) => (
              <LatestEnquiry key={enquiry._id} enquiry={enquiry} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
