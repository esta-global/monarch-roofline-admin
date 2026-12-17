import { useState } from 'react';
import { saveSection } from '../api';
import Field from './Field';
import Icon from './Icon';

const tips = [
  'Headings chhoti rakhein taake mobile par cards saaf dikhein.',
  'Service aur project photos saaf, sharp aur ek jaise size ki rakhein.',
  'Description 2-3 lines mein rakhein taake section aasani se padha jaye.',
];

// "list" fields mein khali lines save nahi karni
function removeEmptyLines(fields, values) {
  const cleaned = { ...values };
  fields.forEach((field) => {
    if (field.type === 'list') {
      cleaned[field.name] = (values[field.name] || []).filter((line) =>
        line.trim(),
      );
    }
  });
  return cleaned;
}

// Ek section ka card: "HOMEPAGE / Hero Banner" heading aur uske fields
function SectionCard({ section, label, values, onChange }) {
  return (
    <section
      id={`section-${section.key}`}
      className="card scroll-mt-24 flex flex-col gap-5 p-5 sm:p-6"
    >
      <div className="border-b border-line pb-4">
        <span className="text-[11px] font-extrabold tracking-[.06em] text-muted uppercase">
          {label}
        </span>
        <h2 className="m-0 text-base font-extrabold">{section.title}</h2>
        {section.description && (
          <p className="m-0 mt-1 text-sm text-muted">{section.description}</p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {section.fields.map((field) => (
          <Field
            key={field.name}
            field={field}
            value={values[field.name]}
            onChange={(value) => onChange(field.name, value)}
          />
        ))}
      </div>
    </section>
  );
}

export default function PageEditor({
  page,
  content,
  onSaved,
  onDirtyChange,
  onBack,
}) {
  // Har section ki values, key = section.key.
  // Case study jaise sections "select" se bade object ka sirf ek hissa lete hain
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      page.sections.map((section) => [
        section.key,
        section.select ? section.select(content) : content[section.key],
      ]),
    ),
  );
  // Sirf badle hue sections save hote hain
  const [dirtyKeys, setDirtyKeys] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const label = page.title.replace(' ', '').toUpperCase();

  function changeValue(sectionKey, name, value) {
    setValues({
      ...values,
      [sectionKey]: { ...values[sectionKey], [name]: value },
    });
    if (!dirtyKeys.includes(sectionKey)) {
      setDirtyKeys([...dirtyKeys, sectionKey]);
      onDirtyChange(true);
    }
  }

  function showToast(type, message) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSaving(true);
    try {
      let homePage;
      // Har save ke baad naya data, taake ek hi project ke 2 sections ek dusre ko na mitayein
      let latest = content;
      for (const key of dirtyKeys) {
        const section = page.sections.find((section) => section.key === key);
        const cleaned = removeEmptyLines(section.fields, values[key]);
        homePage = await saveSection(
          section.saveAs || key,
          section.merge ? section.merge(latest, cleaned) : cleaned,
        );
        latest = homePage;
      }
      if (homePage) onSaved(homePage);
      setDirtyKeys([]);
      onDirtyChange(false);
      showToast('success', 'Changes saved! Website par live hain.');
    } catch (error) {
      showToast('error', error.message);
    } finally {
      setIsSaving(false);
    }
  }

  function scrollToSection(key) {
    document
      .getElementById(`section-${key}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-7xl">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-sans text-[11px] font-extrabold tracking-[.06em] text-muted uppercase hover:text-purple"
          >
            <Icon name="back" size={14} />
            Dashboard
          </button>
          <h1 className="m-0 mt-1 text-2xl font-extrabold tracking-tight">
            {page.title}
          </h1>
          <p className="m-0 mt-1 text-sm text-muted">{page.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            Live content
          </span>
          {dirtyKeys.length > 0 ? (
            <span className="rounded-full border border-gold/50 bg-gold-light px-3 py-1.5 text-xs font-bold text-gold-dark">
              Unsaved changes
            </span>
          ) : (
            <span className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-bold text-purple">
              Media library connected
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex min-w-0 flex-col gap-6">
          {page.sections.map((section) => (
            <SectionCard
              key={section.key}
              section={section}
              label={label}
              values={values[section.key]}
              onChange={(name, value) => changeValue(section.key, name, value)}
            />
          ))}

          {/* Save bar, scroll karte waqt neeche chipka rehta hai */}
          <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink px-5 py-4 text-white shadow-2xl shadow-ink/30">
            <div>
              <strong className="block text-sm">{page.title}</strong>
              <span className="text-xs text-white/70">
                {dirtyKeys.length > 0
                  ? `${dirtyKeys.length} section(s) mein changes save hone baaki hain.`
                  : `${page.title} ke sections save karein.`}
              </span>
            </div>
            <button
              type="submit"
              disabled={isSaving || dirtyKeys.length === 0}
              className="button rounded-xl bg-purple px-6 text-white shadow-lg shadow-purple/40"
            >
              {isSaving ? 'Saving...' : 'Update Details'}
            </button>
          </div>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-22">
          <div className="card p-5">
            <span className="text-[11px] font-extrabold tracking-[.06em] text-gold-dark uppercase">
              Overview
            </span>
            <h3 className="m-0 mb-3 text-base font-extrabold">Page sections</h3>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {page.sections.map((section) => {
                const isDirty = dirtyKeys.includes(section.key);
                return (
                  <li key={section.key}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(section.key)}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-1 py-1.5 text-left font-sans text-[13px] font-semibold text-ink hover:text-purple"
                    >
                      <span
                        className={`grid size-4.5 shrink-0 place-items-center rounded-full ${
                          isDirty
                            ? 'bg-gold-light text-gold-dark'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}
                      >
                        <Icon name={isDirty ? 'dot' : 'check'} size={11} />
                      </span>
                      {section.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card p-5">
            <span className="text-[11px] font-extrabold tracking-[.06em] text-gold-dark uppercase">
              Quick tips
            </span>
            <div className="mt-3 flex flex-col gap-2.5">
              {tips.map((tip) => (
                <p
                  key={tip}
                  className="m-0 rounded-xl border border-line bg-page px-3.5 py-3 text-xs leading-relaxed font-semibold text-muted"
                >
                  {tip}
                </p>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {toast && (
        <div
          role="status"
          className={`toast fixed right-6 bottom-6 z-50 flex items-center gap-3 rounded-2xl px-5 py-4 text-sm font-semibold text-white shadow-2xl ${
            toast.type === 'success' ? 'bg-purple-dark' : 'bg-red-600'
          }`}
        >
          <span
            className={`grid size-7 place-items-center rounded-full ${
              toast.type === 'success' ? 'bg-gold text-purple-dark' : 'bg-white/20'
            }`}
          >
            <Icon name={toast.type === 'success' ? 'check' : 'alert'} size={15} />
          </span>
          {toast.message}
        </div>
      )}
    </form>
  );
}
