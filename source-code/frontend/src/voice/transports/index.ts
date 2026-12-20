import type { StreamAuth } from '@/api/types'
import type { VoiceTransport } from '../types'
import { GatewayTransport } from './gateway'
import { DirectTransport } from './direct'
import { appConfig } from '@/config'

export interface CreateTransportResult {
  transport: VoiceTransport
  endpoint?: string
}

export function createTransport(streamAuth: StreamAuth | undefined): CreateTransportResult {
  if (!streamAuth) throw new Error('Không có thông tin stream auth.')

  if (streamAuth.mode === 'sts-lab') {
    return {
      transport: new DirectTransport({
        accessKeyId: streamAuth.credentials.accessKeyId,
        secretAccessKey: streamAuth.credentials.secretAccessKey,
        sessionToken: streamAuth.credentials.sessionToken,
        region: streamAuth.region,
        modelId: streamAuth.modelId,
      }),
    }
  }

  if (streamAuth.mode === 'gateway') {
    const endpoint = appConfig.voiceGatewayOverride || streamAuth.endpoint
    return { transport: new GatewayTransport(), endpoint }
  }

  if (streamAuth.mode === 'disabled') {
    throw new Error('Tính năng giọng nói chưa được bật trên hệ thống.')
  }

  throw new Error('Không nhận ra chế độ stream auth.')
}
