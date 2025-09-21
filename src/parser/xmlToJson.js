/**
 * Convert AST (from xmlParser) to JSON with rules:
 * - Element name becomes an object key
 * - Attributes use prefix '_' (e.g., attr="x" -> _attr: "x")
 * - Multiple same-name sibling elements become arrays
 * - Single child stays as object/value
 * - Leaf elements with only text become a string
 * - Mixed content stores text under key '_text'
 */

function astToJson(astRoot) {
  const result = {};
  result[astRoot.name] = elementNodeToValue(astRoot);
  return result;
}

function elementNodeToValue(node) {
  const hasAttributes = node.attributes && Object.keys(node.attributes).length > 0;
  const childElements = [];
  const textParts = [];

  for (const child of node.children || []) {
    if (child.type === 'text') {
      const trimmed = child.content.trim();
      if (trimmed.length > 0) textParts.push(trimmed);
    } else if (child.type === 'element') {
      childElements.push(child);
    }
  }

  const hasElementChildren = childElements.length > 0;
  const textContent = textParts.join(' ');

  // No element children
  if (!hasElementChildren) {
    if (!hasAttributes) {
      // Return text as scalar string, or empty string if no text
      return textContent;
    }
    // Attributes present; include text if any under _text
    const obj = {};
    for (const [k, v] of Object.entries(node.attributes)) {
      obj[`_${k}`] = v;
    }
    if (textContent) obj._text = textContent;
    return obj;
  }

  // Has element children -> build object map; include attributes and optionally _text
  const grouped = new Map();
  for (const el of childElements) {
    const key = el.name;
    const value = elementNodeToValue(el);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(value);
  }

  const obj = {};
  for (const [k, vList] of grouped.entries()) {
    obj[k] = vList.length === 1 ? vList[0] : vList;
  }
  if (textContent) obj._text = textContent;
  for (const [k, v] of Object.entries(node.attributes)) {
    obj[`_${k}`] = v;
  }
  return obj;
}

module.exports = { astToJson };


