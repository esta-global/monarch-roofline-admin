import { useEffect, useRef, useState } from 'react';
import { imageSrc, uploadImage } from '../api';
import { confirmDialog } from './ConfirmDialog';
import Icon from './Icon';

// Text field 1 column leta hai, baaki sab (textarea, image, list, items) poori width
function isFullWidth(field) {
  return field.full || ['textarea', 'image', 'list', 'items'].includes(field.type);
}

function Label({ field, children }) {
  return (
    <label
      className={`flex flex-col gap-1.5 text-[13px] font-bold ${
        isFullWidth(field) ? 'sm:col-span-2' : ''
      }`}
    >
      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
        {field.label}
        {field.hint && (
          <span className="text-xs font-medium text-muted">{field.hint}</span>
        )}
      </span>
      {children}
    </label>
  );
}

// field.builtIn: kuch upload na ho to website ki apni wali file ka preview (ye value mein save nahi hota)
function ImageField({ field, value, onChange, compact }) {
  const preview = value ? imageSrc(value) : field.builtIn;
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef(null);

  async function handleFile(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    setIsUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (error) {
      confirmDialog({
        title: 'Image not uploaded',
        message: error.message,
        cancelLabel: null,
      });
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div
      className={`flex flex-col gap-1.5 text-[13px] font-bold ${
        isFullWidth(field) ? 'sm:col-span-2' : ''
      }`}
    >
      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
        {field.label}
        {field.hint && (
          <span className="text-xs font-medium text-muted">{field.hint}</span>
        )}
      </span>
      <button
        type="button"
        onClick={() => inputRef.current.click()}
        disabled={isUploading}
        className={`group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-dashed border-line bg-page p-0 ${
          compact
            ? 'aspect-video'
            : field.builtIn
              ? 'aspect-[40/27] sm:w-1/2'
              : 'aspect-16/6 sm:w-1/2'
        }`}
      >
        {preview && (
          <img
            src={preview}
            alt=""
            className={`size-full ${field.builtIn ? 'object-contain' : 'object-cover'}`}
          />
        )}
        {preview && !value && (
          <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 font-sans text-[11px] font-bold text-purple shadow">
            Built-in animation
          </span>
        )}
        <span
          className={`absolute inset-0 flex flex-col items-center justify-center gap-2 font-sans text-xs font-bold transition ${
            preview
              ? 'bg-purple-dark/60 text-white opacity-0 group-hover:opacity-100'
              : 'text-muted'
          } ${isUploading ? 'opacity-100' : ''}`}
        >
          <span className="grid size-9 place-items-center rounded-full bg-white text-purple shadow">
            <Icon name="upload" size={16} />
          </span>
          {isUploading ? 'Uploading...' : 'Click to upload image'}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFile}
        className="hidden"
      />
      <span className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => inputRef.current.click()}
          disabled={isUploading}
          className="chip border-purple/40 text-purple"
        >
          {preview ? 'Change image' : 'Upload image'}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="chip border-red-200 text-red-600"
          >
            {field.builtIn ? 'Use built-in animation' : 'Clear image'}
          </button>
        )}
      </span>
    </div>
  );
}

// Cards ki grid: add, delete aur aage/peeche kar sakte hain
function ItemsField({ field, value, onChange }) {
  const hasImage = field.fields.some((subField) => subField.type === 'image');
  const gridRef = useRef(null);
  const [justAdded, setJustAdded] = useState(false);

  // Naya item list ke aakhir mein aata hai: wahin le jao aur pehle field mein cursor rakho
  useEffect(() => {
    if (!justAdded) return;
    setJustAdded(false);
    const card = gridRef.current.lastElementChild;
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card
      ?.querySelector('input:not([type="file"]), textarea')
      ?.focus({ preventScroll: true });
  }, [justAdded]);

  function updateItem(index, name, newValue) {
    const items = [...value];
    items[index] = { ...items[index], [name]: newValue };
    onChange(items);
  }

  // direction: -1 = ek pehle, 1 = ek baad, ya kitni bhi jagah aage/peeche
  function moveItem(index, direction) {
    const items = [...value];
    const [item] = items.splice(index, 1);
    items.splice(index + direction, 0, item);
    onChange(items);
  }

  async function deleteItem(index) {
    // Pehla field aam taur par naam/title hota hai (photo ho to naam nahi dikhate)
    const [firstField] = field.fields;
    const name = firstField.type ? '' : value[index][firstField.name];
    const isConfirmed = await confirmDialog({
      title: name ? `Delete “${name}”?` : 'Delete this item?',
      message: 'It will be removed from the website when you save your changes.',
      icon: 'trash',
      confirmLabel: 'Delete',
    });
    if (!isConfirmed) return;
    onChange(value.filter((_, i) => i !== index));
  }

  function addItem() {
    const emptyItem = {};
    field.fields.forEach(
      (subField) =>
        (emptyItem[subField.name] = ['items', 'list'].includes(subField.type)
          ? []
          : ''),
    );
    onChange([...value, emptyItem]);
    setJustAdded(true);
  }

  return (
    <div className="flex flex-col gap-4 sm:col-span-2">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold tracking-[.06em] text-purple uppercase">
            {field.label}
          </span>
          <h3 className="m-0 text-base font-extrabold">
            {value.length} {value.length === 1 ? 'item' : 'items'}
          </h3>
        </div>
        <button
          type="button"
          onClick={addItem}
          className="button rounded-lg bg-purple px-4 py-2 text-xs text-white"
        >
          <Icon name="plus" size={14} />
          Add Item
        </button>
      </div>

      <div
        ref={gridRef}
        className={`grid gap-4 sm:grid-cols-2 ${hasImage || field.wide ? '' : 'xl:grid-cols-3'}`}
      >
        {value.map((item, index) => (
          <div
            key={item._id || index}
            className="relative flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 pt-11 shadow-sm"
          >
            <div className="absolute top-3 right-3 left-4 flex items-center gap-1.5">
              {/* Number par click karke item seedha kisi bhi jagah le ja sakte hain */}
              <select
                value={index}
                onChange={(event) =>
                  moveItem(index, Number(event.target.value) - index)
                }
                className="mr-auto cursor-pointer rounded-md border-0 bg-transparent p-0 font-sans text-xs font-extrabold text-muted hover:text-purple"
                aria-label="Position"
              >
                {value.map((_, position) => (
                  <option key={position} value={position}>
                    #{position + 1}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={index === 0}
                onClick={() => moveItem(index, -1)}
                className="icon-button size-6.5 rounded-full"
                aria-label="Move left"
              >
                <Icon name="left" size={13} />
              </button>
              <button
                type="button"
                disabled={index === value.length - 1}
                onClick={() => moveItem(index, 1)}
                className="icon-button size-6.5 rounded-full"
                aria-label="Move right"
              >
                <Icon name="right" size={13} />
              </button>
              <button
                type="button"
                onClick={() => deleteItem(index)}
                className="icon-button size-6.5 rounded-full text-red-500! hover:border-red-500!"
                aria-label="Delete"
              >
                <Icon name="close" size={13} />
              </button>
            </div>
            {field.fields.map((subField) => (
              <Field
                key={subField.name}
                field={{ ...subField, full: false }}
                value={item[subField.name]}
                compact
                onChange={(newValue) =>
                  updateItem(index, subField.name, newValue)
                }
              />
            ))}
          </div>
        ))}
      </div>

      {/* List ke neeche bhi, taake ek ke baad ek add karne ke liye upar na jana pade */}
      {value.length > 0 && (
        <button
          type="button"
          onClick={addItem}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-purple/40 bg-page px-4 py-3.5 font-sans text-[13px] font-bold text-purple transition hover:border-purple hover:bg-purple/5"
        >
          <Icon name="plus" size={15} />
          Add Item
        </button>
      )}
    </div>
  );
}

export default function Field({ field, value, onChange, compact = false }) {
  if (field.type === 'image') {
    return (
      <ImageField
        field={compact ? { ...field, full: false, type: '' } : field}
        value={value}
        onChange={onChange}
        compact={compact}
      />
    );
  }

  if (field.type === 'items') {
    return <ItemsField field={field} value={value || []} onChange={onChange} />;
  }

  // Card ke andar sab fields ek hi column mein
  const labelField = compact ? { ...field, full: false, type: '' } : field;

  if (field.type === 'list') {
    return (
      <Label field={{ ...labelField, hint: 'One item per line' }}>
        <textarea
          rows={5}
          className="input resize-y leading-relaxed"
          value={(value || []).join('\n')}
          onChange={(event) => onChange(event.target.value.split('\n'))}
        />
      </Label>
    );
  }

  if (field.type === 'textarea') {
    return (
      <Label field={labelField}>
        <textarea
          rows={compact ? 3 : 4}
          className="input resize-y leading-relaxed"
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
        />
      </Label>
    );
  }

  return (
    <Label field={labelField}>
      <input
        className="input"
        placeholder={field.placeholder || `Enter ${field.label.replace(/ \(.*\)$/, '').toLowerCase()}`}
        value={value || ''}
        onChange={(event) => onChange(event.target.value)}
      />
    </Label>
  );
}
