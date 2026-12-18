// Expo push notifications (works for both Android and iPhone builds).
export type PushMessage = { to: string; title: string; body: string; data?: Record<string, unknown>; sound?: 'default' };

export async function sendPush(messages: PushMessage[]) {
  const valid = messages.filter((m) => /^Expo(nent)?PushToken\[.+\]$/.test(m.to));
  for (let i = 0; i < valid.length; i += 100) {
    const chunk = valid.slice(i, i + 100).map((m) => ({ sound: 'default', priority: 'high', channelId: 'mooves', ...m }));
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(chunk),
    });
    if (!res.ok) console.error('Expo push failed', res.status, await res.text());
  }
}

export function rands(cents: number) {
  return 'R' + Math.round(cents / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
