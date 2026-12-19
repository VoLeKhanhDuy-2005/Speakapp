const env = import.meta.env

export interface AppConfig {
  readonly cognitoRegion: string
  readonly cognitoUserPoolId: string
  readonly cognitoClientId: string
  readonly cognitoDomain: string
  readonly apiTokenType: 'access' | 'id'
  readonly apiBaseUrl: string
  readonly voiceGatewayOverride: string
}

function readString(key: string, fallback = ''): string {
  const value = env[key]
  return typeof value === 'string' ? value.trim() : fallback
}

export const appConfig: AppConfig = {
  cognitoRegion: readString('VITE_COGNITO_REGION', 'ap-northeast-1'),
  cognitoUserPoolId: readString('VITE_COGNITO_USER_POOL_ID'),
  cognitoClientId: readString('VITE_COGNITO_CLIENT_ID'),
  cognitoDomain: readString('VITE_COGNITO_DOMAIN'),
  apiTokenType: readString('VITE_API_TOKEN_TYPE', 'access') === 'id' ? 'id' : 'access',
  apiBaseUrl: readString('VITE_API_BASE_URL'),
  voiceGatewayOverride: readString('VITE_VOICE_GATEWAY_OVERRIDE'),
}

export const apiBase = appConfig.apiBaseUrl ? `${appConfig.apiBaseUrl.replace(/\/$/, '')}/api` : '/api'
