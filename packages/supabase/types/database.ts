/**
 * Generated database types — REGENERATE with `supabase gen types typescript`
 * (or the Supabase MCP generate_typescript_types tool) once the sos-inspires
 * project exists and the §10 migrations are applied. This placeholder keeps
 * the client factories typed until then.
 */
export interface Database {
  public: {
    Tables: Record<string, { Row: Record<string, unknown>; Insert: Record<string, unknown>; Update: Record<string, unknown> }>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
