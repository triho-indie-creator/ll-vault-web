// Build errors. Every error names the file and, when known, the field, the line
// or the published URL it is about, so the owner knows exactly what to fix.

export class BuildError extends Error {
  /**
   * @param {{ file: string, field?: string, line?: number, url?: string, message: string }} info
   */
  constructor({ file, field, line, url, message }) {
    super(message);
    this.name = 'BuildError';
    this.file = file;
    if (field !== undefined) this.field = field;
    if (line !== undefined) this.line = line;
    if (url !== undefined) this.url = url;
  }

  /** One line for the terminal: "file: field: message", "file:line: message" or "file: url message". */
  format() {
    if (this.line !== undefined) return `${this.file}:${this.line}: ${this.message}`;
    if (this.url !== undefined) return `${this.file}: ${this.url} ${this.message}`;
    if (this.field !== undefined) return `${this.file}: ${this.field}: ${this.message}`;
    return `${this.file}: ${this.message}`;
  }
}

/** Thrown by build() when one or more BuildErrors were found. Nothing was written. */
export class BuildFailure extends Error {
  /** @param {BuildError[]} errors */
  constructor(errors) {
    super(errors.map((e) => e.format()).join('\n'));
    this.name = 'BuildFailure';
    this.errors = errors;
  }
}
