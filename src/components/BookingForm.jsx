import { PROPERTIES } from '../lib/data.js';
import { addDays, MAX_GUESTS } from '../lib/booking.js';
import { Icon } from './Icon.jsx';

const GUEST_OPTIONS = Array.from({ length: MAX_GUESTS }, (_, i) => String(i + 1));

function Field({ id, label, error, children }) {
  return (
    <div className={`field field--${id}${error ? ' is-invalid' : ''}`}>
      <label htmlFor={`f-${id}`}>{label}</label>
      {children}
      {error && (
        <p className="field__error" id={`f-${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Controlled search form. Validation lives in lib/booking.js; this only renders values and messages. */
export function BookingForm({ values, errors, today, onChange, onSubmit, formRef }) {
  const a11y = (name) => ({
    id: `f-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `f-${name}-error` : undefined,
    onChange: (e) => onChange(name, e.target.value),
  });

  return (
    <form
      ref={formRef}
      id="book"
      className="booking"
      noValidate
      aria-label="Check availability"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Field id="property" label="Location" error={errors.property}>
        <select {...a11y('property')} value={values.property}>
          <option value="any">All locations</option>
          {PROPERTIES.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>
      <Field id="checkIn" label="Check-in" error={errors.checkIn}>
        <input type="date" {...a11y('checkIn')} value={values.checkIn} min={today || undefined} required />
      </Field>
      <Field id="checkOut" label="Check-out" error={errors.checkOut}>
        <input
          type="date"
          {...a11y('checkOut')}
          value={values.checkOut}
          min={values.checkIn ? addDays(values.checkIn, 1) : today || undefined}
          required
        />
      </Field>
      <Field id="guests" label="Guests" error={errors.guests}>
        <select {...a11y('guests')} value={values.guests}>
          {GUEST_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {n} {n === '1' ? 'guest' : 'guests'}
            </option>
          ))}
        </select>
      </Field>
      <button className="btn btn--cta booking__submit" type="submit">
        See live prices <Icon name="arrow" />
      </button>
    </form>
  );
}
