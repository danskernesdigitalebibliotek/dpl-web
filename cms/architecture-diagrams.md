# Architecture diagrams

Overview diagrams of the entities and systems around DPL CMS. The sources are
draw.io files in [./diagrams](diagrams/); see the
[Diagrams section of the README](README.md#diagrams) for how to edit and
re-render them.

## DDF entities and systems

The main entities in DPL CMS and the external systems it connects to (FBI,
FBS, Adgangsplatformen, Distribution Platform, Delingstjenesten and others),
and how they relate.

![DDF entities and systems](diagrams/render-png/ddf-entiteter-og-systemer.png)

## CMS data for apps

Which CMS data the apps (Mit Biblo, Biblo, BibloGO) read through the BFF, via
GraphQL and the REST API, and where that data comes from.

![CMS data for apps](diagrams/render-png/cms-data-til-apps.png)
