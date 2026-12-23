<div align="center">

# tree-sitter-pike

**A fast, error-tolerant [Pike](https://pike.lysator.liu.se/) parser** for editors, code search and refactoring tools, built with [tree-sitter](https://tree-sitter.github.io/).

[![Release](https://img.shields.io/github/v/release/TheSmuks/tree-sitter-pike?label=release&color=0066b8)](https://github.com/TheSmuks/tree-sitter-pike/releases/latest)
[![CI](https://github.com/TheSmuks/tree-sitter-pike/actions/workflows/ci.yml/badge.svg)](https://github.com/TheSmuks/tree-sitter-pike/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](https://github.com/TheSmuks/tree-sitter-pike/blob/main/LICENSE)

[Install](#install) · [Quick start](#quick-start) · [Code search](#search-and-rewrite-pike-code) · [Node types](#node-types) · [Contributing](./CONTRIBUTING.md)

</div>

---

## What it gives you

- **It parses real Pike.** All 624 `.pike` and `.pmod` files installed with Pike 8.0.1116 parse without an error.
- **It keeps going when code is broken.** You get a usable tree for a file that is still being typed.
- **It understands the preprocessor.** `#define` bodies and `#if` blocks that split an expression have their own nodes.
- **It is ready to use.** Each release has a prebuilt WebAssembly file, and the repository has bindings for C, Go, Node.js, Python, Rust and Swift.

It powers the [Pike Language Server](https://github.com/TheSmuks/pike-language-server) and [pike-fmt](https://github.com/TheSmuks/pike-fmt).

## Install

Pick what fits your project. The grammar is distributed through GitHub, not through npm, crates.io or PyPI.

**JavaScript, with WebAssembly**

```bash
npm install web-tree-sitter@0.26.8
curl -LO https://github.com/TheSmuks/tree-sitter-pike/releases/latest/download/tree-sitter-pike.wasm
```

**Rust**, in `Cargo.toml`

```toml
[dependencies]
tree-sitter = "0.26"
tree-sitter-pike = { git = "https://github.com/TheSmuks/tree-sitter-pike", tag = "v1.5.1" }
```

**Python**

```bash
pip install tree-sitter "git+https://github.com/TheSmuks/tree-sitter-pike@v1.5.1"
```

**Helix** — the [Helix guide](https://github.com/TheSmuks/pike-language-server/blob/main/docs/helix-installation.md) sets up highlighting together with the language server.

## Quick start

With the two JavaScript downloads above, save this as `parse.mjs` and run `node parse.mjs`:

```js
import { Parser, Language } from "web-tree-sitter";

await Parser.init();
const parser = new Parser();
parser.setLanguage(await Language.load("tree-sitter-pike.wasm"));

const tree = parser.parse("int main() { return 0; }");
console.log(tree.rootNode.toString());
```

It prints the syntax tree, starting with `(program (declaration (function_decl …`.

<details>
<summary><strong>The same in Rust and Python</strong></summary>

```rust
fn main() {
    let mut parser = tree_sitter::Parser::new();
    parser.set_language(&tree_sitter_pike::LANGUAGE.into()).unwrap();
    let tree = parser.parse("int main() { return 0; }", None).unwrap();
    println!("{}", tree.root_node());
}
```

```python
import tree_sitter_pike
from tree_sitter import Language, Parser

parser = Parser(Language(tree_sitter_pike.language()))
print(parser.parse(b"int main() { return 0; }").root_node)
```

</details>

## Search and rewrite Pike code

[ast-grep](https://ast-grep.github.io/) finds code by its structure instead of its text. In a clone of this repository, with the development tools installed (see [Development](#development)), build the parser library once:

```bash
bunx tree-sitter build --output pike.so
```

Then search, or preview a rewrite:

```bash
bunx ast-grep run -c sgconfig.yml -l pike -p 'inherit $X;' examples/
bunx ast-grep run -c sgconfig.yml -l pike -p 'if ($COND) { $$$BODY }' examples/
bunx ast-grep run -c sgconfig.yml -l pike -p 'inherit $X;' --rewrite 'inherit $X;  // kept' examples/adt_struct.pike
```

You can also keep patterns as rules. [`rules/example.yml`](./rules/example.yml) is a sample; run it with `bunx ast-grep scan -c sgconfig.yml examples/`.

## Editor queries

[`queries/`](./queries) has queries for highlighting, folding, indentation, injections, local scopes and tags.

## Node types

The full list is in [`src/node-types.json`](./src/node-types.json). The ones you will meet first:

| Group | Nodes |
|---|---|
| Declarations | `function_decl`, `variable_decl`, `class_decl`, `enum_decl`, `constant_decl`, `typedef_decl`, `import_decl`, `inherit_decl` |
| Statements | `if_statement`, `for_statement`, `foreach_statement`, `while_statement`, `switch_statement`, `return_statement` |
| Expressions | `comma_expr` down to `primary_expr`, plus `lambda_expr`, `catch_expr`, `sscanf_expr`, `cast_expr` |
| Types | `type`, `basic_type`, `id_type` |
| Preprocessor and macros | `preproc_define`, `preproc_conditional_expr`, `macro_invocation` |

The parser accepts some code that Pike itself rejects, such as a `break` outside a loop. It describes structure; checking is the compiler's job.

## Development

The grammar is written in `grammar.ts`, with an external scanner for `#"..."` strings in `src/scanner.c`. You need [Bun](https://bun.sh/).

```bash
bun install
bun run generate                                  # build the parser from grammar.ts
bun run test                                      # run the corpus tests
bunx tree-sitter parse examples/adt_struct.pike   # parse one file
```

`bun install` may compile the Node.js binding, which needs `node-gyp` and a C++ compiler.

## Part of the Pike tooling family

| Project | What it does |
|---|---|
| [Pike Language Server](https://github.com/TheSmuks/pike-language-server) | Editor support for Pike in VS Code, Neovim, Helix and other LSP clients |
| [pike-fmt](https://github.com/TheSmuks/pike-fmt) | Code formatter for the command line and CI |
| [tree-sitter-pike](https://github.com/TheSmuks/tree-sitter-pike) | Fast, error-tolerant Pike parser |
| [pmp](https://github.com/TheSmuks/pmp) | Package manager for Pike modules |
| [PUnit](https://github.com/TheSmuks/punit-tests) | Unit-test framework |
| [pike-introspect](https://github.com/TheSmuks/pike-introspect) | Look up modules, classes and functions at runtime |

## Links

[Changelog](./CHANGELOG.md) · [Contributing](./CONTRIBUTING.md) · [Report an issue](https://github.com/TheSmuks/tree-sitter-pike/issues) · [MIT License](./LICENSE)
