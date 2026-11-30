# DPL CMS Documentation

The documentation in this folder describes how to develop DPL CMS.

The focus of the documentation is to inform developers of how to develop the
CMS, and give some background behind the various architectural choices.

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
