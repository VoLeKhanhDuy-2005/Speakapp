import { type ReactNode, useEffect } from 'react'
import { AuthProvider as OidcAuthProvider, useAuth } from 'react-oidc-context'
import { createUserManager, onSigninCallback, getApiToken } from '@/auth/oidc'
import { configureApi } from '@/api/client'

const mgr = createUserManager()

function ApiConfigurer({ children }: { children: ReactNode }) {
  const auth = useAuth()

  useEffect(() => {
    configureApi({
      getToken: () => getApiToken(auth.user),
      renewToken: async () => {
        try {
          const user = await auth.signinSilent()
          return getApiToken(user)
        } catch {
          return null
        }
      },
      onUnauthorized: () => {
        void auth.removeUser()
        window.location.replace('/login')
      },
    })
  }, [auth])

  return <>{children}</>
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <OidcAuthProvider userManager={mgr} onSigninCallback={onSigninCallback}>
      <ApiConfigurer>{children}</ApiConfigurer>
    </OidcAuthProvider>
  )
}
