// A placeholder until phase 3, when `pnpm db:types` writes this file from the database.
// It knows no tables on purpose: a name that is not here does not exist.
type Nothing = Record<never, never>;

export type Database = {
  public: {
    Tables: Nothing;
    Views: Nothing;
    Functions: Nothing;
    Enums: Nothing;
    CompositeTypes: Nothing;
  };
};
