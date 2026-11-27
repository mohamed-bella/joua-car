"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

type DateRangeFieldProps = {
  start: string;
  end: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
};

type Picker = "start" | "end";

const weekdays = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];
const monthLabel = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });
const dateLabel = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toIso(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sameDay(first: Date, second: Date) {
  return toIso(first) === toIso(second);
}

function formatDate(value: string, fallback: string) {
  return value ? dateLabel.format(parseDate(value)) : fallback;
}

function calendarDays(month: Date) {
  const firstDay = startOfMonth(month);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, index) => new Date(firstDay.getFullYear(), firstDay.getMonth(), 1 - mondayOffset + index));
}

export function DateRangeField({ start, end, onStartChange, onEndChange }: DateRangeFieldProps) {
  const [open, setOpen] = useState<Picker | null>(null);
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()));
  const pickerRef = useRef<HTMLDivElement>(null);
  const today = useMemo(() => startOfDay(new Date()), []);
  const days = useMemo(() => calendarDays(visibleMonth), [visibleMonth]);

  useEffect(() => {
    if (!open) return;
    function closeOnOutside(event: PointerEvent) {
      if (!pickerRef.current?.contains(event.target as Node)) setOpen(null);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function openPicker(picker: Picker) {
    if (picker === "end" && !start) return;
    const selected = picker === "start" ? start : end;
    setVisibleMonth(startOfMonth(selected ? parseDate(selected) : today));
    setOpen(picker);
  }

  function selectDay(date: Date) {
    const value = toIso(date);
    if (open === "start") {
      onStartChange(value);
      if (end && parseDate(end) < date) onEndChange("");
      setVisibleMonth(startOfMonth(date));
      setOpen("end");
      return;
    }
    if (open === "end" && start && date >= parseDate(start)) {
      onEndChange(value);
      setVisibleMonth(startOfMonth(date));
      setOpen(null);
    }
  }

  function moveMonth(offset: number) {
    const minimumDate = open === "end" && start ? parseDate(start) : today;
    const nextMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1);
    if (nextMonth < startOfMonth(minimumDate)) return;
    setVisibleMonth(nextMonth);
  }

  const minimumDate = open === "end" && start ? parseDate(start) : today;
  const selectedStart = start ? parseDate(start) : null;
  const selectedEnd = end ? parseDate(end) : null;

  return (
    <div className="date-range-field" ref={pickerRef}>
      <label>
        <span><CalendarDays size={15} /> Départ</span>
        <button
          type="button"
          className={`date-picker-trigger${open === "start" ? " is-open" : ""}${start ? " has-value" : ""}`}
          aria-haspopup="dialog"
          aria-expanded={open === "start"}
          onClick={() => openPicker("start")}
        >
          <CalendarDays size={17} aria-hidden="true" />
          <span>{formatDate(start, "Choisir une date")}</span>
        </button>
      </label>
      <label>
        <span><CalendarDays size={15} /> Retour</span>
        <button
          type="button"
          className={`date-picker-trigger${open === "end" ? " is-open" : ""}${end ? " has-value" : ""}${!start ? " is-disabled" : ""}`}
          aria-haspopup="dialog"
          aria-expanded={open === "end"}
          disabled={!start}
          onClick={() => openPicker("end")}
        >
          <CalendarDays size={17} aria-hidden="true" />
          <span>{formatDate(end, start ? "Choisir une date" : "Après le départ")}</span>
        </button>
      </label>

      <input type="hidden" name="pickupDate" value={start} />
      <input type="hidden" name="returnDate" value={end} />

      {open && (
        <div className="date-picker-popover" role="dialog" aria-label={`Calendrier, ${open === "start" ? "date de départ" : "date de retour"}`}>
          <div className="calendar-header">
            <button type="button" className="calendar-nav" aria-label="Mois précédent" onClick={() => moveMonth(-1)}>
              <ChevronLeft size={17} />
            </button>
            <strong>{monthLabel.format(visibleMonth)}</strong>
            <button type="button" className="calendar-nav" aria-label="Mois suivant" onClick={() => moveMonth(1)}>
              <ChevronRight size={17} />
            </button>
          </div>
          <div className="calendar-weekdays" aria-hidden="true">
            {weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}
          </div>
          <div className="calendar-grid" role="grid">
            {days.map((date) => {
              const value = toIso(date);
              const outsideMonth = date.getMonth() !== visibleMonth.getMonth();
              const disabled = date < minimumDate;
              const isStart = selectedStart ? sameDay(date, selectedStart) : false;
              const isEnd = selectedEnd ? sameDay(date, selectedEnd) : false;
              const inRange = selectedStart && selectedEnd && date > selectedStart && date < selectedEnd;
              return (
                <button
                  type="button"
                  role="gridcell"
                  key={value}
                  className={`calendar-day${outsideMonth ? " is-outside" : ""}${disabled ? " is-disabled" : ""}${isStart ? " is-start" : ""}${isEnd ? " is-end" : ""}${inRange ? " is-in-range" : ""}${sameDay(date, today) ? " is-today" : ""}`}
                  disabled={disabled}
                  aria-label={dateLabel.format(date)}
                  aria-selected={isStart || isEnd}
                  onClick={() => selectDay(date)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
          <p className="calendar-hint">{open === "start" ? "Sélectionnez votre départ" : "Sélectionnez votre retour"}</p>
        </div>
      )}
    </div>
  );
}
