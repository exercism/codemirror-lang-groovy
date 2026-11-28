import {LRParser} from "@lezer/lr"
import {LRLanguage, LanguageSupport} from "@codemirror/language"
import {Completion, CompletionSource} from "@codemirror/autocomplete"

/**
The Lezer parser for Groovy. It can be used without CodeMirror.
*/
export declare const parser: LRParser

/**
A language provider based on the Lezer Groovy parser, extended with
highlighting, indentation and folding information.
*/
export declare const groovyLanguage: LRLanguage

/**
Completion for Groovy's keywords, snippets and the parts of the standard
library that are reached for most. After a `.` it offers only the methods
called on a value, and after `@` the common annotations.
*/
export declare const groovyCompletion: CompletionSource

/**
Completion for the names declared in the file, offered where they are in
scope.
*/
export declare const localCompletionSource: CompletionSource

/**
Snippets for the common Groovy constructs.
*/
export declare const snippets: readonly Completion[]

/**
Groovy language support, with completion for keywords, snippets, the common
parts of the standard library and the names declared in the file.
*/
export declare function groovy(): LanguageSupport
