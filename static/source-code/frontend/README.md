# SpeakApp Frontend

## Yêu cầu
- Node ≥ 20
- npm ≥ 10

## Chạy dev
1. Sao chép `.env.example` → `.env.local`, điền giá trị
2. `npm install`
3. `npm run dev` → http://localhost:5173

## Build production
```bash
npm run build      # → thư mục dist/
npm run preview    # xem trước build (cổng 4173)
```

## Biến môi trường quan trọng

| Biến | Ý nghĩa |
|---|---|
| `VITE_COGNITO_REGION` | Region AWS (vd `ap-northeast-1`) |
| `VITE_COGNITO_USER_POOL_ID` | User Pool ID |
| `VITE_COGNITO_CLIENT_ID` | App Client ID (SPA, không secret) |
| `VITE_COGNITO_DOMAIN` | Cognito domain (không có `https://`) |
| `VITE_DEV_API_TARGET` | URL API Gateway (chỉ dev, proxy `/api`) |
| `VITE_API_TOKEN_TYPE` | `access` hoặc `id` (mặc định `access`) |
| `VITE_VOICE_TRANSPORT` | `auto` (prod) hoặc `mock` (dev không có gateway) |
| `VITE_VOICE_GATEWAY_OVERRIDE` | WebSocket URL gateway (dev) |

## Đổi loại token
Nếu API Gateway nhận ID token: đặt `VITE_API_TOKEN_TYPE=id` trong `.env.local`.

## Cấu trúc thư mục
```
src/
├── api/          API client, types, hooks (react-query)
├── auth/         OIDC / Cognito (react-oidc-context)
├── voice/        Engine giọng nói: transport, capture, playback, recorder
├── pages/        Home, Talk, Sessions, History, Login, Callback...
├── components/   AppLayout, QuotaCard, TopicCard, ErrorBoundary, Toast...
└── lib/          format.ts, turns.ts
public/worklets/  AudioWorklet processor (pcm-capture.js)
```

## Test
```bash
npm test          # vitest
npm run lint      # oxlint
npx tsc -b        # typecheck
```

## Trang debug (chỉ dev)
- `/__health` — kiểm tra kết nối API
- `/__voice` — test voice engine với Mock (không cần gateway)
