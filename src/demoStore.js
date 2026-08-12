export const DEMO_STORAGE_KEY = 'edubloom-demo-v4'

export const DEFAULT_DEMO_DATA = {
  points: 1250,
  completedMissions: ['การบ้านสมการเชิงเส้น'],
  submissions: [{ id: 'submission-seed', assignment: 'การบ้านสมการเชิงเส้น', method: 'online', methodLabel: 'ส่งออนไลน์', fileName: 'linear-equation.jpg', submittedAt: 'วันนี้ 09:21', status:'submitted' }],
  reviewedAssignments: [],
  customAssignments: [],
  wellbeing: { score: null, level: 'ยังไม่ประเมิน', color: 'green', updatedAt: null },
  readinessHistory: [],
  aptitude: { result: null, careers: [], tracks: [], profile: null, updatedAt: null },
  aiUsage: [],
  teacherAiHistory: [],
  characterStyle: 'leaf',
  streak: 7,
  dailyRewardClaimed: false,
  avatar: { skin:'peach', hair:'bob', outfit:'mint', accessory:'leaf', backdrop:'meadow' },
  avatarPreset: 'a-1',
  history: [
    { id: 'seed-1', type: 'mission', title: 'ส่งการบ้านสมการเชิงเส้น', detail: 'ส่งออนไลน์ · +50 คะแนน', at: 'วันนี้ 09:21' },
  ],
}

const cleanProductText = value => typeof value === 'string'
  ? value
      .replace(/mock\s*rag/gi, 'BloomAI')
      .replace(/\brag\b/gi, 'เนื้อหาในบทเรียน')
      .replace(/\bllm\b/gi, 'BloomAI')
      .replace(/\breadiness\b/gi, 'ความพร้อม')
      .replace(/\bquiz\b/gi, 'แบบทดสอบ')
      .replace(/\btimeline\b/gi, 'ประวัติกิจกรรม')
      .replace(/เลือกลุคสำเร็จในห้องแต่งตัวแล้ว/g, 'เปลี่ยนลุคแล้ว')
  : value

const cleanSavedData = value => {
  if (Array.isArray(value)) return value.map(cleanSavedData)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,cleanSavedData(item)]))
  return cleanProductText(value)
}

export function loadDemoData() {
  try {
    const saved = cleanSavedData(JSON.parse(window.localStorage.getItem(DEMO_STORAGE_KEY)))
    return saved ? { ...DEFAULT_DEMO_DATA, ...saved, avatar:{...DEFAULT_DEMO_DATA.avatar,...saved.avatar}, submissions: saved.submissions || DEFAULT_DEMO_DATA.submissions, customAssignments: saved.customAssignments || [], reviewedAssignments:saved.reviewedAssignments || [], readinessHistory:saved.readinessHistory || [], aiUsage:saved.aiUsage || [], teacherAiHistory:saved.teacherAiHistory || [] } : DEFAULT_DEMO_DATA
  } catch {
    return DEFAULT_DEMO_DATA
  }
}

export function saveDemoData(data) {
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data))
}

export function makeHistory(type, title, detail) {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type, title, detail, at: new Date().toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) }
}
