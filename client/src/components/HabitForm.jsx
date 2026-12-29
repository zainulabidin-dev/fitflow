import { useState } from "react";
import { CATEGORIES, COLORS, ICONS } from "../lib/habits.js";

const EMPTY = { name: "", category: "Movement", targetPerWeek: 3, color: "cobalt", icon: "bolt" };

export default function HabitForm({ initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial ? { ...initial } : EMPTY);
  const [formError, setFormError] = useState("");
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  function handleSubmit(event) {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setFormError("Give the habit a name of at least 2 characters.");
      return;
    }
    onSubmit({ ...form, name: form.name.trim(), targetPerWeek: Number(form.targetPerWeek) });
  }

  return (
    <form className="habit-form" onSubmit={handleSubmit} aria-label={initial ? "Edit habit" : "Add a habit"}>
      <h3>{initial ? `Edit “${initial.name}”` : "Add a habit"}</h3>
      {formError && <p className="form-error" role="alert" id="habit-form-error">{formError}</p>}
      <label className="field">
        <span>Habit name</span>
        <input value={form.name} onChange={(e) => set("name", e.target.value)}
          placeholder="e.g. Morning run" maxLength={60} required aria-label="Habit name" aria-invalid={Boolean(formError)} aria-describedby={formError ? "habit-form-error" : undefined} autoFocus />
      </label>
      <div className="form-row">
        <label className="field field--grow">
          <span>Category</span>
          <select value={form.category} onChange={(e) => set("category", e.target.value)} aria-label="Habit category">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Target / week</span>
          <select value={form.targetPerWeek} onChange={(e) => set("targetPerWeek", e.target.value)} aria-label="Target times per week">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n}×</option>)}
          </select>
        </label>
      </div>
      <fieldset className="choice-group">
        <legend>Colour</legend>
        <div className="swatches">
          {COLORS.map((color) => (
            <label key={color.id} className={`swatch${form.color === color.id ? " swatch--active" : ""}`}>
              <input type="radio" name="color" value={color.id} checked={form.color === color.id}
                onChange={() => set("color", color.id)} aria-label={`${color.label} colour`} />
              <span style={{ background: color.hex }} aria-hidden="true" />
              {color.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="choice-group">
        <legend>Icon</legend>
        <div className="swatches">
          {ICONS.map((icon) => (
            <label key={icon.id} className={`swatch${form.icon === icon.id ? " swatch--active" : ""}`}>
              <input type="radio" name="icon" value={icon.id} checked={form.icon === icon.id}
                onChange={() => set("icon", icon.id)} aria-label={`${icon.label} icon`} />
              <span className="swatch-glyph" aria-hidden="true">{icon.glyph}</span>
              {icon.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form-actions">
        <button type="submit" className="primary-btn">{initial ? "Save changes" : "Add habit"}</button>
        <button type="button" className="ghost-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
