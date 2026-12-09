'use strict';

// Keys are the tokens in the template files. Values are answer fields.
const TOKEN_FIELDS = {
  PROJECT_NAME: 'name',
  WHAT_IT_IS: 'what',
  WHO_ITS_FOR: 'who',
  WONT_DO: 'wont',
  STACK: 'stack',
  REVIEW_DATE: 'reviewDate',
};

function fillContent(content, answers) {
  const values = answers || {};
  return content.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key) => {
    const field = TOKEN_FIELDS[key];
    if (!field) return match;
    const raw = values[field];
    if (raw == null) return match;
    const value = String(raw).trim();
    if (!value) return match;
    return value;
  });
}

function remainingTokens(content) {
  const found = content.match(/\{\{[A-Z0-9_]+\}\}/g) || [];
  return [...new Set(found)];
}

module.exports = { TOKEN_FIELDS, fillContent, remainingTokens };
