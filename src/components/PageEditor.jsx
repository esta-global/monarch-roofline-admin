import { useState } from 'react';
import { saveSection } from '../api';
import Field from './Field';
import { confirmDialog } from './ConfirmDialog';
import Icon from './Icon';

const tips = [
  'Keep headings short so cards look tidy on mobile.',
  'Use clear, sharp photos of a similar size.',
  'Keep descriptions to two or three lines so they are easy to read.',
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

// Har section ki values, key = section.key.
// Case study jaise sections "select" se bade object ka sirf ek hissa lete hain
function readValues(page, content) {
  return Object.fromEntries(
    page.sections.map((section) => [
      section.key,
      section.select ? section.select(content) : content[section.key],
    ]),
  );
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
  const [values, setValues] = useState(() => readValues(page, content));
  // Sirf badle hue sections save hote hain
  const [dirtyKeys, setDirtyKeys] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const label = page.title.toUpperCase();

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

  // Saare unsaved changes hatao, form mein wapas saved content
  async function discardChanges() {
    const isConfirmed = await confirmDialog({
      title: 'Discard changes?',
      message: 'This page will go back to the last saved version.',
      confirmLabel: 'Discard',
      cancelLabel: 'Keep editing',
    });
    if (!isConfirmed) return;
    setValues(readValues(page, content));
    setDirtyKeys([]);
    onDirtyChange(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (dirtyKeys.length === 0) return;
    setIsSaving(true);
    let homePage;
    try {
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
      if (homePage) {
        // API ne jo save kiya wahi form mein (jaise naam se bana Page URL, naye items ki _id)
        setValues(readValues(page, homePage));
        onSaved(homePage);
      }
      setDirtyKeys([]);
      onDirtyChange(false);
      showToast('success', 'Changes saved. They are now live on the website.');
    } catch (error) {
      // Error se pehle jo sections save ho gaye, unka naya content rakho (Discard isi par wapas jata hai)
      if (homePage) onSaved(homePage);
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

          {/* Save bar: sirf tab dikhta hai jab kuch save karna baaki ho, neeche chipka rehta hai */}
          {dirtyKeys.length > 0 && (
            <div className="slide-up sticky bottom-4 z-10 flex items-center gap-3 self-center rounded-full bg-ink py-1.5 pr-1.5 pl-4 text-white shadow-xl shadow-ink/30">
              <span className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
                <span className="size-2 rounded-full bg-gold" />
                Unsaved changes
              </span>
              <button
                type="button"
                onClick={discardChanges}
                disabled={isSaving}
                className="cursor-pointer rounded-full border-0 bg-transparent px-2 py-2 font-sans text-xs font-bold text-white/70 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="button rounded-full bg-purple px-4 py-2 text-xs text-white"
              >
                {isSaving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          )}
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
          className={`toast fixed right-6 z-50 flex items-center gap-3 rounded-2xl px-5 py-4 text-sm font-semibold text-white shadow-2xl ${
            // Error par save bar bhi dikhta hai, isliye message uske upar
            toast.type === 'success' ? 'bottom-6 bg-purple-dark' : 'bottom-20 bg-red-600'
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
