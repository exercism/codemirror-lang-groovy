// These tests put the cursor at the `|` in a snippet of code and ask which
// labels the completion offers there.
import {groovy, groovyCompletion, localCompletionSource} from "../dist/index.js"
import {EditorState} from "@codemirror/state"
import {ensureSyntaxTree} from "@codemirror/language"
import {CompletionContext} from "@codemirror/autocomplete"
import assert from "assert"

function labels(source, code, explicit = false) {
  let pos = code.indexOf("|")
  let doc = code.slice(0, pos) + code.slice(pos + 1)
  let s = EditorState.create({doc, extensions: [groovy()]})
  // Under load the editor may stop parsing early, so finish the parse first.
  ensureSyntaxTree(s, doc.length, 5000)
  s = s.update({}).state
  let result = source(new CompletionContext(s, pos, explicit))
  return result ? result.options.map(o => o.label) : []
}

const local = (code, explicit = false) => labels(localCompletionSource, code, explicit)
const global = code => labels(groovyCompletion, code)

function includesAll(found, names) {
  for (let name of names) assert(found.includes(name), `${name} should be offered`)
}

describe("local completion", () => {
  it("offers a method's parameters inside it", () => {
    let found = local("def area(width, int height) {\n  wi|\n}")
    includesAll(found, ["width", "height", "area"])
  })

  it("does not offer a parameter outside its method", () => {
    let found = local("def area(width) { width }\ndef x = w|")
    assert(!found.includes("width"))
    includesAll(found, ["area", "x"])
  })

  it("offers a local below its declaration and not above it", () => {
    assert(local("def f() {\n  def total = 1\n  t|\n}").includes("total"))
    assert(!local("def f() {\n  t|\n  def total = 1\n}").includes("total"))
  })

  it("offers a class's fields, methods and constructor parameters in its body", () => {
    let code = "class Robot {\n  String name\n  Robot(String n) { n| }\n  def greet() { 'hi' }\n  static final int MAX = 3\n}"
    includesAll(local(code), ["name", "n", "greet", "MAX", "Robot"])
  })

  it("offers top level classes, methods and script variables anywhere", () => {
    let code = "def main() { h| }\ndef helper() { 1 }\nclass Shape {}\nenum Colour { RED }\ninterface Named {}\ntrait Greets {}\ntotal = 0"
    let found = local(code)
    includesAll(found, ["helper", "Shape", "Colour", "Named", "Greets", "main", "total"])
    assert(!found.includes("RED"))
  })

  it("offers enum constants inside the enum", () => {
    assert(local("enum Colour { RED, GREEN\n  def next() { R| } }").includes("RED"))
  })

  it("offers loop, catch, closure, lambda and destructured names in their bodies", () => {
    assert(local("def f() { for (item in xs) { i| } }").includes("item"))
    assert(local("def f() { for (int i = 0; i < 3; i++) { i| } }").includes("i"))
    assert(local("def f() { try { } catch (IOException error) { e| } }").includes("error"))
    assert(local("xs.each { word -> w| }").includes("word"))
    assert(local("def f = (a, b) -> a|").includes("b"))
    assert(local("def f() { def (a, b) = pair\n  a| }").includes("b"))
    assert(!local("def f() { for (item in xs) { }\n  i| }").includes("item"))
  })

  it("offers it in a closure without parameters", () => {
    assert(local("xs.collect { i| }").includes("it"))
    assert(!local("xs.collect { x -> i| }").includes("it"))
  })

  it("offers imported names", () => {
    let found = local("import static java.lang.Math.abs\nimport java.time.LocalDate\nimport java.util.List as L\ndef x = a|")
    includesAll(found, ["abs", "LocalDate", "L"])
  })

  it("completes a name after $ and inside ${} in a string", () => {
    assert(local('def f(name) { "Hello $na|" }').includes("name"))
    assert(local('def f(name) { "Hello ${na|}" }').includes("name"))
  })

  it("offers nothing in strings, comments or new names", () => {
    assert.deepEqual(local("def f(name) { 'na|' }"), [])
    assert.deepEqual(local("def f(name) { // na|\n}"), [])
    assert.deepEqual(local("def f(name) { /* na| */ }"), [])
    assert.deepEqual(local("def f(name) { def na| }"), [])
  })

  it("offers nothing after a dot", () => {
    assert.deepEqual(local("def f(name) { name.na| }"), [])
  })
})

describe("keyword and library completion", () => {
  it("offers keywords, snippets, types and global functions", () => {
    includesAll(global("de|"), ["def", "class", "if", "for", "String", "println", "BigInteger"])
  })

  it("offers only methods after a dot", () => {
    let found = global("xs.co|")
    includesAll(found, ["collect", "each", "findAll", "inject"])
    assert(!found.includes("class"))
    assert(!found.includes("println"))
    includesAll(global("xs.|"), ["collect"])
    includesAll(global("xs?.|"), ["collect"])
    includesAll(global("xs*.|"), ["toUpperCase"])
  })

  it("offers annotations after @", () => {
    let found = global("@Comp|\nclass A {}")
    includesAll(found, ["CompileStatic", "ToString"])
    assert(!found.includes("def"))
  })

  it("offers nothing in strings or comments", () => {
    assert.deepEqual(global("def s = 'de|'"), [])
    assert.deepEqual(global("// de|"), [])
    assert.deepEqual(global('def s = "a ${de|}"').includes("def"), true)
  })
})
