const SUPABASE_URL = 'https://atqlvyjscmkipnutcbtt.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'sb_publishable_UqgoOtmW-ky6FUpXpsVkHA__V5FoUtL';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Simpan kode ruangan collab (misal temanmu cukup masukin kode yang sama)
const ROOM_CODE = localStorage.getItem('fk_room') || 'TIM-UTAMA';

// --- FUNGSI LOAD DATA ---
async function fetchTodos() {
  const { data, error } = await db
    .from('todos')
    .select('*')
    .eq('room_code', ROOM_CODE)
    .order('created_at', { ascending: false });

  if (error) console.error('Gagal ambil todo:', error);
  return data || [];
}

// --- FUNGSI TAMBAH TODO ---
async function addTodoToSupabase(title, ownerName, ownerColor) {
  const { data, error } = await db
    .from('todos')
    .insert([{
      title,
      owner_name: ownerName,
      owner_color: ownerColor,
      room_code: ROOM_CODE,
      is_done: false
    }])
    .select();

  if (error) console.error('Gagal tambah todo:', error);
  return data;
}

// --- FUNGSI TOGGLE SELESAI ---
async function toggleTodoSupabase(id, isDone) {
  await db
    .from('todos')
    .update({ is_done: isDone })
    .eq('id', id);
}

// --- FUNGSI SIMPAN WAKTU STOPWATCH ---
async function saveFocusSession(taskTitle, durationSeconds, ownerName) {
  await db
    .from('focus_sessions')
    .insert([{
      task_title: taskTitle,
      duration_seconds: durationSeconds,
      owner_name: ownerName,
      room_code: ROOM_CODE
    }]);
}

// --- REALTIME LISTENER (Otomatis Update di HP Teman) ---
function subscribeRealtime(onDataChange) {
  db.channel('fokuskita-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'todos', filter: `room_code=eq.${ROOM_CODE}` },
      () => onDataChange('todos')
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'focus_sessions', filter: `room_code=eq.${ROOM_CODE}` },
      () => onDataChange('sessions')
    )
    .subscribe();
}

// Daftarkan Service Worker untuk PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js');
  });
}