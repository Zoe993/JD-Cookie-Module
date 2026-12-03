// 京东 Cookie 获取脚本 (Surge)
// 触发：京东 App 的任意 API 请求 (api.m.jd.com/client.action)，打开京东 App 点一下就行
// 作用：从请求头 Cookie 里取出 pt_key 和 pt_pin，存起来并用通知显示，方便复制发给助手
// 只读 Cookie，不改请求、不改账号、不做签到。

const COOKIE_KEY = 'JD_COOKIE';

function safeDecode(s) {
  try { return decodeURIComponent(s); } catch (e) { return s; }
}

function main() {
  const headers = ($request && $request.headers) || {};
  const cookie = headers['Cookie'] || headers['cookie'] || '';

  const ptKey = (cookie.match(/pt_key=([^;]+)/) || [])[1];
  const ptPin = (cookie.match(/pt_pin=([^;]+)/) || [])[1];

  if (!ptKey || !ptPin) {
    console.log('[JD-Cookie] 请求里没有找到 pt_key / pt_pin，跳过');
    $done({});
    return;
  }

  const jdCookie = 'pt_key=' + ptKey + ';pt_pin=' + ptPin + ';';
  const prev = $persistentStore.read(COOKIE_KEY) || '';

  // 存起来（BoxJS 里能看到，Surge 日志里也有）
  $persistentStore.write(jdCookie, COOKIE_KEY);
  console.log('[JD-Cookie] 已保存: ' + jdCookie);

  // 只有新抓到或变了才弹通知，避免每次签到都弹
  if (prev !== jdCookie) {
    $notification.post(
      '京东Cookie已获取',
      '账号: ' + safeDecode(ptPin),
      jdCookie
    );
  } else {
    console.log('[JD-Cookie] 和上次一样，不再弹通知');
  }
  $done({});
}

main();
