import {NodeWeakMap, IterMode} from "@lezer/common"
import {syntaxTree} from "@codemirror/language"
import {completeFromList, snippetCompletion as snip} from "@codemirror/autocomplete"

/// Snippets for the constructs a Groovy file is mostly made of.
export const snippets = [
  snip("def ${name}(${params}) {\n\t${}\n}", {label: "def", detail: "method", type: "keyword"}),
  snip("def ${name} = ${value}", {label: "def", detail: "variable", type: "keyword"}),
  snip("static ${def} ${name}(${params}) {\n\t${}\n}", {label: "static", detail: "method", type: "keyword"}),
  snip("class ${Name} {\n\t${}\n}", {label: "class", detail: "definition", type: "keyword"}),
  snip("enum ${Name} {\n\t${}\n}", {label: "enum", detail: "definition", type: "keyword"}),
  snip("interface ${Name} {\n\t${}\n}", {label: "interface", detail: "definition", type: "keyword"}),
  snip("trait ${Name} {\n\t${}\n}", {label: "trait", detail: "definition", type: "keyword"}),
  snip("if (${}) {\n\t${}\n}", {label: "if", detail: "block", type: "keyword"}),
  snip("if (${}) {\n\t${}\n} else {\n\t${}\n}", {label: "if", detail: "/ else block", type: "keyword"}),
  snip("for (${item} in ${items}) {\n\t${}\n}", {label: "for", detail: "in loop", type: "keyword"}),
  snip("for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}", {label: "for", detail: "counted loop", type: "keyword"}),
  snip("while (${}) {\n\t${}\n}", {label: "while", detail: "loop", type: "keyword"}),
  snip("switch (${value}) {\n\tcase ${match}:\n\t\t${}\n\t\tbreak\n\tdefault:\n\t\t${}\n}", {
    label: "switch", detail: "statement", type: "keyword"
  }),
  snip("try {\n\t${}\n} catch (${Exception} ${e}) {\n\t${}\n}", {label: "try", detail: "/ catch block", type: "keyword"}),
  snip("each { ${it} ->\n\t${}\n}", {label: "each", detail: "closure", type: "keyword"})
]

const keywords = (
  "abstract as assert break case catch class continue def default do else enum extends " +
  "false final finally for if implements import in instanceof interface native new null " +
  "package permits private protected public record return sealed static strictfp super " +
  "switch synchronized this throw throws trait transient true try var void volatile while yield " +
  "boolean byte char double float int long short"
).split(" ").map(label => ({label, type: "keyword"}))

// The classes a solution reaches for without importing anything.
const types = [
  "Object", "String", "Integer", "Long", "Short", "Byte", "Double", "Float",
  "BigInteger", "BigDecimal", "Boolean", "Character", "Number", "Math",
  "List", "ArrayList", "LinkedList", "Map", "HashMap", "LinkedHashMap",
  "TreeMap", "Set", "HashSet", "LinkedHashSet", "TreeSet", "Collection",
  "Collections", "Arrays", "Iterable", "Iterator", "Comparable", "Comparator",
  "Optional", "Range", "IntRange", "Closure", "StringBuilder", "System",
  "Random", "Date", "Pattern", "Matcher", "Exception", "RuntimeException",
  "IllegalArgumentException", "IllegalStateException", "ArithmeticException",
  "UnsupportedOperationException", "IndexOutOfBoundsException",
  "NullPointerException", "Throwable"
].map(label => ({label, type: "class"}))

// Functions called on their own, with nothing in front of them.
const globals = [
  "println", "print", "printf", "sprintf", "sleep", "with", "tap", "use",
  "evaluate", "getClass"
].map(label => ({label, type: "function"}))

// The AST transformations used most, offered after `@`.
const annotations = [
  "CompileStatic", "TypeChecked", "Canonical", "ToString", "EqualsAndHashCode",
  "TupleConstructor", "MapConstructor", "Immutable", "Memoized", "Field",
  "Lazy", "Singleton", "Sortable", "Override", "Deprecated", "PackageScope",
  "Newify", "AutoClone", "Builder", "Delegate", "InheritConstructors"
].map(label => ({label, type: "type"}))

// Methods called on a value, after `.`, `?.` or `*.`. Most come from the
// Groovy JDK, which adds them to Java's collections, strings and numbers.
const members = [
  "each", "eachWithIndex", "collect", "collectEntries", "collectMany", "find",
  "findAll", "findIndexOf", "findIndexValues", "findResult", "findResults",
  "inject", "sum", "max", "min", "count", "countBy", "groupBy", "split", "sort",
  "toSorted", "unique", "toUnique", "reverse", "join", "any", "every",
  "contains", "containsAll", "size", "isEmpty", "first", "last", "head", "tail",
  "init", "take", "takeWhile", "drop", "dropWhile", "flatten", "withIndex",
  "indexed", "collate", "transpose", "combinations", "permutations",
  "subsequences", "intersect", "disjoint", "plus", "minus", "multiply", "times",
  "upto", "downto", "step", "abs", "intdiv", "power", "mod", "toString",
  "toInteger", "toLong", "toBigInteger", "toBigDecimal", "toDouble", "toFloat",
  "toCharacter", "toList", "toSet", "toArray", "toCharArray", "chars",
  "toUpperCase", "toLowerCase", "capitalize", "uncapitalize", "trim", "strip",
  "tokenize", "replace", "replaceAll", "replaceFirst", "startsWith", "endsWith",
  "substring", "indexOf", "lastIndexOf", "charAt", "length", "padLeft",
  "padRight", "center", "isNumber", "isInteger", "isBlank", "isDigit",
  "isLetter", "isLetterOrDigit", "isWhitespace", "isUpperCase", "isLowerCase",
  "matches", "find", "eachLine", "readLines", "eachChar", "codePointAt",
  "keySet", "values", "entrySet", "key", "value", "get", "put", "putAll",
  "getOrDefault", "containsKey", "containsValue", "withDefault", "subMap",
  "add", "addAll", "remove", "removeAt", "removeAll", "removeIf", "clear",
  "push", "pop", "subList", "asImmutable", "asType", "equals", "hashCode",
  "compareTo", "call", "curry", "rcurry", "memoize", "trampoline", "stream"
].map(label => ({label, type: "method"}))

// Nothing is proposed inside these: a string's text and a comment are prose,
// and a name being declared is a new name.
const dontComplete = new Set([
  "StringLiteral", "GString", "SlashyString", "DollarSlashyString", "LineComment",
  "BlockComment", "Shebang", "Definition", "Label", "IntegerLiteral",
  "FloatingPointLiteral"
])

const memberOps = new Set([".", "?.", "*.", ".@", "?.@", "*.@", ".&", "::"])

// True when the cursor is in a string, a comment, a number or a new name.
// Inside `${...}` in a string, code is completed again.
function inProse(inner) {
  for (let pos = inner; pos; pos = pos.parent) {
    if (pos.name == "Interpolation") return false
    if (dontComplete.has(pos.name)) return true
  }
  return false
}

function isMember(inner) {
  let node = inner
  if (node.name == "Identifier" && node.parent && node.parent.name == "MethodName") node = node.parent
  if (memberOps.has(node.name)) return true
  if (node.name == "PropertyName" || node.name == "MethodName" || node.type.isError) {
    let before = node.prevSibling
    return !!before && memberOps.has(before.name)
  }
  return false
}

function isAnnotation(inner) {
  let parent = inner.parent
  return inner.name == "@" ||
    (inner.name == "Identifier" && !!parent && (parent.name == "MarkerAnnotation" || parent.name == "Annotation"))
}

const memberList = completeFromList(members)

// Right after the dot there is no word yet, so the list starts at the cursor.
function memberSource(context) {
  return memberList(context) || {from: context.pos, options: members, validFor: /^\w*$/}
}
const annotationSource = completeFromList(annotations)
const globalSource = completeFromList([...snippets, ...keywords, ...types, ...globals])

/// Completion for Groovy's keywords, snippets and the parts of the standard
/// library that are reached for most. After a `.` it offers only the methods
/// called on a value, and after `@` the common annotations.
export function groovyCompletion(context) {
  let inner = syntaxTree(context.state).resolveInner(context.pos, -1)
  if (inner.name == "InterpolatedVariable" || inProse(inner)) return null
  if (isMember(inner)) return memberSource(context)
  if (isAnnotation(inner)) return annotationSource(context)
  return globalSource(context)
}

// The nodes that open a scope. Names declared in one are visible inside it and
// nowhere else.
const ScopeNodes = new Set([
  "Program", "ClassDeclaration", "ClassBody", "TraitDeclaration",
  "InterfaceDeclaration", "InterfaceBody", "EnumDeclaration", "EnumBody",
  "RecordDeclaration", "RecordBody", "MethodDeclaration",
  "ConstructorDeclaration", "ConstructorBody", "CompactConstructorDeclaration",
  "Block", "Closure", "LambdaExpression", "ForStatement", "EnhancedForStatement",
  "CatchClause", "TryWithResourcesStatement"
])

// In these scopes a local is visible only below the place that declares it.
// In a script or a class body, methods and classes can be used before them.
const OrderedScopes = new Set(["Block", "Closure", "ConstructorBody"])

// The declarations that name something for the scope around them, even though
// they open a scope of their own.
const outwardNames = new Set([
  "ClassDeclaration", "TraitDeclaration", "InterfaceDeclaration",
  "EnumDeclaration", "RecordDeclaration", "MethodDeclaration"
])

function typeOfDefinition(def) {
  let parent = def.parent
  switch (parent && parent.name) {
    case "ClassDeclaration": case "TraitDeclaration": case "RecordDeclaration": return "class"
    case "InterfaceDeclaration": return "interface"
    case "EnumDeclaration": return "enum"
    case "EnumConstant": return "constant"
    case "TypeParameter": return "type"
    case "ImportDeclaration": return "namespace"
    case "MethodDeclaration": return parent.parent && parent.parent.name == "Program" ? "function" : "method"
    case "VariableDeclarator":
      return parent.parent && parent.parent.name == "FieldDeclaration" ? "property" : "variable"
  }
  return "variable"
}

const cache = new NodeWeakMap()

function getScope(doc, node) {
  let cached = cache.get(node)
  if (cached) return cached

  let locals = []
  let add = (def, type) => {
    locals.push({completion: {label: doc.sliceString(def.from, def.to), type}, from: def.from})
  }

  let top = true
  node.cursor(IterMode.IncludeAnonymous).iterate(child => {
    if (top) { top = false; return }
    if (ScopeNodes.has(child.name)) {
      let name = outwardNames.has(child.name) && child.node.getChild("Definition")
      if (name) add(name, typeOfDefinition(name))
      return false
    }
    if (child.name == "Definition") {
      add(child, typeOfDefinition(child.node))
      return false
    }
    // `import static java.lang.Math.abs` brings `abs` into the file, and
    // `import java.time.LocalDate` brings `LocalDate`.
    if (child.name == "ImportDeclaration") {
      let alias = child.node.getChild("Definition")
      let path = child.node.getChild("ScopedIdentifier")
      if (alias) add(alias, "namespace")
      else if (path && !child.node.getChild("Asterisk") && path.lastChild && path.lastChild.name == "Identifier")
        add(path.lastChild, child.node.getChild("static") ? "function" : "class")
      return false
    }
    // In a script, `total = 0` without `def` creates a variable.
    if (child.name == "ExpressionStatement" && node.name == "Program") {
      let assign = child.node.firstChild
      let target = assign && assign.name == "AssignmentExpression" ? assign.firstChild : null
      if (target && target.name == "Identifier") add(target, "variable")
      if (target && target.name == "AssignmentTargets")
        for (let id of target.getChildren("Identifier")) add(id, "variable")
      return undefined
    }
    // Large nodes keep their own cache, so a long file is walked once.
    if (!child.name && child.to - child.from > 8192) {
      for (let local of getScope(doc, child.node)) locals.push(local)
      return false
    }
    return undefined
  })

  // A closure that declares no parameters has one called `it`.
  if (node.name == "Closure" && !node.getChild("->"))
    locals.push({completion: {label: "it", type: "variable"}, from: node.from})

  cache.set(node, locals)
  return locals
}

const Identifier = /^[\w$\xa1-￿][\w$\d\xa1-￿]*$/

/// Completion for the names declared in the file. A name is offered where it
/// is in scope: a parameter inside its method or closure, a local below its
/// declaration, and a member anywhere in its class. Inside a string, it also
/// completes a `$name`.
export function localCompletionSource(context) {
  let inner = syntaxTree(context.state).resolveInner(context.pos, -1)
  let from = inner.from
  if (inner.name == "InterpolatedVariable") {
    if (context.state.sliceDoc(inner.from, inner.to).includes(".")) return null
    from = inner.from + 1
  } else {
    if (inProse(inner) || isMember(inner) || isAnnotation(inner)) return null
  }
  let word = context.state.sliceDoc(from, context.pos)
  let isWord = context.pos - from < 30 && Identifier.test(word)
  if (!isWord && !context.explicit) return null

  let at = isWord ? from : context.pos
  let seen = new Set()
  let options = []
  for (let pos = inner; pos; pos = pos.parent) {
    if (!ScopeNodes.has(pos.name)) continue
    let ordered = OrderedScopes.has(pos.name)
    for (let local of getScope(context.state.doc, pos)) {
      if (ordered && local.from >= at) continue
      if (seen.has(local.completion.label)) continue
      seen.add(local.completion.label)
      options.push(local.completion)
    }
  }
  return {options, from: at, validFor: Identifier}
}
