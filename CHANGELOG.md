## 1.0.1

The README is restructured. This release is the first published from GitHub Actions, with npm provenance.

## 1.0.0

This is Exercism's first release of the package, published as
`@exercism/codemirror-lang-groovy`. It adds completion of keywords, common
classes, Groovy JDK methods, snippets and the names in scope, and parses a few
more forms, such as `(a, b) = [b, a]` and `f()(x)`.

### New features

`groovy()` now has completion. `groovyCompletion` offers keywords, snippets,
common classes and global functions. After a `.`, `?.` or `*.` it offers only
the methods called on a value, and after `@` the common annotations.

`localCompletionSource` offers the names declared in the file, only where each
one is in scope. It also completes `$name` and `${...}` inside a string.

Snippets for methods, classes, enums, traits, `if`, loops, `switch`, `try`
and closures are exported as `snippets`.

### Bug fixes

`(a, b) = [b, a]` assigns to existing variables without `def`.

`f()(x)` and `list[0](x)` call the value returned by a call or an index.

`?.@` and `*.@` combine direct field access with safe navigation and spread.

## 0.1.2 (2026-11-07)

### Documentation

The README gives the WebJar coordinates, `org.webjars.npm:codemirror-lang-groovy`,
for Java and Grails applications, and describes how releases are made.

## 0.1.1 (2026-11-07)

### New features

First release: a Lezer grammar for Groovy, derived from `@lezer/java`, with
CodeMirror 6 language support (highlighting, indentation, folding, comment
tokens and bracket closing).
