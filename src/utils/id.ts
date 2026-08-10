export function uid(): string {
  // Use native crypto.randomUUID when available (browsers + Node 19+), fallback to uuid v4
  try {
    if (typeof crypto !== 'undefined' && typeof (crypto as any).randomUUID === 'function') {
      return (crypto as any).randomUUID()
    }
  } catch (e) {
    // ignore
  }
  // Fallback import
  // Note: uuid is included in package.json
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { v4: uuidv4 } = require('uuid')
  return uuidv4()
}
