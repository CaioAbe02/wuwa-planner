import { defineStore } from 'pinia'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/supabase'

let authListenerStarted = false

export const useAuthStore = defineStore('auth', {
  state: () => ({
    session: null as Session | null,
    initialized: false,
  }),
  getters: {
    isAdmin: state => state.session?.user.app_metadata?.role === 'admin',
  },
  actions: {
    async initialize() {
      if (!authListenerStarted) {
        supabase.auth.onAuthStateChange((_event, session) => {
          this.session = session
          this.initialized = true
        })
        authListenerStarted = true
      }

      if (this.initialized) return

      const { data, error } = await supabase.auth.getSession()
      if (error) throw error

      this.session = data.session
      this.initialized = true
    },
    async signIn(email: string, password: string) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error

      if (data.user.app_metadata?.role !== 'admin') {
        await supabase.auth.signOut()
        this.session = null
        throw new Error('Esta conta não tem permissão de administrador.')
      }

      this.session = data.session
      this.initialized = true
    },
    async signOut() {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      this.session = null
      this.initialized = true
    },
  },
})
