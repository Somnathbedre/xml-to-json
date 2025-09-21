const { decodeEntities } = require('./xmlTokenizer');

/**
 * Minimal XML parser with support for:
 * - XML declaration
 * - Comments
 * - Nested elements
 * - Attributes
 * - Self-closing tags
 * - Text nodes
 * - Entity references (&amp;, &lt;, &gt;, &quot;, &apos;)
 * - Mixed content (text + elements)
 *
 * No external XML libraries used.
 */

function createParserState(xml) {
  return {
    xml,
    index: 0,
    length: xml.length,
  };
}

function peek(state, n = 0) {
  const i = state.index + n;
  if (i >= state.length) return '';
  return state.xml[i];
}

function startsWith(state, s) {
  return state.xml.startsWith(s, state.index);
}

function advance(state, n = 1) {
  state.index += n;
}

function readUntil(state, stopPredicate) {
  let start = state.index;
  while (state.index < state.length && !stopPredicate(peek(state))) {
    advance(state, 1);
  }
  return state.xml.slice(start, state.index);
}

function skipWhitespace(state) {
  while (state.index < state.length && /\s/.test(peek(state))) {
    advance(state, 1);
  }
}

function skipXmlDeclaration(state) {
  if (startsWith(state, '<?xml')) {
    const endIdx = state.xml.indexOf('?>', state.index);
    if (endIdx === -1) throw new Error('Malformed XML declaration');
    state.index = endIdx + 2;
  }
}

function skipComment(state) {
  if (startsWith(state, '<!--')) {
    const endIdx = state.xml.indexOf('-->', state.index);
    if (endIdx === -1) throw new Error('Unclosed comment');
    state.index = endIdx + 3;
    return true;
  }
  return false;
}

function readName(state) {
  const nameRegex = /[:A-Z_a-z][:A-Z_a-z0-9.-]*/y; // basic XML Name
  nameRegex.lastIndex = state.index;
  const m = nameRegex.exec(state.xml);
  if (!m) throw new Error(`Expected name at index ${state.index}`);
  state.index = nameRegex.lastIndex;
  return m[0];
}

function readAttributeValue(state) {
  const quote = peek(state);
  if (quote !== '"' && quote !== "'") {
    throw new Error(`Expected attribute quote at index ${state.index}`);
  }
  advance(state, 1);
  const start = state.index;
  const end = state.xml.indexOf(quote, start);
  if (end === -1) throw new Error('Unclosed attribute value');
  const raw = state.xml.slice(start, end);
  state.index = end + 1;
  return decodeEntities(raw);
}

function readAttributes(state) {
  const attrs = {};
  while (true) {
    skipWhitespace(state);
    const c = peek(state);
    if (c === '/' || c === '>') break;
    const name = readName(state);
    skipWhitespace(state);
    if (peek(state) !== '=') throw new Error(`Expected '=' after attribute ${name}`);
    advance(state, 1);
    skipWhitespace(state);
    const value = readAttributeValue(state);
    attrs[name] = value;
  }
  return attrs;
}

function readText(state) {
  const text = readUntil(state, ch => ch === '<');
  return decodeEntities(text);
}

function parseElement(state) {
  if (peek(state) !== '<') throw new Error(`Expected '<' at index ${state.index}`);
  advance(state, 1);
  if (peek(state) === '/') throw new Error('Unexpected closing tag');

  const name = readName(state);
  const attributes = {};

  skipWhitespace(state);
  Object.assign(attributes, readAttributes(state));

  let selfClosing = false;
  skipWhitespace(state);
  if (startsWith(state, '/>')) {
    selfClosing = true;
    advance(state, 2);
  } else if (peek(state) === '>') {
    advance(state, 1);
  } else {
    throw new Error(`Expected tag close for <${name}> at index ${state.index}`);
  }

  const elementNode = { type: 'element', name, attributes, children: [] };

  if (selfClosing) return elementNode;

  // Children: text and/or elements until matching closing tag
  while (state.index < state.length) {
    if (startsWith(state, '<!--')) {
      skipComment(state);
      continue;
    }

    if (startsWith(state, `</`)) {
      // consume closing tag
      advance(state, 2);
      const endName = readName(state);
      if (endName !== name) {
        throw new Error(`Mismatched closing tag. Expected </${name}> but found </${endName}>`);
      }
      skipWhitespace(state);
      if (peek(state) !== '>') throw new Error('Expected > at end of closing tag');
      advance(state, 1);
      break;
    }

    if (peek(state) === '<') {
      const child = parseElement(state);
      elementNode.children.push(child);
      continue;
    }

    // Text node
    const textContent = readText(state);
    if (textContent.length > 0) {
      elementNode.children.push({ type: 'text', content: textContent });
    }
  }

  return elementNode;
}

function parseXmlToAst(xml) {
  const state = createParserState(xml);

  skipWhitespace(state);
  // Declaration and comments before root
  if (startsWith(state, '<?xml')) {
    skipXmlDeclaration(state);
  }

  while (true) {
    skipWhitespace(state);
    if (startsWith(state, '<!--')) {
      skipComment(state);
    } else {
      break;
    }
  }

  skipWhitespace(state);
  const root = parseElement(state);

  return root;
}

module.exports = { parseXmlToAst };


