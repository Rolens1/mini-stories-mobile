const Constants = {
  expoConfig: {
    extra: {
      SUPABASE_URL: process.env.SUPABASE_URL || "https://example.supabase.co",
      SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || "example-anon-key",
      FUNCTIONS_BASE:
        process.env.FUNCTIONS_BASE ||
        `${
          process.env.SUPABASE_URL || "https://example.supabase.co"
        }/functions/v1`,
    },
  },
};

export default Constants;
