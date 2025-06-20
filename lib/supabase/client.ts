import { createSupabaseBrowserClient } from "@/utils/supabase/client"

export function createClientSupabaseClient() {
  return createSupabaseBrowserClient()
}

// Export the function directly for compatibility
export { createSupabaseBrowserClient }

const client = createClientSupabaseClient()

export { client as supabaseClient }
