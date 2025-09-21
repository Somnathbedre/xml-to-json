## Approach: Custom XML → JSON Parser

### Goals
- Implement a robust XML parser without using any XML libraries.
- Expose a REST API to convert XML into a clean JSON structure.
- Preserve hierarchy, attributes, self-closing tags, text, entity references, and mixed content.

### Design Overview
1. Tokenless, single-pass parser with a small state machine
   - Reads the input string sequentially using a pointer (`index`).
   - Recognizes XML declaration, comments, open tags, attributes, self-closing tags, text nodes, and closing tags.
   - Builds a minimal AST: element nodes have `name`, `attributes`, and `children` (elements or text).

2. Entity decoding
   - Handled by `decodeEntities` for `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`.
   - Applied to attribute values and text content.

3. Mixed content
   - Text nodes are collected alongside element children.
   - If an element has only text and no attributes → value is the text string.
   - If it has element children and text → text is stored under `_text`.

4. Attributes mapping
   - Attributes are added with an underscore prefix to avoid key collisions: `attr` → `_attr`.

5. Arrays vs single objects
   - Sibling elements sharing the same name become arrays in JSON.
   - Single occurrences remain scalars/objects.

6. Error handling
   - Validates proper tag closing and attribute formatting.
   - Throws descriptive errors for unclosed comments, malformed declarations, or mismatched tags.

### Files
- `src/parser/xmlParser.js`: Parser functions and AST construction.
- `src/parser/xmlTokenizer.js`: Entity decoding.
- `src/parser/xmlToJson.js`: AST → JSON transformation rules.

### API Choices
- Separate endpoints for different input modes: sample file, file upload (multipart), and raw XML string. This keeps responsibilities clear and simplifies clients.
- Output is always written to `output/output.json` and also returned in the response for convenience.

### Limitations & Trade-offs
- Namespace handling is simplified (names are parsed but not resolved against URIs).
- DTDs, CDATA sections, processing instructions (beyond XML declaration), and advanced validation are not implemented to keep the parser compact and focused on the assignment requirements.

### Testing
- Included `data/test.xml` from the assignment for deterministic verification.
- Endpoint tested via curl/Postman and the included frontend.

### Why not use libraries?
- The assignment explicitly requires a custom parser. The implementation demonstrates understanding of XML structures, parsing strategies, and safe transformations to JSON.


