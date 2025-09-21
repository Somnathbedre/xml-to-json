## XML to JSON Parser API

A Node/Express REST API with a custom XML parser (no XML libraries). Converts XML to JSON while preserving hierarchy, attributes, self-closing tags, text, entity references, and mixed content. Includes a simple frontend UI.

### Requirements Implemented
- XML declaration (<?xml ...?>)
- Comments (<!-- -->)
- Nested elements and hierarchy
- Attributes (single/multiple) → mapped with `_` prefix in JSON
- Self-closing tags (<tag/>)
- Text content and entity references (&amp;, &lt;, &gt;, &quot;, &apos;)
- Mixed content

### Project Structure
```
src/
  index.js            # Express server & routes
  parser/
    xmlParser.js      # XML tokenizer+parser to AST (no libs)
    xmlToJson.js      # AST → JSON conversion
    xmlTokenizer.js   # Entity decoding
public/
  index.html          # Frontend UI
  view.html           # Viewer page (optional)
  styles.css          # Styles
data/
  test.xml            # Sample input
output/
  output.json         # Generated after conversion
```

### Prerequisites
- Node.js 18+

### Install & Run
```bash
npm install
npm start
```
Open UI: `http://localhost:3000/`

### Endpoints
- POST `/api/xmlToJson`
  - No body. Reads `data/test.xml`. Writes `output/output.json`. Returns JSON.

- POST `/api/xmlToJson/upload`
  - multipart/form-data. Accepts any single file field name (e.g., `file`).
  - Parses the uploaded XML. Writes `output/output.json`. Returns JSON.

- POST `/api/xmlToJson/raw`
  - JSON body: `{ "xml": "<root>...</root>" }`.
  - Parses XML string. Writes `output/output.json`. Returns JSON.

- GET `/api/downloadJson`
  - Downloads `output/output.json` as an attachment.

- GET `/api/lastJson`
  - Returns the JSON from `output/output.json`.

- GET `/health`
  - Returns `{ status: 'ok' }`.

### Frontend Usage
- File upload: Choose a file or drag-and-drop into the dropzone; click “Upload & Convert”.
- Sample: Click “Convert Sample” to parse `data/test.xml`.
- Download: Click “Download JSON”.

### Deployment (example: Render)
1. Push to GitHub on branch `master`.
2. Create a new Web Service on Render.
3. Build Command: `npm install` | Start Command: `npm start`.
4. Access endpoints at `https://<your-app>.onrender.com/`.

### Notes
- No XML parsing libraries used.
- Parser supports comments/whitespace between nodes.
- Robust against varied field names for uploaded files.


