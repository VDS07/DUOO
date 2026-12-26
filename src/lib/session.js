export function getSessionId() {
  try {
    let id = localStorage.getItem('duocode_session_id');
    if (!id) {
      id = `dc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('duocode_session_id', id);
    }
    return id;
  } catch {
    return `dc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getSavedName() {
  try {
    return localStorage.getItem('duocode_player_name') || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name) {
  try {
    localStorage.setItem('duocode_player_name', String(name || '').trim().slice(0, 14));
  } catch {
    // ignore
  }
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generatePreviewCode() {
  let out = '';
  for (let i = 0; i < 5; i++) {
    out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return out;
}
