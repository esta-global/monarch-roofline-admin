import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';

let openDialog = null;

// Browser ke confirm() ki jagah. Promise deta hai: true = confirm, false = cancel / Esc / bahar click
//   if (!(await confirmDialog({ title: 'Delete this item?', confirmLabel: 'Delete' }))) return;
// cancelLabel: null ho to sirf ek button (alert jaisa)
export function confirmDialog(options) {
  return new Promise((resolve) => openDialog({ ...options, resolve }));
}

// main.jsx mein ek hi baar lagta hai
export default function ConfirmDialog() {
  const [options, setOptions] = useState(null);
  const ref = useRef(null);

  useEffect(() => {
    openDialog = setOptions;
  }, []);

  useEffect(() => {
    // showModal: focus andar rehta hai aur Esc se band hota hai
    if (options) ref.current.showModal();
  }, [options]);

  if (!options) return null;

  const {
    title,
    message,
    icon = 'alert',
    confirmLabel = 'OK',
    cancelLabel = 'Cancel',
    isDanger = true,
  } = options;

  function close(result) {
    options.resolve(result);
    setOptions(null);
  }

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        close(false);
      }}
      onMouseDown={(event) => {
        if (event.target === ref.current) close(false);
      }}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      className="confirm-dialog m-auto w-[calc(100%-32px)] max-w-sm rounded-3xl border-0 bg-white p-0 text-ink shadow-2xl"
    >
      <div className="flex flex-col items-center p-6 text-center">
        <span
          className={`grid size-12 place-items-center rounded-full ${
            isDanger ? 'bg-red-50 text-red-600' : 'bg-gold-light text-gold-dark'
          }`}
        >
          <Icon name={icon} size={22} />
        </span>
        <h2
          id="confirm-title"
          className="m-0 mt-4 max-w-full text-lg font-extrabold tracking-tight wrap-break-word"
        >
          {title}
        </h2>
        <p
          id="confirm-message"
          className="m-0 mt-1.5 text-sm leading-relaxed text-muted"
        >
          {message}
        </p>
        <div className="mt-6 flex w-full gap-3">
          {cancelLabel && (
            <button
              type="button"
              autoFocus
              onClick={() => close(false)}
              className="button flex-1 rounded-xl border border-line bg-white px-3 text-ink"
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => close(true)}
            className={`button flex-1 rounded-xl px-3 text-white ${
              isDanger ? 'bg-red-600' : 'bg-purple'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
