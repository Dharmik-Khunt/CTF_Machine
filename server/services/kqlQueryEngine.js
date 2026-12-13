/**
 * Safe KQL-like Query Engine
 * Parses and executes a restricted subset of Kusto Query Language (KQL) safely:
 * - Table selection (e.g. SecurityEvent, SigninLogs, CommonSecurityLog, DeviceProcessEvents)
 * - Pipe lines: `| where ...`, `| order by ...`, `| take ...`
 * - Filter expressions with: ==, !=, contains, >, <, >=, <=
 * - Logical combinations: and, or
 * Strictly token-based; NO eval(), NO Function constructor, NO code execution.
 */

function tokenize(str) {
  const tokens = [];
  let i = 0;
  while (i < str.length) {
    const char = str[i];

    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // Two-character operators
    if (char === '=' && str[i + 1] === '=') {
      tokens.push({ type: 'OP', value: '==' });
      i += 2;
      continue;
    }
    if (char === '!' && str[i + 1] === '=') {
      tokens.push({ type: 'OP', value: '!=' });
      i += 2;
      continue;
    }
    if (char === '>' && str[i + 1] === '=') {
      tokens.push({ type: 'OP', value: '>=' });
      i += 2;
      continue;
    }
    if (char === '<' && str[i + 1] === '=') {
      tokens.push({ type: 'OP', value: '<=' });
      i += 2;
      continue;
    }

    // Single-character operators
    if (char === '>' || char === '<') {
      tokens.push({ type: 'OP', value: char });
      i++;
      continue;
    }
    if (char === '(' || char === ')') {
      tokens.push({ type: 'PAREN', value: char });
      i++;
      continue;
    }

    // String literals (single or double quoted)
    if (char === '"' || char === "'") {
      const quote = char;
      let val = '';
      i++;
      while (i < str.length && str[i] !== quote) {
        if (str[i] === '\\' && i + 1 < str.length) {
          val += str[i + 1];
          i += 2;
        } else {
          val += str[i];
          i++;
        }
      }
      i++; // skip closing quote
      tokens.push({ type: 'STRING', value: val });
      continue;
    }

    // Words / Identifiers / Numbers
    let word = '';
    while (i < str.length && !/[\s!=><()|'"]/.test(str[i])) {
      word += str[i];
      i++;
    }

    if (/^-?\d+(\.\d+)?$/.test(word)) {
      tokens.push({ type: 'NUMBER', value: Number(word) });
    } else {
      const lower = word.toLowerCase();
      if (lower === 'and') {
        tokens.push({ type: 'LOGIC', value: 'and' });
      } else if (lower === 'or') {
        tokens.push({ type: 'LOGIC', value: 'or' });
      } else if (lower === 'contains') {
        tokens.push({ type: 'OP', value: 'contains' });
      } else if (lower === 'where') {
        tokens.push({ type: 'KEYWORD', value: 'where' });
      } else {
        tokens.push({ type: 'IDENT', value: word });
      }
    }
  }
  return tokens;
}

function evaluateCondition(item, fieldName, op, expectedVal) {
  // Case-insensitive lookup for field on item
  const key = Object.keys(item).find(k => k.toLowerCase() === fieldName.toLowerCase()) || fieldName;
  const actualRaw = item[key];

  if (actualRaw === undefined || actualRaw === null) {
    if (op === '!=') return true;
    return false;
  }

  const actualStr = String(actualRaw).toLowerCase();
  const expectedStr = String(expectedVal).toLowerCase();

  switch (op) {
    case '==':
      return actualStr === expectedStr;
    case '!=':
      return actualStr !== expectedStr;
    case 'contains':
      return actualStr.includes(expectedStr);
    case '>':
      return Number(actualRaw) > Number(expectedVal);
    case '<':
      return Number(actualRaw) < Number(expectedVal);
    case '>=':
      return Number(actualRaw) >= Number(expectedVal);
    case '<=':
      return Number(actualRaw) <= Number(expectedVal);
    default:
      return false;
  }
}

function parseWhereExpression(tokens) {
  // Convert tokens into condition clauses joined by 'and'/'or'
  // Clauses are: [IDENT, OP, VALUE]
  const clauses = [];
  let i = 0;

  while (i < tokens.length) {
    if (tokens[i].type === 'KEYWORD' && tokens[i].value === 'where') {
      i++;
      continue;
    }

    // Expect IDENT (Field name)
    if (i >= tokens.length || tokens[i].type !== 'IDENT') {
      throw new Error(`Expected field name in where clause, got "${tokens[i] ? tokens[i].value : 'end of input'}"`);
    }
    const fieldToken = tokens[i];
    i++;

    // Expect OP (==, !=, contains, >, <, etc.)
    if (i >= tokens.length || tokens[i].type !== 'OP') {
      throw new Error(`Expected comparison operator (==, !=, contains, >, <) after field "${fieldToken.value}"`);
    }
    const opToken = tokens[i];
    i++;

    // Expect Value (STRING, NUMBER, or IDENT)
    if (i >= tokens.length || !['STRING', 'NUMBER', 'IDENT'].includes(tokens[i].type)) {
      throw new Error(`Expected value after operator "${opToken.value}"`);
    }
    const valToken = tokens[i];
    i++;

    clauses.push({
      field: fieldToken.value,
      op: opToken.value,
      val: valToken.value
    });

    // Next token might be logic operator (and / or)
    if (i < tokens.length) {
      if (tokens[i].type === 'LOGIC') {
        clauses.push({ logic: tokens[i].value });
        i++;
      } else {
        throw new Error(`Unexpected token "${tokens[i].value}". Expected "and", "or", or end of clause.`);
      }
    }
  }

  return (item) => {
    if (clauses.length === 0) return true;

    let result = evaluateCondition(item, clauses[0].field, clauses[0].op, clauses[0].val);
    let idx = 1;

    while (idx < clauses.length) {
      const logicOp = clauses[idx].logic;
      const nextCond = clauses[idx + 1];
      const nextVal = evaluateCondition(item, nextCond.field, nextCond.op, nextCond.val);

      if (logicOp === 'and') {
        result = result && nextVal;
      } else if (logicOp === 'or') {
        result = result || nextVal;
      }
      idx += 2;
    }

    return result;
  };
}

class KqlQueryEngine {
  /**
   * Execute KQL query on a dataset of events
   * @param {string} queryString User entered query
   * @param {Array<Object>} dataset Array of simulated log events
   * @returns {Object} { success: boolean, results?: Array, count?: number, error?: string }
   */
  execute(queryString, dataset) {
    if (!queryString || !queryString.trim()) {
      return {
        success: true,
        results: dataset,
        count: dataset.length,
        message: "Empty query returned full dataset"
      };
    }

    try {
      const trimmed = queryString.trim();
      // Split by pipe operator '|'
      const pipeSegments = trimmed.split('|').map(s => s.trim()).filter(Boolean);

      let currentData = [...dataset];

      for (let sIdx = 0; sIdx < pipeSegments.length; sIdx++) {
        const segment = pipeSegments[sIdx];
        const tokens = tokenize(segment);

        if (tokens.length === 0) continue;

        // If first segment has no 'where' or commands, it could be a Table identifier
        if (sIdx === 0 && tokens[0].type === 'IDENT' && tokens.length === 1) {
          // Table name specified (e.g. SecurityEvent, SigninLogs)
          // Data is already scoped to this case's dataset, so continue
          continue;
        }

        const first = tokens[0];

        if (first.type === 'KEYWORD' && first.value === 'where') {
          const filterFn = parseWhereExpression(tokens);
          currentData = currentData.filter(filterFn);
        } else if (first.type === 'IDENT' && (first.value.toLowerCase() === 'order' || first.value.toLowerCase() === 'sort')) {
          // e.g. order by TimeGenerated desc
          const byIdx = tokens.findIndex(t => t.value.toLowerCase() === 'by');
          if (byIdx !== -1 && tokens[byIdx + 1]) {
            const sortField = tokens[byIdx + 1].value;
            const direction = tokens[byIdx + 2] && tokens[byIdx + 2].value.toLowerCase() === 'asc' ? 1 : -1;
            currentData.sort((a, b) => {
              const valA = a[sortField] || '';
              const valB = b[sortField] || '';
              if (valA < valB) return -1 * direction;
              if (valA > valB) return 1 * direction;
              return 0;
            });
          }
        } else if (first.type === 'IDENT' && (first.value.toLowerCase() === 'take' || first.value.toLowerCase() === 'limit')) {
          if (tokens[1] && tokens[1].type === 'NUMBER') {
            currentData = currentData.slice(0, tokens[1].value);
          }
        } else if (first.type === 'IDENT' && first.value.toLowerCase() === 'count') {
          return {
            success: true,
            results: [{ Count: currentData.length }],
            count: 1
          };
        } else {
          // Try parsing as where clause if it has operator
          if (tokens.some(t => t.type === 'OP')) {
            const filterFn = parseWhereExpression([{ type: 'KEYWORD', value: 'where' }, ...tokens]);
            currentData = currentData.filter(filterFn);
          } else {
            throw new Error(`Unsupported KQL command or syntax: "${segment}". Supported commands: where, order by, take, count.`);
          }
        }
      }

      return {
        success: true,
        results: currentData,
        count: currentData.length
      };
    } catch (err) {
      return {
        success: false,
        error: err.message,
        results: [],
        count: 0
      };
    }
  }
}

module.exports = new KqlQueryEngine();
