export class Environment {
  constructor(bindings = {}, parent = null) {
    this.bindings = new Map(Object.entries(bindings));
    this.parent = parent;
  }

  define(name, value) {
    this.bindings.set(name, value);
    return value;
  }

  lookup(name) {
    if (this.bindings.has(name)) {
      return this.bindings.get(name);
    }

    if (this.parent) {
      return this.parent.lookup(name);
    }

    throw new ReferenceError(`Undefined symbol: ${name}`);
  }

  set(name, value) {
    if (this.bindings.has(name)) {
      this.bindings.set(name, value);
      return value;
    }

    if (this.parent) {
      return this.parent.set(name, value);
    }

    throw new ReferenceError(`Cannot set undefined symbol: ${name}`);
  }

  extend(names, values) {
    if (names.length !== values.length) {
      throw new RangeError(
        `Expected ${names.length} arguments, received ${values.length}`,
      );
    }

    const scope = new Environment({}, this);

    for (let index = 0; index < names.length; index += 1) {
      scope.define(names[index], values[index]);
    }

    return scope;
  }
}
