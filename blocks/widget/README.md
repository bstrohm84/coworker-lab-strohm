# Widget

| Widget |
| --- |
| [Widget](/widgets/folder/name.html) |

Existing legacy contract: one link under /widgets/. Standalone links are also
auto-blocked. The path selects same-repository HTML, CSS and JavaScript assets;
query parameters become dataset properties. All three assets must exist and
the JavaScript may export a default decorator. No widgets are needed for the new
Tequila blocks. This loader executes trusted repository assets and inserts their
HTML; never point it at user-uploaded markup or use it as an external embed API.