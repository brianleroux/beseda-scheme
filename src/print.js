import { isSymbol } from "./ast.js";

export function formatValue(value) {
  if (value === true) {
    return "#t";
  }

  if (value === false) {
    return "#f";
  }

  if (typeof value === "string") {
    return JSON.stringify(value);
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "#<number>";
  }

  if (isSymbol(value)) {
    return value.name;
  }

  if (Array.isArray(value)) {
    return `(${value.map((item) => formatValue(item)).join(" ")})`;
  }

  if (typeof value === "function" && value.builtinName) {
    return `<builtin ${value.builtinName}>`;
  }

  if (value && value.kind === "closure") {
    return `<closure ${value.name}>`;
  }

  if (value === undefined) {
    return "#<void>";
  }

  return String(value);
}
