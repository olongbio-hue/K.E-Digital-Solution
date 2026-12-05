export interface TelegramSendResult {
  configured: boolean;
  sent: boolean;
  message: string;
}

export interface TelegramDiagnosticStatus {
  configured: boolean;
  botReachable: boolean;
  chatReachable: boolean;
  botUsername: string | null;
  chatType: string | null;
  detail: string;
}

/**
 * Server-side Telegram Bot notification dispatcher.
 * Uses TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID from process.env only.
 */
export async function sendTelegramNotification(text: string): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    return {
      configured: false,
      sent: false,
      message:
        'Maklumat Telegram Bot (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID) belum ditetapkan. Rekod disimpan tanpa penghantaran amaran Telegram.',
    };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: text.slice(0, 4000),
        disable_web_page_preview: true,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error('Telegram API error:', response.status, errBody);
      return {
        configured: true,
        sent: false,
        message: 'Telegram Bot dikonfigurasikan, tetapi penghantaran mesej gagal. Sila semak Token Bot dan Chat ID (pastikan anda sudah tekan /start pada bot).',
      };
    }

    return {
      configured: true,
      sent: true,
      message: 'Notifikasi Telegram berjaya dihantar kepada Bot Pentadbir.',
    };
  } catch (error) {
    console.error('Telegram network error:', error);
    return {
      configured: true,
      sent: false,
      message: 'Ralat rangkaian semasa menghubungi API Telegram Bot.',
    };
  }
}

/**
 * Verifies TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID safely without sending spam or leaking secrets.
 */
export async function checkTelegramStatus(): Promise<TelegramDiagnosticStatus> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    return {
      configured: false,
      botReachable: false,
      chatReachable: false,
      botUsername: null,
      chatType: null,
      detail: 'TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID belum ditetapkan di Secrets.',
    };
  }

  try {
    const meRes = await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/getMe`);
    const meJson = (await meRes.json()) as {
      ok?: boolean;
      result?: { username?: string };
      description?: string;
    };

    if (!meRes.ok || !meJson.ok) {
      return {
        configured: true,
        botReachable: false,
        chatReachable: false,
        botUsername: null,
        chatType: null,
        detail: 'Token Bot Telegram tidak sah atau tidak dapat disahkan.',
      };
    }

    const botUsername = meJson.result?.username ? `@${meJson.result.username}` : null;

    const chatRes = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/getChat?chat_id=${encodeURIComponent(chatId)}`
    );
    const chatJson = (await chatRes.json()) as {
      ok?: boolean;
      result?: { type?: string };
      description?: string;
    };

    if (!chatRes.ok || !chatJson.ok) {
      return {
        configured: true,
        botReachable: true,
        chatReachable: false,
        botUsername,
        chatType: null,
        detail: `Bot ${botUsername || ''} aktif, tetapi Chat ID belum dapat dicapai (sila tekan /start pada bot Telegram anda terlebih dahulu).`,
      };
    }

    return {
      configured: true,
      botReachable: true,
      chatReachable: true,
      botUsername,
      chatType: chatJson.result?.type || 'private',
      detail: `Bot ${botUsername || ''} dan Chat ID bersambung dan sedia menghantar notifikasi.`,
    };
  } catch (error) {
    console.error('Telegram status check error:', error);
    return {
      configured: true,
      botReachable: false,
      chatReachable: false,
      botUsername: null,
      chatType: null,
      detail: 'Ralat rangkaian semasa mengesahkan Telegram Bot.',
    };
  }
}

export function getIntegrationReadiness() {
  return {
    supabaseServer: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
    supabaseClient: Boolean(process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY),
    telegramBot: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
  };
}
