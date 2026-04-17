function isWhitespace(char) {
  return /\s/.test(char);
}

function isDelimiter(char) {
  return char === "(" || char === ")" || char === "'" || char === '"' || char === ";";
}

function readString(source, start) {
  let index = start + 1;
  let value = "";

  while (index < source.length) {
    const char = source[index];

    if (char === "\\") {
      const escaped = source[index + 1];

      if (escaped === undefined) {
        throw new SyntaxError("Unterminated string literal");
      }

      if (escaped === "n") {
        value += "\n";
      } else if (escaped === "t") {
        value += "\t";
      } else if (escaped === '"') {
        value += '"';
      } else if (escaped === "\\") {
        value += "\\";
      } else {
        value += escaped;
      }

      index += 2;
      continue;
    }

    if (char === '"') {
      return [{ type: "string", value }, index + 1];
    }

    value += char;
    index += 1;
  }

  throw new SyntaxError("Unterminated string literal");
}

function readAtom(source, start) {
  let index = start;

  while (
    index < source.length &&
    !isWhitespace(source[index]) &&
    !isDelimiter(source[index])
  ) {
    index += 1;
  }

  return [{ type: "atom", value: source.slice(start, index) }, index];
}

export function tokenize(source) {
  const tokens = [];
  let index = 0;

  while (index < source.length) {
    const char = source[index];

    if (isWhitespace(char)) {
      index += 1;
      continue;
    }

    if (char === ";") {
      while (index < source.length && source[index] !== "\n") {
        index += 1;
      }
      continue;
    }

    if (char === "(" || char === ")") {
      tokens.push({ type: "paren", value: char });
      index += 1;
      continue;
    }

    if (char === "'") {
      tokens.push({ type: "quote" });
      index += 1;
      continue;
    }

    if (char === '"') {
      const [token, nextIndex] = readString(source, index);
      tokens.push(token);
      index = nextIndex;
      continue;
    }

    const [token, nextIndex] = readAtom(source, index);
    tokens.push(token);
    index = nextIndex;
  }

  return tokens;
}
