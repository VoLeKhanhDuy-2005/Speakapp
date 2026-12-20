export const S = {
  // Lỗi chung
  errorGeneric: 'Có lỗi xảy ra, vui lòng thử lại.',
  errorNetwork: 'Lỗi mạng, vui lòng kiểm tra kết nối.',
  errorUnauthorized: 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.',
  retry: 'Thử lại',

  // Lỗi API cụ thể (docs/API-CONTRACT.md)
  errorInvalidTopic: 'Chủ đề không hợp lệ.',
  errorTopicNotFound: 'Chủ đề không còn tồn tại.',
  errorActiveSessionExists: 'Bạn đang có phiên nói chưa kết thúc (khoá tối đa 7 phút).',
  errorDuplicateRequestId: 'Yêu cầu bị trùng, đang thử lại...',
  errorDailyLimitExceeded: 'Bạn đã hết lượt nói hôm nay.',
  errorGlobalBusy: 'Hệ thống đang bận, vui lòng thử lại sau.',
  errorVoiceDisabled: 'Chức năng nói hiện đang tắt.',
  errorVoiceAuthNotAvailable: 'Lỗi cấp quyền giọng nói, vui lòng thử lại sau.',
  errorServiceUnavailable: 'Dịch vụ tạm không khả dụng, vui lòng thử lại sau.',

  // Talk page
  talkMicDenied: 'Trình duyệt chặn micro — vào Settings → cho phép microphone rồi bấm lại.',
  talkMicNotFound: 'Không tìm thấy microphone. Hãy cắm thiết bị và thử lại.',
  talkWearHeadphones: '🎧 Khuyến nghị đeo tai nghe để tránh vọng âm.',
  talkStart: 'Bắt đầu',
  talkEnd: 'Kết thúc',
  talkEndConfirm: 'Bạn mới nói được ít hơn 10 giây. Vẫn kết thúc?',
  talkAiListening: 'AI đang nghe...',
  talkAiSpeaking: 'AI đang nói...',
  talkNoContent: 'Chưa ghi nhận nội dung hội thoại.',
  talkNoContentHint: 'Khoá phiên sẽ tự hết trong tối đa 7 phút.',
  talkSendRetry: 'Gửi lại transcript',
  talkSending: 'Đang gửi...',
  talkPendingBanner: (id: string) => `Có bản sao lưu từ phiên ${id.slice(0, 8)}... chưa gửi.`,
  talkSendPending: 'Gửi bây giờ',
  errorSessionExpired: 'Phiên đã hết hạn.',
  errorMicDenied: 'Chưa cấp quyền micro.',
  errorGatewayTimeout: 'Không kết nối được Voice Gateway.',

  // Sessions / Results page
  resultsAnalyzing: 'AI đang phân tích bài nói của bạn…',
  resultsNoContent: 'Phiên này chưa có nội dung để phân tích.',
  resultsNoErrors: 'Không phát hiện lỗi nào 🎉',
  resultsSlow: 'Việc phân tích đang chậm hơn bình thường. Bạn có thể quay lại sau.',
  resultsEnqueueFailed: 'Phân tích thất bại. Thử gửi lại transcript.',
  resultsEnqueueNoData: 'Không còn dữ liệu để gửi lại. Phiên này sẽ không có kết quả phân tích.',
  resultsRetryAnalysis: 'Thử gửi lại',
  resultsCheckAgain: 'Kiểm tra lại',
  resultsPracticeAgain: 'Luyện lại chủ đề này',

  // History page
  historyEmpty: 'Bạn chưa có phiên luyện nói nào.',
  historyNote: 'Chỉ hiển thị 20 phiên gần nhất.',
  historyExpired: 'Hết hạn',
  historyActive: 'Đang mở',
  historyCompleted: 'Đã hoàn tất',
} as const
