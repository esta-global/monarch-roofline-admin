import { useEffect, useState } from 'react';
import { getEnquiries, updateEnquiryStatus } from '../api';
import Icon from './Icon';

// Dashboard par kitni latest enquiries dikhani hain
const LATEST_COUNT = 5;
const DAY = 24 * 60 * 60 * 1000;

const isNew = (enquiry) => enquiry.status !== 'contacted';

// Purani enquiries mein createdAt nahi, to MongoDB id ke pehle 8 hex se time
function getDate(enquiry) {
  return new Date(
    enquiry.createdAt || parseInt(enquiry._id.slice(0, 8), 16) * 1000,
  );
}

// "Today, 14:05", "Yesterday, 09:30" ya "2 Nov 2026, 14:05"
function formatDate(date) {
  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const day = date.toDateString();
  if (day === new Date().toDateString()) return `Today, ${time}`;
  if (day === new Date(Date.now() - DAY).toDateString()) {
    return `Yesterday, ${time}`;
  }
  const label = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return `${label}, ${time}`;
}

function StatCard({ icon, label, value, tone }) {
  return (
    <div className="card flex items-center gap-4 rounded-2xl p-4 sm:p-5">
      <span
        className={`hidden size-11 shrink-0 place-items-center rounded-xl sm:grid ${tone}`}
      >
        <Icon name={icon} size={20} />
      </span>
      <div className="min-w-0">
        <strong className="block text-2xl leading-tight font-extrabold">
          {value}
        </strong>
        <span className="text-[13px] font-semibold text-muted">{label}</span>
      </div>
    </div>
  );
}

function LatestEnquiry({ enquiry, onContacted }) {
  const contactLink =
    'inline-flex min-w-0 items-center gap-1.5 text-ink no-underline hover:text-purple';

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line px-5 py-4">
      <span
        className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-extrabold uppercase ${
          isNew(enquiry) ? 'bg-gold-light text-gold-dark' : 'bg-page text-muted'
        }`}
        aria-hidden="true"
      >
        {enquiry.name.charAt(0)}
      </span>

      <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <strong className="text-[15px]">{enquiry.name}</strong>
          {enquiry.service && (
            <span className="rounded-md bg-purple/10 px-2 py-0.5 text-xs font-bold text-purple">
              {enquiry.service}
            </span>
          )}
          <span className="text-xs text-muted">
            {formatDate(getDate(enquiry))}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {enquiry.phone && (
            <a
              href={`tel:${enquiry.phone.replace(/\s/g, '')}`}
              className={contactLink}
            >
              <Icon name="phone" size={13} className="shrink-0 text-muted" />
              {enquiry.phone}
            </a>
          )}
          <a href={`mailto:${enquiry.email}`} className={contactLink}>
            <Icon name="mail" size={13} className="shrink-0 text-muted" />
            <span className="truncate">{enquiry.email}</span>
          </a>
        </div>
        {enquiry.message && (
          <p className="m-0 line-clamp-1 text-sm text-muted">
            {enquiry.message}
          </p>
        )}
      </div>

      {isNew(enquiry) ? (
        <button
          type="button"
          onClick={() => onContacted(enquiry)}
          className="chip border-line text-purple"
        >
          Mark as contacted
        </button>
      ) : (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
          <Icon name="check" size={14} />
          Contacted
        </span>
      )}
    </li>
  );
}

// "1 service", "6 services"
const count = (items, word) =>
  `${items.length} ${word}${items.length === 1 ? '' : 's'}`;

export default function Dashboard({ content, onNavigate }) {
  const [enquiries, setEnquiries] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getEnquiries()
      .then(setEnquiries)
      .catch((error) => setError(error.message));
  }, []);

  async function markContacted(enquiry) {
    setError('');
    try {
      const updated = await updateEnquiryStatus(enquiry._id, 'contacted');
      setEnquiries((items) =>
        items.map((item) => (item._id === updated._id ? updated : item)),
      );
    } catch (error) {
      setError(error.message);
    }
  }

  const all = enquiries || [];
  const newCount = all.filter(isNew).length;
  const weekCount = all.filter(
    (item) => Date.now() - getDate(item) < 7 * DAY,
  ).length;
  // API nayi enquiry pehle bhejta hai
  const latest = all.slice(0, LATEST_COUNT);
  const stat = (value) => (enquiries ? value : '–');

  let summary = 'Your website enquiries and content in one place.';
  if (newCount > 0) {
    summary = `You have ${newCount} new ${newCount === 1 ? 'enquiry' : 'enquiries'} to follow up.`;
  } else if (all.length > 0) {
    summary = 'You’re all caught up. There are no new enquiries.';
  }

  const shortcuts = [
    ['home', 'home', 'Home page', 'Banner, about and reviews'],
    ['serviceList', 'grid', 'Services', count(content.serviceList.items, 'service')],
    ['caseStudies', 'folder', 'Case studies', count(content.caseStudies.items, 'project')],
    ['serviceAreas', 'pin', 'Service areas', count(content.areasContent.items, 'area')],
    ['faqPage', 'quote', 'FAQs', count(content.faqPageContent.items, 'question')],
    ['settings', 'phone', 'Contact details', content.settings.phone],
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div>
        <h1 className="m-0 text-2xl font-extrabold tracking-tight">Dashboard</h1>
        <p className="m-0 mt-1 text-sm text-muted">{summary}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          icon="mail"
          label="New enquiries"
          value={stat(newCount)}
          tone="bg-gold-light text-gold-dark"
        />
        <StatCard
          icon="up"
          label="Last 7 days"
          value={stat(weekCount)}
          tone="bg-purple/10 text-purple"
        />
        <StatCard
          icon="check"
          label="Contacted"
          value={stat(all.length - newCount)}
          tone="bg-emerald-50 text-emerald-700"
        />
        <StatCard
          icon="folder"
          label="Total enquiries"
          value={stat(all.length)}
          tone="bg-page text-muted"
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

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="card overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between gap-4 px-5 py-4">
            <h2 className="m-0 text-base font-extrabold">Latest enquiries</h2>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-sans text-sm font-bold text-purple hover:underline"
            >
              View all
              <Icon name="arrow" size={15} />
            </button>
          </div>

          {!enquiries && !error && (
            <p className="m-0 border-t border-line px-5 py-8 text-sm text-muted">
              Loading...
            </p>
          )}

          {enquiries && latest.length === 0 && (
            <div className="grid place-items-center gap-2 border-t border-line px-6 py-12 text-center">
              <Icon name="mail" size={28} className="text-muted" />
              <strong>No enquiries yet</strong>
              <span className="text-sm text-muted">
                Enquiries from your website quote forms will appear here.
              </span>
            </div>
          )}

          {latest.length > 0 && (
            <ul className="m-0 list-none p-0">
              {latest.map((enquiry) => (
                <LatestEnquiry
                  key={enquiry._id}
                  enquiry={enquiry}
                  onContacted={markContacted}
                />
              ))}
            </ul>
          )}
        </section>

        <section className="card rounded-2xl p-2">
          <h2 className="m-0 px-3 pt-2 pb-2 text-base font-extrabold">
            Edit your website
          </h2>
          <div className="grid sm:grid-cols-2 xl:grid-cols-1">
            {shortcuts.map(([view, icon, title, detail]) => (
              <button
                key={view}
                type="button"
                onClick={() => onNavigate(view)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-3 py-2.5 text-left font-sans text-ink transition hover:bg-page"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-purple/10 text-purple">
                  <Icon name={icon} size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-sm">{title}</strong>
                  <span className="block truncate text-xs text-muted">
                    {detail}
                  </span>
                </span>
                <Icon name="right" size={15} className="shrink-0 text-muted" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
