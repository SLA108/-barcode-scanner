
export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();
    const barcode = String(data.barcode || '').trim();

    if (!barcode || barcode.length > 200) {
      return Response.json(
        { success: false, error: '无效条形码' },
        { status: 400 }
      );
    }

    if (!env.APPS_SCRIPT_URL || !env.SCANNER_SECRET) {
      throw new Error('服务器尚未配置');
    }

    const body = new URLSearchParams({
      barcode: barcode,
      key: env.SCANNER_SECRET
    });

    const result = await fetch(env.APPS_SCRIPT_URL, {
      method: 'POST',
      body: body,
      redirect: 'follow'
    });

    const text = (await result.text()).trim();

    if (!result.ok || text !== 'OK') {
      throw new Error('Google Sheets 写入未确认');
    }

    return Response.json({ success: true });

  } catch (error) {
    console.error(error);
    return Response.json(
      { success: false, error: '保存失败，请检查后台日志' },
      { status: 500 }
    );
  }
}
