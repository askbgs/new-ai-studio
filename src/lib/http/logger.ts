type Fields = Record<string, unknown>;

/** One JSON object per line, which Vercel's log drains and most collectors can parse. */
function write(level: "info" | "warn" | "error", message: string, fields: Fields = {}) {
  console[level](JSON.stringify({ level, message, time: new Date().toISOString(), ...fields }));
}

export const logger = {
  info: (m: string, f?: Fields) => write("info", m, f),
  warn: (m: string, f?: Fields) => write("warn", m, f),
  error: (m: string, error: unknown, f?: Fields) =>
    write("error", m, {
      ...f,
      error: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : String(error),
    }),
};
