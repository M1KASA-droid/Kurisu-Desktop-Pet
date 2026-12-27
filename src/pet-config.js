function parsePetRecords(text) {
  const parsed = JSON.parse(text.replace(/^\uFEFF/, ''));
  function unwrap(value) {
    if (Array.isArray(value)) return value.flatMap(unwrap);
    // Older PowerShell JSON serialization may wrap an array in a Value/Count
    // object instead of writing the array directly.
    if (value && Array.isArray(value.value) && Number.isInteger(value.Count)) return unwrap(value.value);
    if (value && typeof value.id === 'string' && typeof value.asset === 'string') return [value];
    throw new Error('Unrecognized desktop pet configuration record');
  }
  return unwrap(parsed);
}

module.exports = { parsePetRecords };
