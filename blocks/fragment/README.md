# Fragment

| Fragment |
| --- |
| /fragments/responsible-drinking |

One same-origin absolute path without .html. The loader fetches .plain.html,
decorates the fragment's sections and loads its blocks. When alone in a section,
it replaces that section; alongside other content, its contents are flattened.
Standalone links under /fragments/ are also auto-blocked. Preview referenced
fragments independently before the parent page. Trusted authored EDS markup only;
this existing loader is not a sanitizer for arbitrary external HTML.