"use client";

import DatePicker, { registerLocale } from "react-datepicker";
import { es } from "date-fns/locale/es";
import "react-datepicker/dist/react-datepicker.css";

registerLocale("es", es);

type DateInputProps = {
  // Valor canonico en formato ISO YYYY-MM-DD (o "" si vacio).
  value: string;
  onChange: (yyyymmdd: string) => void;
  className?: string;
  placeholder?: string;
  id?: string;
};

function isoToDate(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return isNaN(date.getTime()) ? null : date;
}

function dateToIso(d: Date | null): string {
  if (!d) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function DateInput({
  value,
  onChange,
  className = "",
  placeholder = "dd-MM-yyyy",
  id,
}: DateInputProps) {
  return (
    <DatePicker
      id={id}
      selected={isoToDate(value)}
      onChange={(date) => onChange(dateToIso(date))}
      dateFormat="dd-MM-yyyy"
      placeholderText={placeholder}
      locale="es"
      autoComplete="off"
      isClearable
      className={className}
      wrapperClassName="w-full"
    />
  );
}
