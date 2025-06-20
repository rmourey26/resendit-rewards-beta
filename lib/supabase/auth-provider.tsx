"use client"

import type React from "react"

import { createSupabaseBrowserClient } from "@/utils/supabase/client"
import { SessionContextProvider } from "@supabase/auth-helpers-react"
import { useState, useEffect, createContext, useContext, type ReactNode } from "react"

const supabase = createSupabaseBrowserClient()

interface AuthContextType {
  session: any
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  isLoading: true,
})

export const useAuth = () => {
  return useContext(AuthContext)
}

interface AuthProviderProps {
  children: ReactNode
}

const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [session, setSession] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function getInitialSession() {
      setIsLoading(true)
      const {
        data: { session },
      } = await supabase.auth.getSession()

      setSession(session)
      setIsLoading(false)
    }

    getInitialSession()

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
  }, [])

  return (
    <AuthContext.Provider value={{ session, isLoading }}>
      <SessionContextProvider supabaseClient={supabase} initialSession={session}>
        {children}
      </SessionContextProvider>
    </AuthContext.Provider>
  )
}

export { AuthProvider }
