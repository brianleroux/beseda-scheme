export class LispSymbol {
  constructor(name) {
    this.name = name;
  }
}

export function sym(name) {
  return new LispSymbol(name);
}

export function isSymbol(value) {
  return value instanceof LispSymbol;
}
