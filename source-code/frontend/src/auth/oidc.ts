import { UserManager, WebStorageStateStore, type User } from 'oidc-client-ts'
import { appConfig } from '@/config'

export function getApiToken(user: User | null | undefined): string | null {
  if (!user) return null
  return appConfig.apiTokenType === 'id' ? user.id_token ?? null : user.access_token ?? null
}

export function createUserManager(): UserManager {
  return new UserManager({
    authority: `https://cognito-idp.${appConfig.cognitoRegion}.amazonaws.com/${appConfig.cognitoUserPoolId}`,
    client_id: appConfig.cognitoClientId,
    redirect_uri: `${window.location.origin}/callback`,
    post_logout_redirect_uri: window.location.origin,
    response_type: 'code',
    scope: 'openid email profile',
    userStore: new WebStorageStateStore({ store: window.localStorage }),
    automaticSilentRenew: true,
  })
}

export async function onSigninCallback(user?: User): Promise<void> {
  const returnTo = (user?.state as { returnTo?: string } | undefined)?.returnTo ?? '/'
  const safeReturnTo = returnTo.startsWith('/') ? returnTo : '/'
  const clean = new URL(window.location.href)
  clean.search = ''
  clean.hash = ''
  window.history.replaceState({}, '', clean.toString())
  window.location.replace(`${clean.origin}${safeReturnTo}`)
}

export function cognitoLogout(): void {
  const origin = window.location.origin
  window.location.assign(
    `https://${appConfig.cognitoDomain}/logout` +
    `?client_id=${encodeURIComponent(appConfig.cognitoClientId)}` +
    `&logout_uri=${encodeURIComponent(origin)}`
  )
}
