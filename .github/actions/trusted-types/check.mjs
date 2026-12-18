import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve } from "node:path";

const root = process.cwd();
const ts = createRequire(join(root, "package.json"))("typescript");
const directories = process.argv.slice(2);
const rawProperties = new Set(["innerHTML", "outerHTML", "srcdoc"]);
const rawMethods = new Set([
  "insertAdjacentHTML", "setHTMLUnsafe", "appendHTMLUnsafe", "prependHTMLUnsafe",
  "beforeHTMLUnsafe", "afterHTMLUnsafe", "replaceWithHTMLUnsafe", "createContextualFragment",
]);
let files = 0;
let violations = 0;

function memberName(node) {
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  if (ts.isElementAccessExpression(node) && ts.isStringLiteral(node.argumentExpression)) {
    return node.argumentExpression.text;
  }
  return "";
}

function checkFile(path) {
  files++;
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  function report(node, message) {
    const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
    const location = relative(root, path);
    violations++;
    if (process.env.GITHUB_ACTIONS === "true") {
      const escaped = location.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A")
        .replace(/:/g, "%3A").replace(/,/g, "%2C");
      console.error(`::error file=${escaped},line=${line + 1},col=${character + 1}::${message}`);
    } else {
      console.error(`${location}:${line + 1}:${character + 1} ${message}`);
    }
  }

  const clientComponent = source.statements.some(statement => ts.isExpressionStatement(statement)
    && ts.isStringLiteral(statement.expression) && statement.expression.text === "use client");

  function visit(node) {
    if (ts.isJsxAttribute(node) && node.name.getText(source) === "dangerouslySetInnerHTML"
      && (process.env.TRUSTED_TYPES_BROWSER_ONLY !== "false" || clientComponent)) {
      report(node, "Browser modules should render JSX elements instead of raw HTML props.");
    }
    if (ts.isBinaryExpression(node) && node.operatorToken.kind >= ts.SyntaxKind.FirstAssignment
        && node.operatorToken.kind <= ts.SyntaxKind.LastAssignment && rawProperties.has(memberName(node.left))) {
      report(node, "Use DOM construction, textContent or replaceChildren instead of writing raw HTML.");
    }
    if (ts.isCallExpression(node)) {
      const name = memberName(node.expression);
      const documentWrite = (name === "write" || name === "writeln")
        && ts.isPropertyAccessExpression(node.expression)
        && (node.expression.expression.getText(source) === "document"
          || memberName(node.expression.expression) === "document");
      if (documentWrite || rawMethods.has(name)) {
        report(node, "Avoid direct HTML injection in browser modules.");
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

function checkDirectory(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) checkDirectory(path);
    else if (entry.isFile() && /\.[cm]?[jt]sx?$/.test(entry.name) && !/\.d\.[cm]?ts$/.test(entry.name)) checkFile(path);
  }
}

for (const directory of directories) checkDirectory(resolve(root, directory));
if (!files) throw new Error("No application source files were checked.");
console.log(`Trusted Types checked ${files} source files with ${violations} violations.`);
if (violations) process.exitCode = 1;
