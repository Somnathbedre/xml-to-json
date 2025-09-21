## XML to JSON Parser API

A Node/Express REST API with a custom XML parser (no XML libraries). Converts XML to JSON while preserving hierarchy, attributes, self-closing tags, text, entity references, and mixed content. Includes a simple frontend UI.

## LIVE LINK OF API DEPOLYMENT
 ### For Default File  : https://xml-to-json-kmmb.onrender.com/api/xmlToJson
 ### for Custome FIle :https://xml-to-json-kmmb.onrender.com/api/xmlToJson/upload


### frontend 
https://xml-to-json-kmmb.onrender.com


### prerequisites
  Node js
 
 ### How to setup Project in Local
 1) git clone
 2) npm install
 3) npm start

### How to check Api in postman 
Test the API in Postman
Base URL: http://localhost:3000
#### 1) Convert the default sample file 
Method: POST
URL: http://localhost:3000/api/xmlToJson
Body: None
Send the request. You should get a 200 response with JSON, and output/output.json will be created
#### 2) Upload your own XML file
Method: POST
URL: http://localhost:3000/api/xmlToJson/upload
Body: form-data
Add one field:
Key: file
Type: File (use the dropdown next to the key)
Value: choose your .xml file form local
Send the request. you get the json data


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
    xmlParser.js      # XML tokenizer+parser to AST 
    xmlToJson.js      # AST → JSON conversion
    xmlTokenizer.js   # Entity decoding
public/
  index.html          # Frontend UI
  view.html           # Viewer page 
  styles.css          # Styles
data/
  test.xml            # Sample input
output/
  output.json         # Generated after conversion
```



### Frontend 
  1) start the project using npm start
  2) go to the url: http://localhost:3000/
  3)File upload: Choose a file or drag-and-drop into the dropzone; click “Upload & Convert”.
  4) Click “Convert Sample” to parse `data/test.xml`.
  5) Download: Click “Download JSON”.




