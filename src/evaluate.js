import { isSymbol } from "./ast.js";
import { formatValue } from "./print.js";

function isTruthy(value) {
  return value !== false;
}

function makeClosure(params, body, env, name = "lambda") {
  return {
    kind: "closure",
    name,
    params,
    body,
    env,
  };
}

function ensureSymbol(node, context) {
  if (!isSymbol(node)) {
    throw new SyntaxError(`${context} expected a symbol`);
  }
}

function ensureList(node, context) {
  if (!Array.isArray(node)) {
    throw new SyntaxError(`${context} expected a list`);
  }
}

function evaluateSequence(expressions, env) {
  let result = [];

  for (const expression of expressions) {
    result = evaluate(expression, env);
  }

  return result;
}

function evaluateDefine(expressions, env) {
  const [target, ...body] = expressions;

  if (Array.isArray(target)) {
    const [nameNode, ...params] = target;
    ensureSymbol(nameNode, "define");

    if (body.length === 0) {
      throw new SyntaxError("define expected a function body");
    }

    params.forEach((param) => ensureSymbol(param, "define"));

    const closure = makeClosure(
      params.map((param) => param.name),
      body,
      env,
      nameNode.name,
    );

    env.define(nameNode.name, closure);
    return closure;
  }

  ensureSymbol(target, "define");

  if (body.length !== 1) {
    throw new SyntaxError("define expected a name and a single value expression");
  }

  const value = evaluate(body[0], env);
  env.define(target.name, value);
  return value;
}

function evaluateLambda(expressions, env) {
  const [paramsNode, ...body] = expressions;
  ensureList(paramsNode, "lambda");

  if (body.length === 0) {
    throw new SyntaxError("lambda expected at least one body expression");
  }

  paramsNode.forEach((param) => ensureSymbol(param, "lambda"));

  return makeClosure(
    paramsNode.map((param) => param.name),
    body,
    env,
  );
}

function evaluateIf(expressions, env) {
  const [condition, consequent, alternate = false] = expressions;

  if (condition === undefined || consequent === undefined) {
    throw new SyntaxError("if expected a condition, consequent, and optional alternate");
  }

  if (isTruthy(evaluate(condition, env))) {
    return evaluate(consequent, env);
  }

  return evaluate(alternate, env);
}

function evaluateSet(expressions, env) {
  const [nameNode, valueExpression] = expressions;
  ensureSymbol(nameNode, "set!");

  if (valueExpression === undefined || expressions.length !== 2) {
    throw new SyntaxError("set! expected a name and a value");
  }

  const value = evaluate(valueExpression, env);
  env.set(nameNode.name, value);
  return value;
}

function applyProcedure(procedure, args) {
  if (typeof procedure === "function" && procedure.builtinName) {
    return procedure(...args);
  }

  if (procedure?.kind === "closure") {
    const scope = procedure.env.extend(procedure.params, args);
    return evaluateSequence(procedure.body, scope);
  }

  throw new TypeError(`Cannot call ${formatValue(procedure)}`);
}

export function evaluate(node, env) {
  if (isSymbol(node)) {
    return env.lookup(node.name);
  }

  if (!Array.isArray(node)) {
    return node;
  }

  if (node.length === 0) {
    return [];
  }

  const [head, ...rest] = node;

  if (isSymbol(head)) {
    switch (head.name) {
      case "quote":
        if (rest.length !== 1) {
          throw new SyntaxError("quote expected exactly 1 argument");
        }
        return rest[0];
      case "if":
        return evaluateIf(rest, env);
      case "define":
        return evaluateDefine(rest, env);
      case "lambda":
        return evaluateLambda(rest, env);
      case "begin":
        return evaluateSequence(rest, env);
      case "set!":
        return evaluateSet(rest, env);
      default:
        break;
    }
  }

  const procedure = evaluate(head, env);
  const args = rest.map((expression) => evaluate(expression, env));
  return applyProcedure(procedure, args);
}

export function evaluateProgram(program, env) {
  return evaluateSequence(program, env);
}
