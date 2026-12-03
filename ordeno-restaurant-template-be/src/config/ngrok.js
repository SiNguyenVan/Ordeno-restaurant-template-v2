const ngrok = require('@ngrok/ngrok');

let listener = null;
let publicUrl = null;

async function startNgrok(port) {
  const isEnabled =
    process.env.ENABLE_NGROK === 'true' ||
    (process.env.ENABLE_NGROK !== 'false' && process.env.NODE_ENV !== 'production');

  if (!isEnabled) {
    return null;
  }

  const authtoken = process.env.NGROK_AUTHTOKEN?.trim();
  if (!authtoken) {
    return null;
  }

  try {
    const config = {
      addr: Number(port),
      authtoken,
    };

    const domain = process.env.NGROK_DOMAIN?.trim();
    if (domain) {
      config.domain = domain;
    }

    listener = await ngrok.forward(config);
    publicUrl = listener.url();

    console.log(`[Ngrok] Public URL: ${publicUrl}`);
    console.log(`[Ngrok] PayU Webhook: ${publicUrl}/api/payu/webhook`);
    console.log(`[Ngrok] Stuart Webhook: ${publicUrl}/api/stuart/webhook`);

    return publicUrl;
  } catch (error) {
    console.error('[Ngrok] Nie udało się uruchomić tunelu:', error.message);
    return null;
  }
}

async function stopNgrok() {
  try {
    if (listener) {
      await listener.close();
      listener = null;
    }
    await ngrok.disconnect();
    publicUrl = null;
  } catch (error) {
    // Bỏ qua lỗi khi đóng tunnel trong quá trình tắt server
  }
}

function getNgrokUrl() {
  return publicUrl;
}

module.exports = {
  startNgrok,
  stopNgrok,
  getNgrokUrl,
};
