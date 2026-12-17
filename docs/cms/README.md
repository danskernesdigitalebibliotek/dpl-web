# DPL CMS Documentation

The documentation in this folder describes how to develop DPL CMS.

The focus of the documentation is to inform developers of how to develop the
CMS, and give some background behind the various architectural choices.

## Gotchas worth knowing up front

* **Check `cms/patches/` before debugging a quirk in a contrib module** — it
  may already be known.
* **Multi-site BNF.** A secondary site lives behind `docker-compose.bnf.yml`
  with `:bnf` variants of many Task targets. If something works in default
  but breaks in BNF, start there.
* **`cms/docker-compose.yml` is *not* production.** Production compose lives
  in the `dpl-platform` repo. Don't expect parity.

## Layout

The documentation falls into two categories:

The Markdown-files in this
directory document the system as it. Eg. you can read about how to add a new
entry to the core configuration.

The [./architecture](architecture/) folder contains our
[Architectural Decision Records](https://adr.github.io/)
that describes the reasoning behind key architecture decisions. Consult these
records if you need background on some part of the CMS, or plan on making any
modifications to the architecture.

The [./images](images/) folder contains plain images used by documentation
files.

## Diagrams

Diagrams are written in [Mermaid](https://mermaid.js.org/), directly in the
Markdown file that uses them, as a fenced code block:

````markdown
```mermaid
sequenceDiagram
  User ->> CMS: Clicks login
```
````

Both GitHub and the docs site render Mermaid, so there is nothing to build
and no rendered images to commit.

Diagrams too large to lay out well in Mermaid are drawn in draw.io instead.
The `*.drawio` sources live in [./diagrams](diagrams/). After changing one,
run `task render` in this folder and commit the rendered png and svg files.
See [Architecture diagrams](architecture-diagrams.md).
