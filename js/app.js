/**
 * Khởi chạy ứng dụng MedScore CĐHA
 */
(function () {
  'use strict';

  function bootstrap() {
    if (window.MedTools && typeof window.MedTools.init === 'function') {
      window.MedTools.init();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
