import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle, ArrowRight, Bell, BookOpen, Bot, BrainCircuit, CalendarDays,
  Check, CheckCircle2, ChevronDown, ClipboardCheck, Clock3, Download, FileText, Gift,
  GraduationCap, Heart, Home, LayoutDashboard, Leaf, Menu, MessageCircle,
  Camera, Hand, ImagePlus, Laptop, Mic, MoreHorizontal, Music2, Palette, Paperclip, Search, Send, Settings, Smile, Meh, Frown, Sprout, Star,
  Target, Trophy, Upload, UserRound, UsersRound, XCircle, RotateCcw, History, Volume2, VolumeX, Shuffle,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_DEMO_DATA, loadDemoData, makeHistory, saveDemoData } from './demoStore'
import { loadMusicEnabled, loadMusicVolume, loadSfxVolume, loadSoundEnabled, playSfx, saveMusicEnabled, saveMusicVolume, saveSfxVolume, saveSoundEnabled } from './sound'
import { answerFromLesson, getAssignments, interestProfiles, teacherAiOutputs } from './learningEngine'

const ease = [0.22, 1, 0.36, 1]
const enter = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: .45, ease } }

function Brand({ compact = false }) {
  return <div className="brand">
    <span className="brand-mark"><img src="/bloom-mascot.png" alt="Bloom mascot" /></span>
    <div><strong>EduBloom</strong>{!compact && <small>เรียนรู้ เติบโต อย่างเข้าใจ</small>}</div>
  </div>
}

const DEFAULT_AVATAR_PRESET = 'a-1'
const PRESET_ALIGNMENT = {
  'a-0':[-8.34,-.25],'a-1':[2.64,-1.26],'a-2':[7.38,-2.23],'a-3':[10.29,-1.06],
  'a-4':[-6.41,.64],'a-5':[3.42,2.4],'a-6':[7.63,3.63],'a-7':[10.43,2.56],
  'a-8':[-5.39,5],'a-9':[3.55,5.88],'a-10':[8,4.46],'a-11':[14.12,2.66],
  'b-0':[-9.91,.69],'b-1':[.41,.91],'b-2':[1.91,.15],'b-3':[18.35,-1.72],
  'b-4':[-8.79,3.25],'b-5':[.71,1.01],'b-6':[7.45,2.45],'b-7':[17.83,3.03],
  'b-8':[-8.12,4.05],'b-9':[2.07,4.66],'b-10':[8.6,5.04],'b-11':[19.17,4.02],
  'c-0':[-13.87,-4.29],'c-1':[-3.88,-2.64],'c-2':[4.06,-.3],'c-3':[15.42,-2.34],
  'c-4':[-14.73,1.93],'c-5':[-3.56,3.8],'c-6':[4.51,-.02],'c-7':[16.64,-.31],
  'c-8':[-12.38,4.52],'c-9':[-1.95,7.25],'c-10':[7.57,7.24],'c-11':[17.21,6.33],
  'd-1':[-5.65,-.57],'d-2':[4.21,-3.28],'d-3':[14.57,-4.31],
  'd-4':[-13.66,.05],'d-5':[-3.72,-2.89],'d-6':[5.89,-1.62],'d-7':[18.19,2.28],
  'd-8':[-8.18,4.82],'d-9':[-2.31,2.25],'d-10':[9.44,4.82],'d-11':[17.52,4.94],
  'e-0':[-12.49,-2.68],'e-1':[-.57,-1.98],'e-2':[5.99,-.9],'e-3':[13.66,-1.42],
  'e-4':[-10.17,-.4],'e-5':[-5.14,-.06],'e-6':[6.18,2.6],'e-7':[14.5,-.63],
  'e-8':[-9.35,4.71],'e-9':[-1.61,5.22],'e-10':[3.25,3.45],'e-11':[17.35,3.6],
}
const AVATAR_PRESETS = [
  ['a',0,'นักสำรวจ'],['a',1,'นักอ่าน'],['a',2,'นักวิทย์'],['a',3,'ศิลปิน'],['a',4,'นักปลูก'],['a',5,'นักกีฬา'],['a',6,'นักดนตรี'],['a',7,'นักบินอวกาศ'],['a',8,'เชฟน้อย'],['a',9,'ลูกเสือธรรมชาติ'],['a',10,'นักประดิษฐ์'],['a',11,'ผู้นำใจดี'],
  ['b',0,'ผู้พิทักษ์ป่า'],['b',1,'วันฝนพรำ'],['b',2,'นักอ่านอบอุ่น'],['b',3,'ผีเสื้อสวนดอกไม้'],['b',4,'ช่างภาพน้อย'],['b',5,'แฟนไดโนเสาร์'],['b',6,'นักสำรวจทะเล'],['b',7,'เทศกาลดอกไม้'],['b',8,'นักฝันก้อนเมฆ'],['b',9,'ชมรมหุ่นยนต์'],['b',10,'แคมป์ปิง'],['b',11,'ดาวเด่นห้องเรียน'],
  ['c',0,'ผึ้งน้อย'],['c',1,'กบสายฝน'],['c',2,'ทานตะวัน'],['c',3,'พ่อมดหนังสือ'],['c',4,'จิ้งจอกป่า'],['c',5,'ชมรมแพนด้า'],['c',6,'มังกรเขียว'],['c',7,'อวกาศสีเหลือง'],['c',8,'ฮีโร่รักษ์โลก'],['c',9,'คุณหมอน้อย'],['c',10,'นักอบขนม'],['c',11,'ศิลปินเทศกาล'],
  ['d',1,'จังหวะกลองไม้'],['d',2,'เกมเมอร์เงา'],['d',3,'พ่อมดกล้วย'],['d',4,'คาปิบาร่านักเดินทาง'],['d',5,'อัศวินพิกเซล'],['d',6,'เอเลี่ยนห้องเรียน'],['d',7,'ผู้พิทักษ์เมฆ'],['d',8,'เชฟราเมน'],['d',9,'สเกตไซเบอร์'],['d',10,'ผู้พิทักษ์เห็ด'],['d',11,'แมงกะพรุนทะเล'],
  ['e',0,'นักดำน้ำทองเหลือง'],['e',1,'นักวิทย์ภูเขาไฟ'],['e',2,'คาวบอยอวกาศ'],['e',3,'มอนสเตอร์สามเขา'],['e',4,'ผู้ดูแลผึ้ง'],['e',5,'นักเดินทางข้ามเวลา'],['e',6,'เทศกาลผลไม้'],['e',7,'หุ่นยนต์กล่อง'],['e',8,'นักสืบจิ๋ว'],['e',9,'แอกโซลอเติล'],['e',10,'นักบินมังกร'],['e',11,'จอมเวทกาแล็กซี'],
].map(([sheet,index,label])=>{
  const id=`${sheet}-${index}`
  const [shiftX,shiftY]=PRESET_ALIGNMENT[id] || [0,0]
  return {id,sheet,index,label,shiftX,shiftY}
})

function PresetAvatar({ preset, size = 'mini', label = 'อวตารนักเรียน' }) {
  const item=AVATAR_PRESETS.find(value=>value.id===preset) || AVATAR_PRESETS[0]
  return <span className={`preset-avatar preset-${size}`} role="img" aria-label={label}><span className="preset-sprite" aria-hidden="true" style={{'--preset-image':`url('/avatar-assets/wardrobe-collection-${item.sheet}.png')`,'--preset-x':`${(item.index%4)*33.333}%`,'--preset-y':`${Math.floor(item.index/4)*50}%`,'--preset-shift-x':`${item.shiftX}%`,'--preset-shift-y':`${item.shiftY}%`}}/></span>
}

function StudentAvatar({ preset = null, size = 'mini', label = 'อวตารนักเรียน' }) {
  return <PresetAvatar preset={preset || DEFAULT_AVATAR_PRESET} size={size} label={label}/>
}

function Avatar({ name = 'น้องพิมพ์', small = false, config = null, preset = null }) {
  if (config || preset) return <StudentAvatar config={config} preset={preset} size={small?'tiny':'mini'} label={name}/>
  return <div className={`avatar ${small ? 'small' : ''}`} aria-label={name}><UserRound size={small ? 19 : 25} strokeWidth={1.8}/></div>
}

const bloomIconPosition = { book:'0% 0%', heart:'33.333% 0%', palette:'66.667% 0%', clipboard:'100% 0%', star:'0% 100%', brain:'33.333% 100%', clock:'66.667% 100%', trophy:'100% 100%' }
const bloomIconAlignment = {
  book:[-.083,-.118,.99], heart:[-.036,-.086,1.06], palette:[.016,-.1,1.04], clipboard:[.107,-.092,.9],
  star:[-.081,.089,1.03], brain:[-.049,.08,.93], clock:[.003,.071,.94], trophy:[.076,.103,.98],
}
const bloomPosePosition = { wave:'0% 0%', reward:'50% 0%', care:'100% 0%', celebrate:'0% 100%', think:'50% 100%', point:'100% 100%' }

function BloomIcon({ name, size = 'md', label = '' }) {
  const [x,y,scale]=bloomIconAlignment[name] || [0,0,1]
  return <span className={`bloom-icon icon-${name} ${size}`} style={{'--bloom-position':bloomIconPosition[name],'--bloom-x':`${x*100}%`,'--bloom-y':`${y*100}%`,'--bloom-scale':scale}} role={label ? 'img' : undefined} aria-label={label || undefined} />
}

function MascotPose({ pose = 'wave', className = '', label = 'Bloom' }) {
  return <span className={`mascot-pose ${className}`} style={{ backgroundPosition:bloomPosePosition[pose] }} role="img" aria-label={label} />
}

function RoleSwitch({ role, setRole, soundEnabled, toggleSound, openAudioSettings, musicPlaying }) {
  return <div className="role-controls"><div className="role-switch" aria-label="เลือกมุมมอง">
    <button className={role === 'student' ? 'active' : ''} onClick={() => setRole('student')}><GraduationCap size={16} /> นักเรียน</button>
    <button className={role === 'teacher' ? 'active' : ''} onClick={() => setRole('teacher')}><LayoutDashboard size={16} /> ครู</button>
  </div><button className={`sound-toggle ${musicPlaying?'playing':''}`} aria-label={role === 'student' ? musicPlaying?'ตั้งค่าเสียงนักเรียน เพลงกำลังเล่น':'ตั้งค่าเสียงนักเรียน' : soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'} onClick={role === 'student' ? openAudioSettings : toggleSound}>{soundEnabled ? <Volume2 size={17}/> : <VolumeX size={17}/>} {role==='student'&&musicPlaying&&<i/>}</button></div>
}

const BACKGROUND_MUSIC = '/music/medieval-travelers-journey.mp3'

function BackgroundMusicPlayer({ enabled, volume, onPlayingChange }) {
  const audio = useRef(null)
  useEffect(() => {
    const player = audio.current
    if (!player) return
    player.volume = Math.min(volume / 100, .4)
    if (!enabled) { player.pause(); return }
    const start = () => player.play().catch(() => {})
    start()
    window.addEventListener('pointerdown', start, {once:true, capture:true})
    window.addEventListener('keydown', start, {once:true, capture:true})
    window.addEventListener('edubloom:play-music', start)
    return () => {
      window.removeEventListener('pointerdown', start, true)
      window.removeEventListener('keydown', start, true)
      window.removeEventListener('edubloom:play-music', start)
    }
  }, [enabled, volume])
  return <audio ref={audio} src={BACKGROUND_MUSIC} loop preload="metadata" aria-hidden="true" onPlay={()=>onPlayingChange(true)} onPause={()=>onPlayingChange(false)}/>
}

function PointsPill({ points = 0, onClick }) {
  return <motion.button className="points-pill" aria-label="เปิดร้านแลกแต้ม" onClick={onClick} key={points} initial={{scale:.9}} animate={{scale:1}}><span><Star size={13} fill="currentColor" /></span><b>{points.toLocaleString()}</b></motion.button>
}

const studentNav = [
  ['home', 'book', 'หน้าหลัก'], ['missions', 'clipboard', 'ภารกิจ'], ['plus', 'star', ''],
  ['ai', 'brain', 'BloomAI'], ['profile', 'heart', 'โปรไฟล์'],
]

function StudentShell({ active, setActive, openModal, children }) {
  const mainRef = useRef(null)
  useEffect(() => { mainRef.current?.scrollTo({top:0,behavior:'instant'}) }, [active])
  return <motion.div className="phone" initial={{ opacity: 0, scale: .97, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .55, ease }}>
    <div className="phone-status"><span>9:41</span><span>▮▮▮  ◉  ▰</span></div>
    <main ref={mainRef} className="student-main">{children}</main>
    <nav className="bottom-nav">
      {studentNav.map(([id, icon, label]) => id === 'plus'
        ? <button key={id} className="nav-plus" aria-label="เพิ่ม" onClick={() => openModal('quick')}><Star className="nav-star" size={28} strokeWidth={2.2} fill="currentColor" /></button>
        : <button key={id} className={active === id ? 'active' : ''} onClick={() => setActive(id)}><BloomIcon name={icon} size="nav" /><small>{label}</small></button>)}
    </nav>
  </motion.div>
}

function StudentHeader({ points = 0, openModal, openRewards, demo }) {
  return <header className="student-header">
    <div className="hello"><Avatar config={demo.avatar} preset={demo.avatarPreset}/><div><small>สวัสดีครับ</small><strong>น้องพิมพ์</strong><p>ม.2/3 · โรงเรียนศรีวิทยา</p></div></div>
    <div className="student-header-actions"><PointsPill points={points} onClick={openRewards}/><button className="icon-button has-dot" aria-label="การแจ้งเตือนนักเรียน" onClick={() => openModal('notifications')}><Bell size={20} /><i /></button></div>
  </header>
}

function ProgressRing({ value = 75 }) {
  return <div className="progress-ring" style={{ '--value': `${value * 3.6}deg` }}><div><b>{value}%</b><small>สัปดาห์นี้</small></div></div>
}

function HomeScreen({ openMiniGame, openModal, showMissions, openWellbeing, openRewards, points = 0, demo }) {
  const missionCount = Math.min(3, demo.completedMissions.length + (demo.wellbeing.updatedAt ? 1 : 0) + (demo.aptitude.result ? 1 : 0))
  return <motion.div className="screen" key="home" {...enter}>
    <StudentHeader points={points} openModal={openModal} openRewards={openRewards} demo={demo} />
    <section className="today-overview glass"><div className="section-title"><h3>ภาพรวมวันนี้</h3><button onClick={showMissions}>ดูทั้งหมด</button></div><div className="today-stat-grid">{[
      ['book','เรียน',3,'คาบ'],['clipboard','การบ้าน',2,'ชิ้น'],['heart','ส่งแล้ว',demo.submissions.length,'ชิ้น'],['star','คะแนนวันนี้',demo.history.filter(item=>item.at?.includes('วันนี้')).length*20,'แต้ม']
    ].map(([icon,label,value,unit])=><button key={label} onClick={label==='คะแนนวันนี้'?openRewards:showMissions}><BloomIcon name={icon} size="sm"/><span>{label}</span><b>{value}<small>{unit}</small></b></button>)}</div></section>
    <section className="daily-card glass">
      <div className="section-heading"><div><small>เป้าหมายวันนี้</small><h2>ไปให้ครบ 3 ภารกิจนะ!</h2></div><span className="fraction">{missionCount}/3</span></div>
      <div className="mission-mini-list">
        <button className="mission-mini-action" onClick={() => openModal('submit')}><BloomIcon name="clipboard" size="sm" label="ส่งภารกิจ"/><span><b>ส่งภารกิจ</b><small>{demo.completedMissions.at(-1) || 'โจทย์สมการเชิงเส้น'}</small></span>{demo.completedMissions.length ? <CheckCircle2 size={19} /> : <ArrowRight size={18} />}</button>
        <button className="mission-mini-action" onClick={openWellbeing}><BloomIcon name="heart" size="sm" label="เช็กความพร้อม"/><span><b>เช็กความพร้อมการเรียน</b><small>{demo.wellbeing.updatedAt ? `${demo.wellbeing.level} · ตอบแล้ว` : 'สั้น ๆ ทุก 3–4 วัน'}</small></span>{demo.wellbeing.updatedAt ? <CheckCircle2 size={19} /> : <ArrowRight size={18} />}</button>
        <button className="mission-mini-action" onClick={openMiniGame}><BloomIcon name="palette" size="sm" label="สำรวจตัวตน"/><span><b>ความถนัดและอาชีพ</b><small>{demo.aptitude.result || 'ค้นหาสิ่งที่ชอบผ่านมินิเกม'}</small></span>{demo.aptitude.result ? <CheckCircle2 size={19} /> : <ArrowRight size={18} />}</button>
      </div>
    </section>
    <section className="level-card">
      <div className="level-copy"><span>เลเวลของคุณ</span><h2>Lv. 12</h2><p>นักเรียนไฟแรง</p></div>
      <MascotPose pose="reward" className="level-mascot" label="Bloom ถือดาวรางวัล" />
      <div className="xp"><motion.i style={{width:'74%',transformOrigin:'left'}} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: .48, delay: .08, ease }} /><span>2,450 / 3,000 XP</span></div>
    </section>
    <div className="stat-pair"><motion.div key={points} initial={{backgroundColor:'#fff3bd'}} animate={{backgroundColor:'rgba(255,255,255,.78)'}} transition={{duration:.7}}><span>แต้มสะสม</span><b>{points.toLocaleString()}</b></motion.div><div><span>อันดับในห้อง</span><b>5 <small>จาก 40 คน</small></b></div></div>
    <section>
      <div className="section-title"><h3>แนะนำสำหรับคุณ</h3><button onClick={showMissions}>ดูทั้งหมด</button></div>
      <motion.button className="recommend-card" whileTap={{ scale: .985 }} onClick={openMiniGame}>
        <MascotPose pose="point" className="recommend-mascot" label="Bloom ชวนเล่นเกม"/><div><small>สำรวจตนเอง · มินิเกม 10 นาที</small><b>ความถนัดสู่เส้นทางอาชีพ</b><p>ค้นหาสิ่งที่ชอบผ่านการเลือกกิจกรรม</p></div><span className="start-chip">เริ่มเล่น</span>
      </motion.button>
    </section>
  </motion.div>
}

const missionGroups = [
  { title: 'งานที่ต้องทำ', items: [
    ['การบ้านสมการเชิงเส้น', 'โจทย์สมการเชิงเส้น · 20 ข้อ', 'ส่งแล้ว', 'green', 'book'],
    ['แบบทดสอบท้าทายสมอง', '5 ด่าน · คอมโบและโบนัสคะแนน', '+80 แต้ม', 'cyan', 'brain'],
    ['เช็กความพร้อมการเรียน', 'คำถามสั้น ๆ ทุก 3–4 วัน', 'ทำแล้ว', 'rose', 'heart'],
    ['กิจกรรมความสนใจ', 'สำรวจอาชีพที่เหมาะกับคุณ', 'ทำแล้ว', 'violet', 'palette'],
  ]},
  { title: 'กิจกรรมเสริม', items: [
    ['อ่าน 20 นาที/วัน', 'อ่านแล้ว 12 / 20 นาที', '+20 แต้ม', 'lime', 'clock'],
    ['ทดลองวิทย์แสนสนุก', 'ภารกิจใหม่ประจำสัปดาห์', '+40 แต้ม', 'cyan', 'brain'],
  ]},
]

function MissionsScreen({ notify, openRewards, goHome, demo, onComplete }) {
  const months = ['พฤษภาคม 2569', 'มิถุนายน 2569', 'กรกฎาคม 2569']
  const [monthIndex, setMonthIndex] = useState(0)
  const [tab, setTab] = useState('ทั้งหมด')
  const completed = [...demo.completedMissions, ...(demo.wellbeing.updatedAt?['เช็กความพร้อมการเรียน']:[]), ...(demo.aptitude.result?['กิจกรรมความสนใจ']:[])]
  const allGroups = missionGroups.map((group,index)=>index===0?{...group,items:[...(demo.customAssignments||[]).map(item=>[item.title,`${item.subject} · กำหนด ${item.due}`,'ใหม่','cyan','clipboard']),...group.items]}:group)
  const groups = allGroups.map(group=>({...group,items:group.items.filter(([name])=>tab==='ทั้งหมด'||(tab==='การบ้าน'&&!['แบบทดสอบท้าทายสมอง','เช็กความพร้อมการเรียน','กิจกรรมความสนใจ','อ่าน 20 นาที/วัน','ทดลองวิทย์แสนสนุก'].includes(name))||(tab==='แบบทดสอบ'&&['แบบทดสอบท้าทายสมอง','เช็กความพร้อมการเรียน','กิจกรรมความสนใจ'].includes(name))||(tab==='กิจกรรม'&&['อ่าน 20 นาที/วัน','ทดลองวิทย์แสนสนุก'].includes(name)))})).filter(group=>group.items.length)
  return <motion.div className="screen" key="missions" {...enter}>
    <div className="simple-top"><button className="icon-button" aria-label="กลับหน้าหลัก" onClick={goHome}><ArrowRight className="back" size={20} /></button><h2>ภารกิจประจำเดือน</h2><button className="icon-button" aria-label="เลือกเดือนภารกิจ" onClick={() => setMonthIndex(value => (value + 1) % months.length)}><CalendarDays size={19} /></button></div>
    <p className="month-label">{months[monthIndex]}</p>
    <div className="mission-filter-tabs" role="tablist" aria-label="ประเภทภารกิจ">{['ทั้งหมด','การบ้าน','แบบทดสอบ','กิจกรรม'].map(label=><button role="tab" aria-selected={tab===label} className={tab===label?'active':''} key={label} onClick={()=>setTab(label)}>{label}</button>)}</div>
    <section className="monthly-progress glass">
      <div><small>ความคืบหน้า</small><b>7/9 <span>เสร็จสิ้น</span></b></div><BloomIcon name="trophy" size="sm" label="รางวัลประจำเดือน"/>
      <div className="bar"><motion.i style={{width:'78%',transformOrigin:'left'}} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: .45, ease }} /></div>
    </section>
    {groups.map(group => <section className="mission-group" key={group.title}>
      <h3>{group.title}</h3>
      <div className="mission-list glass">{group.items.map(([name, desc, tag, color, icon], i) => { const submitted=demo.submissions?.find(item=>item.assignment===name); const reviewed=demo.reviewedAssignments?.includes(name); const status=reviewed?'ตรวจแล้ว':submitted?'ส่งแล้ว':completed.includes(name)?'สำเร็จ':'รอส่ง'; return <motion.button className={`mission-row ${completed.includes(name) ? 'completed' : ''}`} key={name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .08 * i }} onClick={() => onComplete(name, Number(tag.match(/\d+/)?.[0] || 30))}>
        <BloomIcon name={completed.includes(name) ? 'star' : icon} size="sm" label={name}/><div><b>{name}</b><small>{submitted?`${submitted.methodLabel}${submitted.fileName?` · ${submitted.fileName}`:''}`:completed.includes(name)?'บันทึกความคืบหน้าแล้ว':desc}</small></div><span className={`task-tag status-${status==='ตรวจแล้ว'?'reviewed':status==='ส่งแล้ว'?'submitted':'pending'}`}>{status}</span>
      </motion.button>})}</div>
    </section>)}
    <button className="reward-strip" onClick={openRewards}><BloomIcon name="trophy" size="sm"/><span><b>ดูรางวัลและสิทธิพิเศษ</b><small>ใช้แต้มแลกของรางวัลที่ชอบ</small></span><ArrowRight size={18} /></button>
  </motion.div>
}

const aiActions = [['book', 'อธิบายการบ้านนี้', 'อธิบายแบบเข้าใจง่าย'], ['clipboard', 'สรุปเนื้อหาในงาน', 'ย่อให้เข้าใจใน 1 นาที'], ['star', 'ช่วยสอนฝึกทำเพิ่ม', 'ให้คำใบ้โดยไม่เฉลยทันที'], ['brain', 'แนะนำวิธีเริ่มงาน', 'วางแผนจากกำหนดส่ง']]

function AIScreen({ notify, goHome, demo, onAIUsage }) {
  const [answer, setAnswer] = useState(null)
  const [question, setQuestion] = useState('')
  const [attachments, setAttachments] = useState([])
  const [attachMenu, setAttachMenu] = useState(false)
  const assignments = getAssignments(demo)
  const [selectedWork, setSelectedWork] = useState(assignments[0]?.title)
  const ask = prompt => {
    const result = answerFromLesson(prompt, demo, selectedWork)
    setAnswer(result)
    onAIUsage({topic:result.title,assignment:result.source?.assignment || 'นอกขอบเขต',blocked:result.blocked})
    notify(result.blocked ? 'BloomAI ปฏิเสธคำถามนอกบทเรียนแล้ว' : 'BloomAI ตอบจากเอกสารครูแล้ว', result.blocked ? 'info' : 'success', 'ai')
  }
  const chooseAction = (title) => {
    ask(title)
  }
  const addAttachment = (event, type) => {
    const file = event.target.files?.[0]
    if (!file) return
    setAttachments(items => [...items.filter(item => item.type !== type), {type, name:file.name, size:file.size}])
    setAttachMenu(false)
    notify(type === 'file' ? 'แนบไฟล์แล้ว' : 'แนบรูปแล้ว', 'success')
    event.target.value = ''
  }
  const sendQuestion = () => {
    if (!question.trim() && !attachments.length) { notify('พิมพ์คำถามหรือแนบงานก่อนส่งนะครับ', 'info'); return }
    const attachmentText = attachments.length ? ` ไฟล์แนบ: ${attachments.map(item => item.name).join(', ')}` : ''
    ask(`${question.trim() || 'ช่วยอธิบายงานที่แนบ'}${attachmentText}`)
    setQuestion('')
    setAttachments([])
  }
  return <motion.div className="screen ai-screen" key="ai" {...enter}>
    <div className="simple-top"><button className="icon-button" aria-label="กลับหน้าหลัก" onClick={goHome}><ArrowRight className="back" size={20} /></button><h2>BloomAI ช่วยเรียน</h2><span /></div>
    <div className="ai-hero"><motion.div className="bot-orb" animate={{ y: [0, -7, 0], rotate: [0, 1.5, -1.5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}><MascotPose pose="wave" className="ai-mascot" label="BloomAI โบกมือทักทาย"/></motion.div><span className="orbit o1" /><span className="orbit o2" /></div>
    <div className="ai-greeting glass"><h3>สวัสดีครับ! ผม BloomAI</h3><p>ผู้ช่วยสำหรับงานและบทเรียนที่คุณครูมอบหมายในห้องนี้</p></div>
    <label className="ai-source-picker"><span><ShieldIcon/> เลือกงานอ้างอิง</span><select aria-label="เลือกงานอ้างอิง BloomAI" value={selectedWork} onChange={e=>setSelectedWork(e.target.value)}>{assignments.map(item=><option key={item.id}>{item.title}</option>)}</select></label>
    <div className="ai-scope"><ShieldIcon/><span><b>ช่วยตอบจากบทเรียนของห้องนี้</b><small>BloomAI ใช้โจทย์ เอกสาร และคำชี้แจงที่คุณครูแนบกับงานที่เลือก</small></span></div>
    <AnimatePresence mode="wait">{answer ? <motion.div className={`ai-demo-answer glass ${answer.blocked?'blocked':''}`} key="answer" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}><MascotPose pose={answer.blocked?'care':'think'} className="answer-mascot" label="BloomAI กำลังตอบ"/><div><small>{answer.blocked?'ขอบเขตการช่วยเรียน':'BloomAI กำลังช่วยเรื่อง'}</small><b>{answer.title}</b><p>{answer.answer}</p>{answer.source&&<span className="lesson-source"><FileText size={12}/> ใช้เนื้อหาจาก: {answer.source.assignment} · {answer.source.material}</span>}</div><button onClick={() => setAnswer(null)}>ถามเรื่องอื่น</button></motion.div> : <div className="ai-actions" key="actions">{aiActions.map(([icon, title, desc], i) => <motion.button key={title} whileHover={{ x: 3 }} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 * i }} onClick={() => chooseAction(title)}><BloomIcon name={icon} size="sm" label={title}/><div><b>{title}</b><small>{desc}</small></div><ArrowRight size={16} /></motion.button>)}</div>}</AnimatePresence>
    <div className="ai-composer">
      {attachments.length > 0 && <div className="ai-attachment-list" aria-label="รายการไฟล์แนบ">{attachments.map(item => <span key={item.type}><i>{item.type === 'file' ? <FileText size={13}/> : item.type === 'camera' ? <Camera size={13}/> : <ImagePlus size={13}/>}</i><b>{item.name}</b><button aria-label={`ลบ ${item.name}`} onClick={() => setAttachments(items => items.filter(value => value.type !== item.type))}><XCircle size={15}/></button></span>)}</div>}
      <div className="ai-input-shell">
        <AnimatePresence>{attachMenu && <motion.div className="ai-attach-menu" initial={{opacity:0,y:6,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:4,scale:.98}} transition={{duration:.16,ease}}>
          <label><Camera size={17}/><span>ถ่ายรูป</span><input type="file" accept="image/*" capture="environment" onChange={event => addAttachment(event, 'camera')}/></label>
          <label><ImagePlus size={17}/><span>เลือกรูป</span><input type="file" accept="image/*" onChange={event => addAttachment(event, 'image')}/></label>
          <label><Upload size={17}/><span>แนบไฟล์</span><input type="file" accept=".pdf,.doc,.docx,.txt" onChange={event => addAttachment(event, 'file')}/></label>
        </motion.div>}</AnimatePresence>
        <div className="ai-input"><button className="attach-trigger" aria-label="เพิ่มไฟล์แนบ" aria-expanded={attachMenu} onClick={() => setAttachMenu(value => !value)}><Paperclip size={18}/></button><input aria-label="คำถามถึง BloomAI" value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendQuestion()} placeholder="ถามเกี่ยวกับงานที่ครูมอบหมาย..."/><button className="mic-button" aria-label="ใช้เสียง" onClick={() => notify('เปิดโหมดจำลองการพูดแล้ว', 'info')}><Mic size={19} /></button><button aria-label="ส่งคำถาม" onClick={sendQuestion}><Send size={17} /></button></div>
      </div>
    </div>
  </motion.div>
}

function ShieldIcon() { return <span className="shield"><Check size={9} /></span> }

function WellbeingScreen({ goHome, demo, onSave, openArticle }) {
  const moods = [[Smile,'ดีมาก',0,'great'],[Smile,'ดี',2,'good'],[Meh,'เฉย ๆ',4,'okay'],[Frown,'เหนื่อย',6,'tired'],[Frown,'ไม่ไหว',8,'hard']]
  const [selected,setSelected] = useState(null)
  const [result,setResult] = useState(null)
  const history = [...(demo.readinessHistory||[])].slice(0,5).reverse()
  const seedTrend = [{color:'green',label:'จ.'},{color:'green',label:'อ.'},{color:'yellow',label:'พ.'},{color:'green',label:'พฤ.'},{color:'yellow',label:'ศ.'}]
  const trend = history.length ? [...seedTrend.slice(0,Math.max(0,5-history.length)),...history].slice(-5) : seedTrend
  const save = () => { if(selected===null)return; setResult(onSave(moods[selected][2])) }
  return <motion.div className="screen wellbeing-screen" key="wellbeing" {...enter}>
    <div className="simple-top"><button className="icon-button" aria-label="กลับหน้าหลัก" onClick={goHome}><ArrowRight className="back" size={20}/></button><h2>เช็กความพร้อม</h2><span/></div>
    <section className="mood-checkin glass"><span className="checkin-kicker">วันนี้เป็นอย่างไรบ้าง?</span><h3>เลือกความรู้สึกตอนนี้</h3><div className="mood-options">{moods.map(([Icon,label,,tone],index)=><button key={label} aria-label={`วันนี้รู้สึก ${label}`} aria-pressed={selected===index} className={`${tone} ${selected===index?'selected':''}`} onClick={()=>{setSelected(index);setResult(null)}}><span><Icon size={25}/></span><small>{label}</small></button>)}</div><button className="save-mood" disabled={selected===null||Boolean(result)} onClick={save}>{result?`บันทึกแล้ว · ${result.level}`:'บันทึกความรู้สึก · รับ 30 แต้ม'}</button></section>
    <section className="mood-trend glass"><div className="section-title"><div><h3>แนวโน้มช่วงนี้</h3><p>ดูเพื่อเข้าใจจังหวะการเรียนของตัวเอง</p></div><span className={`readiness-pill ${demo.wellbeing.color}`}>{demo.wellbeing.updatedAt?demo.wellbeing.level:'ยังไม่เช็กอิน'}</span></div><div className="mood-trend-points">{trend.map((item,index)=><div key={`${item.label}-${index}`}><span className={item.color}><i/></span><small>{item.label}</small></div>)}</div></section>
    <section className="care-tip glass"><MascotPose pose="care" label="Bloom ให้กำลังใจ"/><div><small>บทความแนะนำ</small><h3>พักสั้น ๆ แล้วค่อยกลับมาเรียน</h3><p>ลองพักสายตา ดื่มน้ำ และแบ่งงานเป็นช่วงละ 15 นาที</p><button onClick={openArticle}>อ่านต่อ <ArrowRight size={15}/></button></div></section>
  </motion.div>
}

const rewardItems = [
  {name:'ป๊อปคอร์น',cost:120,category:'ขนม',icon:'star',stock:18},
  {name:'คุกกี้ช็อกโกแลต',cost:140,category:'ขนม',icon:'heart',stock:15},
  {name:'ไอศกรีม',cost:180,category:'ขนม',icon:'trophy',stock:10},
  {name:'แซนด์วิช',cost:220,category:'ขนม',icon:'book',stock:8},
  {name:'ชานมไข่มุก',cost:300,category:'เครื่องดื่ม',icon:'trophy',stock:12},
  {name:'นมสด',cost:150,category:'เครื่องดื่ม',icon:'heart',stock:20},
  {name:'น้ำผลไม้',cost:180,category:'เครื่องดื่ม',icon:'star',stock:16},
  {name:'ปากกาเจล',cost:150,category:'เครื่องเขียน',icon:'palette',stock:24},
  {name:'ดินสอกด',cost:180,category:'เครื่องเขียน',icon:'clipboard',stock:20},
  {name:'สมุดโน้ต',cost:200,category:'เครื่องเขียน',icon:'book',stock:14},
  {name:'ชุดไฮไลต์',cost:260,category:'เครื่องเขียน',icon:'palette',stock:9},
  {name:'กล่องดินสอ',cost:320,category:'เครื่องเขียน',icon:'clipboard',stock:7},
  {name:'ชุดเรขาคณิต',cost:350,category:'เครื่องเขียน',icon:'brain',stock:8},
  {name:'หนังสือนิทาน',cost:380,category:'หนังสือ',icon:'book',stock:8},
  {name:'หนังสือการ์ตูนความรู้',cost:450,category:'หนังสือ',icon:'brain',stock:6},
  {name:'หนังสือทดลองวิทย์',cost:520,category:'หนังสือ',icon:'brain',stock:5},
  {name:'คูปองโรงอาหาร 20 บาท',cost:250,category:'คูปอง',icon:'star',stock:20},
  {name:'คูปองร้านสหกรณ์ 30 บาท',cost:360,category:'คูปอง',icon:'trophy',stock:15},
]

function RewardsScreen({ goHome, points, spendPoints, demo }) {
  const [category,setCategory] = useState('ทั้งหมด')
  const visible = rewardItems.filter(item=>category==='ทั้งหมด'||item.category===category)
  return <motion.div className="screen rewards-screen" key="rewards" {...enter}>
    <div className="simple-top rewards-top"><button className="icon-button" aria-label="กลับหน้าหลัก" onClick={goHome}><ArrowRight className="back" size={20}/></button><h2>ร้านแลกแต้ม</h2><PointsPill points={points}/></div>
    <section className="reward-featured glass"><MascotPose pose="reward" label="Bloom แนะนำรางวัล"/><div><small>ของจริงประจำสัปดาห์</small><b>{points>=300?'แลกชานมไข่มุกได้แล้ว':'สะสมอีก '+Math.max(0,300-points).toLocaleString()+' แต้ม แลกชานมไข่มุก'}</b><span><i style={{width:`${Math.min(100,points/3)}%`}}/></span></div></section>
    <div className="reward-pickup-note"><Gift size={16}/><span><b>แลกแล้วรับของจริง</b><small>แสดงรหัสให้ครูหรือร้านสหกรณ์โรงเรียน</small></span></div>
    <div className="reward-tabs" role="tablist" aria-label="หมวดของรางวัล">{['ทั้งหมด','ขนม','เครื่องดื่ม','เครื่องเขียน','หนังสือ','คูปอง'].map(label=><button role="tab" aria-selected={category===label} className={category===label?'active':''} key={label} onClick={()=>setCategory(label)}>{label}</button>)}</div>
    <div className="reward-shop-grid">{visible.map(item=><article key={item.name}><div className="reward-product"><BloomIcon name={item.icon} size="lg" label={item.name}/><span className="physical-tag">รับของจริง</span></div><small>{item.category} · เหลือ {item.stock} ชิ้น</small><h3>{item.name}</h3><button disabled={points<item.cost} onClick={()=>spendPoints(item.cost,item.name)}><Star size={12} fill="currentColor"/> {item.cost} แต้ม</button></article>)}</div>
  </motion.div>
}

function ProfileScreen({ points = 0, openModal, demo, onClaimDaily }) {
  const [period, setPeriod] = useState('เดือนนี้')
  return <motion.div className="screen profile-screen" key="profile" {...enter}>
    <div className="simple-top"><span /><h2>โปรไฟล์ของฉัน</h2><button className="icon-button" aria-label="ตั้งค่าเสียง" onClick={() => openModal('audioSettings')}><Settings size={19} /></button></div>
    <div className="profile-hero"><button className="avatar-ring" aria-label="เปิดห้องแต่งตัว" onClick={() => openModal('wardrobe')}><Avatar config={demo.avatar} preset={demo.avatarPreset}/><span className="avatar-edit"><Camera size={12} /></span></button><h2>น้องพิมพ์</h2><p>นักเรียนชั้น ม.2/3</p><span>นักเรียนไฟแรง</span></div>
    <div className="profile-stats"><div><small>แต้มสะสม</small><b>{points.toLocaleString()}</b></div><div><small>เลเวล</small><b>12</b></div><div><small>อันดับห้อง</small><b>5</b></div></div>
    <section className="companion-card glass">
      <div className="companion-stage avatar-stage"><StudentAvatar config={demo.avatar} preset={demo.avatarPreset} size="card" label="อวตารของน้องพิมพ์"/></div>
      <div className="companion-copy"><small>อวตารของฉัน</small><b>ห้องแต่งตัว</b><p>เลือกทรงผม ชุด เครื่องประดับ และฉากในแบบของตัวเอง</p><button className="open-wardrobe" onClick={() => openModal('wardrobe')}><Camera size={14}/> เข้าไปแต่งตัว</button></div>
      <div className="streak-reward"><span><Trophy size={15}/><b>{demo.streak || 7} วันต่อเนื่อง</b></span><button disabled={demo.dailyRewardClaimed} onClick={onClaimDaily}>{demo.dailyRewardClaimed?'รับแล้ววันนี้':'รับ 20 แต้ม'}</button></div>
    </section>
    {demo.aptitude.result&&<section className="self-discovery-summary glass"><BloomIcon name="palette" size="sm"/><div><small>สิ่งที่ค้นพบตอนนี้</small><b>{demo.aptitude.result}</b><p>{demo.aptitude.tracks?.join(' · ')}<br/>{demo.aptitude.careers?.slice(0,3).join(' · ')}</p><span>ผลเปลี่ยนได้เมื่อได้ลองสิ่งใหม่</span></div></section>}
    <section className="progress-panel glass"><div className="section-title"><h3>ความคืบหน้าการเรียน</h3><button onClick={() => setPeriod(value => value === 'เดือนนี้' ? 'เทอมนี้' : 'เดือนนี้')}>{period}</button></div>{[['คณิตศาสตร์',75,'green'],['วิทยาศาสตร์',60,'lime'],['ภาษาอังกฤษ',82,'yellow'],['ภาษาไทย',68,'green']].map(([n,v,c]) => <div className="subject-row" key={n}><span>{n}</span><div><motion.i className={c} style={{width:`${v}%`,transformOrigin:'left'}} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: .42, ease }} /></div><b>{v}%</b></div>)}</section>
    <section className="history-panel glass"><div className="section-title"><h3>ประวัติกิจกรรม</h3><span><History size={15}/> {demo.history.length} รายการ</span></div>{demo.history.slice(0,4).map(item=><div className="history-row" key={item.id}><span className="mini-icon green"><CheckCircle2 size={16}/></span><div><b>{item.title}</b><small>{item.detail} · {item.at}</small></div></div>)}</section>
    <button className="report-button" onClick={() => openModal('info',{title:'รายงานผลการเรียน',body:'ภาพรวมเดือนนี้: ภาษาอังกฤษเด่นที่สุด 82% คณิตศาสตร์ 75% และมีความก้าวหน้าต่อเนื่องทุกวิชา'})}><FileText size={19} /><span>ดูรายงานผลการเรียนทั้งหมด</span><ArrowRight size={17} /></button>
  </motion.div>
}

function StudentApp({ openModal, notify, points = 0, demo, onCompleteMission, onAIUsage, onClaimDaily, onWellbeing, spendPoints }) {
  const [active, setActive] = useState('home')
  const handleMission = (name,reward) => {
    if (name === 'แบบทดสอบท้าทายสมอง') return openModal('knowledgeQuiz')
    if (name === 'เช็กความพร้อมการเรียน') return setActive('wellbeing')
    if (name === 'กิจกรรมความสนใจ') return openModal('aptitude')
    if (['อ่าน 20 นาที/วัน','ทดลองวิทย์แสนสนุก'].includes(name)) return onCompleteMission(name,reward)
    openModal('submit',{assignment:name})
  }
  const screen = active === 'missions' ? <MissionsScreen notify={notify} openRewards={() => setActive('rewards')} goHome={() => setActive('home')} demo={demo} onComplete={handleMission} /> : active === 'ai' ? <AIScreen notify={notify} goHome={() => setActive('home')} demo={demo} onAIUsage={onAIUsage} /> : active === 'profile' ? <ProfileScreen points={points} openModal={openModal} demo={demo} onClaimDaily={onClaimDaily} /> : active === 'wellbeing' ? <WellbeingScreen goHome={()=>setActive('home')} demo={demo} onSave={onWellbeing} openArticle={()=>openModal('info',{title:'พักให้พอ แล้วค่อยไปต่อ',body:'พักสายตา 5 นาที ดื่มน้ำ และเลือกทำงานทีละชิ้น หากยังรู้สึกหนักเกินไป ลองบอกคุณครูหรือผู้ใหญ่ที่ไว้ใจได้'})}/> : active === 'rewards' ? <RewardsScreen goHome={()=>setActive('home')} points={points} spendPoints={spendPoints} demo={demo}/> : <HomeScreen points={points} demo={demo} openModal={openModal} showMissions={() => setActive('missions')} openWellbeing={()=>setActive('wellbeing')} openRewards={()=>setActive('rewards')} openMiniGame={() => openModal('aptitude')} />
  return <div className="student-stage"><div className="aurora a1" /><div className="aurora a2" /><StudentShell active={active} setActive={setActive} openModal={openModal}><AnimatePresence mode="wait">{screen}</AnimatePresence></StudentShell></div>
}

const teacherNav = [[LayoutDashboard, 'ภาพรวมห้องเรียน'], [UsersRound, 'นักเรียน'], [ClipboardCheck, 'การบ้านและตาราง'], [BookOpen, 'การเรียนรู้'], [Heart, 'ความพร้อมนักเรียน'], [Bot, 'BloomAI สำหรับครู'], [FileText, 'รายงานและส่งออก']]

function TeacherSidebar({ active, onSelect }) {
  return <aside className="sidebar"><Brand /><nav>{teacherNav.map(([Icon, label], i) => <button className={active === i ? 'active' : ''} key={label} onClick={() => onSelect(i, label)}><Icon size={19} /><span>{label}</span>{i === 4 && <i>2</i>}</button>)}</nav><button className={`sidebar-brand-kit ${active===7?'active':''}`} onClick={() => onSelect(7, 'Brand Kit')}><Palette size={19} /> <span>Brand Kit</span></button><button className={`sidebar-settings ${active===8?'active':''}`} onClick={() => onSelect(8, 'ตั้งค่า')}><Settings size={19} /> <span>ตั้งค่า</span></button><div className="teacher-mini"><Avatar small /><div><b>ครูศิริพร</b><small>ครูประจำชั้น ม.2/3</small></div><MoreHorizontal size={17} /></div></aside>
}

const summaryCards = [
  [UsersRound, 'นักเรียนทั้งหมด', '40', 'คน', 'mint'],
  [ClipboardCheck, 'ส่งงานครบกำหนด', '32', 'คน · 80%', 'green'],
  [Clock3, 'งานที่ล่าช้า', '6', 'คน · 15%', 'yellow'],
  [AlertCircle, 'ต้องติดตามเร่งด่วน', '2', 'คน · 5%', 'red'],
]

function SummaryCard({ data, index, onOpen }) {
  const [Icon, label, value, unit, color] = data
  return <motion.button className="summary-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .06 * index, ease }} whileHover={{y:-2}} onClick={onOpen}><span className={`summary-icon ${color}`}><Icon size={20} /></span><span><small>{label}</small><b>{value} <em>{unit}</em></b></span></motion.button>
}

function Donut() {
  return <div className="donut-wrap"><motion.div className="donut" initial={{ rotate: -90, scale: .8, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ duration: .8, ease }}><div><b>80%</b><small>ส่งแล้ว</small></div></motion.div><div className="donut-legend"><span><i className="g" />ส่งแล้ว <b>32</b></span><span><i className="y" />ล่าช้า <b>6</b></span><span><i className="r" />ยังไม่ส่ง <b>2</b></span></div></div>
}

function FollowUp({ openStudent, openAll }) {
  return <section className="dash-panel follow-up"><div className="panel-head"><div><h3>ติดตามเร่งด่วน</h3><p>นักเรียนที่ควรได้รับการดูแลก่อน</p></div><span className="count">2 คน</span></div>
    <div className="student-alert"><Avatar small /><div><b>น้องกานต์ธิดา อ.</b><p><span className="status red"><AlertCircle size={12} /> ต้องติดตาม</span> ยังไม่พร้อมเรียนต่อเนื่อง 2 ครั้ง</p></div><button onClick={() => openStudent('น้องกานต์ธิดา อ.')}>ดูรายละเอียด</button></div>
    <div className="student-alert"><Avatar small name="น้องธนภัทร พ."/><div><b>น้องธนภัทร พ.</b><p><span className="status yellow"><Clock3 size={12} /> ควรผ่อนจังหวะ</span> ขาดส่งงาน 3 ชิ้น</p></div><button onClick={() => openStudent('น้องธนภัทร พ.')}>ดูรายละเอียด</button></div>
    <button className="panel-link" onClick={openAll}>ดูทั้งหมด 2 คน <ArrowRight size={15} /></button>
  </section>
}

function LearningProgress({ notify, openReport }) {
  return <section className="dash-panel"><div className="panel-head"><div><h3>ความก้าวหน้าการเรียน</h3><p>ค่าเฉลี่ยของห้องสัปดาห์นี้</p></div><button className="more" aria-label="ตัวเลือกกราฟ" onClick={() => notify('สลับเป็นมุมมองเปรียบเทียบรายสัปดาห์', 'info')}><MoreHorizontal size={18} /></button></div>
    <div className="chart-bars">{[['คณิตศาสตร์',75],['วิทยาศาสตร์',68],['ภาษาอังกฤษ',62],['ภาษาไทย',70],['สังคมศึกษา',66]].map(([n,v],i)=><div key={n}><span>{n}</span><div><motion.i style={{width:`${v}%`,transformOrigin:'left'}} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: .42, delay: .035 * i, ease }} /></div><b>{v}%</b></div>)}</div>
    <button className="panel-link" onClick={openReport}>ดูรายงานรายบุคคล <ArrowRight size={15} /></button>
  </section>
}

function AssignmentStatus({ openAssignments }) {
  return <section className="dash-panel"><div className="panel-head"><div><h3>สถานะการส่งงาน</h3><p>การบ้านทั้งหมดในสัปดาห์</p></div></div><Donut /><button className="panel-link" onClick={openAssignments}>ดูงานทั้งหมด <ArrowRight size={15} /></button></section>
}

function AIUsage({ notify, openUsage, demo }) {
  const live = (demo.aiUsage || []).slice(0,4)
  const rows = live.length ? live.map((item,index)=>[item.topic,item.assignment,Math.max(32,92-index*15)]) : [['อธิบายการบ้านคณิตศาสตร์','การบ้านสมการเชิงเส้น',70],['สรุปเนื้อหา/ทบทวนบทเรียน','ใบงานระบบสุริยะ',48],['สอบถามวิธีคิด','การบ้านสมการเชิงเส้น',37]]
  return <section className="dash-panel wide-panel"><div className="panel-head"><div><h3>การใช้ BloomAI ช่วยเรียน</h3><p>แสดงเฉพาะหัวข้อ เพื่อเคารพพื้นที่การเรียนรู้ของเด็ก</p></div><span className="safe-label"><ShieldIcon /> ครูดูแลอยู่</span></div>
    <div className="usage-list">{rows.map(([topic,assignment,width],index)=><button key={`${topic}-${index}`} className="usage-row" onClick={() => notify(`${topic} · ${assignment}`, 'info')}><span>{topic}<small>{assignment}</small></span><div><motion.i style={{width:`${width}%`,transformOrigin:'left'}} initial={{scaleX:0}} animate={{scaleX:1}} transition={{duration:.42,ease}} /></div><b>{live.length?'น้องพิมพ์':'ตัวอย่าง'}</b></button>)}</div><button className="panel-link" onClick={openUsage}>ดูหัวข้อทั้งหมด <ArrowRight size={15} /></button>
  </section>
}

function Wellbeing({ notify, openReport, demo }) {
  return <section className="dash-panel wellbeing"><div className="panel-head"><div><h3>ความพร้อมในการเรียน</h3><p>เช็กอินสั้น ๆ ทุก 3–4 วัน</p></div></div><button className="live-student-status" onClick={openReport}><Avatar small/><span><b>น้องพิมพ์</b><small>สัญญาณล่าสุดจากแอปนักเรียน</small></span><strong className={`status ${demo.wellbeing.color}`}><i/>{demo.wellbeing.level}</strong></button>{[
    ['พร้อมเรียน','20 คน · 50%','green'],['ควรผ่อนจังหวะ','12 คน · 30%','yellow'],['ควรชวนคุย','6 คน · 15%','orange'],['ครูควรตรวจสอบ','2 คน · 5%','red']
  ].map(([n,v,c])=><button className="well-row" key={n} onClick={() => notify(`${n}: ${v}`, c === 'red' ? 'info' : 'success')}><span className={`well-dot ${c}`}><i /></span><b>{n}</b><small>{v}</small></button>)}<button className="panel-link" onClick={openReport}>ดูสัญญาณความพร้อม <ArrowRight size={15} /></button></section>
}

function ActivityGenerator({ notify }) {
  const [state, setState] = useState('idle')
  const [subjectIndex, setSubjectIndex] = useState(0)
  const [goalIndex, setGoalIndex] = useState(0)
  const [formatIndex, setFormatIndex] = useState(0)
  const subjects = ['คณิตศาสตร์', 'วิทยาศาสตร์', 'ภาษาอังกฤษ']
  const goals = ['ฝึกการคิดเป็นขั้นตอน', 'ทบทวนความเข้าใจ', 'ทำงานร่วมกัน']
  const formats = ['เกมฝึกคิด · 15 นาที', 'ใบงานกลุ่ม · 20 นาที', 'แบบทดสอบสนุก · 10 นาที']
  const generate = () => {
    setState('loading')
    window.setTimeout(() => { setState('done'); notify('สร้างกิจกรรมตัวอย่างสำเร็จ', 'success') }, 900)
  }
  return <section className="dash-panel ai-generator"><div className="panel-head"><div><h3><Bot size={18} /> BloomAI สร้างกิจกรรม</h3><p>ครูตรวจและแก้ไขก่อนส่งให้นักเรียน</p></div></div>
    <label>เลือกวิชา<button onClick={() => setSubjectIndex((subjectIndex + 1) % subjects.length)}>{subjects[subjectIndex]} <ChevronDown size={15} /></button></label><label>เป้าหมายการเรียนรู้<button onClick={() => setGoalIndex((goalIndex + 1) % goals.length)}>{goals[goalIndex]} <ChevronDown size={15} /></button></label><label>รูปแบบกิจกรรม<button onClick={() => setFormatIndex((formatIndex + 1) % formats.length)}>{formats[formatIndex]} <ChevronDown size={15} /></button></label>
    {state === 'done' ? <motion.div className="generated-activity" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><span><CheckCircle2 size={17}/></span><div><b>เกมนักสืบสมการ</b><small>15 นาที · พร้อมให้ครูตรวจ</small></div><button onClick={() => setState('idle')}>แก้ไข</button></motion.div> : <motion.button className="generate-button" whileHover={{ y: -2 }} whileTap={{ scale: .98 }} onClick={generate} disabled={state === 'loading'}>{state === 'loading' ? <><span className="spinner"/> กำลังสร้าง...</> : <><Sprout size={17} /> สร้างกิจกรรม</>}</motion.button>}<small className="teacher-control"><CheckCircle2 size={13} /> ครูเป็นผู้อนุมัติก่อนมอบหมายเสมอ</small>
  </section>
}

function WorkspaceHeader({ title, description, action, onAction, Icon = Sprout }) {
  return <div className="workspace-header"><div><h1>{title}</h1><p>{description}</p></div>{action && <button onClick={onAction}><Icon size={17}/>{action}</button>}</div>
}

const classroomStudents = [
  ['น้องพิมพ์ ศ.','เลขที่ 5','ส่งครบ','พร้อมเรียน','green','75%'],
  ['น้องกานต์ธิดา อ.','เลขที่ 8','ค้าง 1 งาน','ควรชวนคุย','red','64%'],
  ['น้องธนภัทร พ.','เลขที่ 12','ค้าง 3 งาน','ควรผ่อนจังหวะ','yellow','58%'],
  ['น้องมินตรา ก.','เลขที่ 18','ส่งครบ','พร้อมเรียน','green','82%'],
  ['น้องปุณณ์ น.','เลขที่ 24','ค้าง 1 งาน','ควรผ่อนจังหวะ','orange','69%'],
]

function StudentsWorkspace({ openModal, notify, demo }) {
  const [filter, setFilter] = useState('ทั้งหมด')
  const [query, setQuery] = useState('')
  const liveWell = demo.wellbeing.color === 'red' ? 'ควรชวนคุย' : demo.wellbeing.color === 'yellow' ? 'ควรผ่อนจังหวะ' : 'พร้อมเรียน'
  const liveStudents = classroomStudents.map((row,index)=>index===0?[row[0],row[1],demo.completedMissions.length>1?'ส่งครบ':'ค้าง 1 งาน',liveWell,demo.wellbeing.color,row[5]]:row)
  const visible = liveStudents.filter(([name,,,well]) => name.includes(query) && (filter === 'ทั้งหมด' || (filter === 'ต้องติดตาม' ? ['ควรชวนคุย','ควรผ่อนจังหวะ'].includes(well) : well === 'พร้อมเรียน')))
  return <motion.div className="teacher-workspace" {...enter}><WorkspaceHeader title="นักเรียนในห้อง" description="ค้นหา ติดตาม และดูข้อมูลนักเรียนเป็นรายบุคคล" action="เพิ่มนักเรียน" Icon={UserRound} onAction={() => notify('สร้างคำเชิญนักเรียนใหม่แล้ว', 'success')}/><div className="workspace-toolbar"><div className="workspace-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ค้นหาชื่อนักเรียน..."/></div><div className="workspace-tabs">{['ทั้งหมด','ต้องติดตาม','พร้อมเรียน'].map(label=><button key={label} className={filter===label?'active':''} onClick={()=>setFilter(label)}>{label}</button>)}</div></div><section className="workspace-table"><div className="table-head"><span>นักเรียน</span><span>การส่งงาน</span><span>ความพร้อม</span><span>ความก้าวหน้า</span><span /></div>{visible.map(([name,no,work,well,color,progress])=><div className="student-table-row" key={name}><div><Avatar small/><span><b>{name}</b><small>{no}</small></span></div><span>{work}</span><span className={`status ${color}`}><i/>{well}</span><b>{progress}</b><button onClick={()=>openModal('student',{name})}>ดูโปรไฟล์ <ArrowRight size={15}/></button></div>)}{!visible.length&&<div className="workspace-empty">ไม่พบนักเรียนตามตัวกรอง</div>}</section></motion.div>
}

function AssignmentsWorkspace({ notify, demo, openModal, onReview }) {
  const [tab, setTab] = useState('ทั้งหมด')
  const assignments = [...(demo.customAssignments || []).map(item=>[item.title,item.subject,'ยังไม่มีผู้ส่ง',item.due]),['การบ้านสมการเชิงเส้น','คณิตศาสตร์','ส่งแล้ว 32/40','วันนี้ 23:59'],['ใบงานระบบสุริยะ','วิทยาศาสตร์','ส่งแล้ว 28/40','พรุ่งนี้'],['My Dream Career','ภาษาอังกฤษ','รอตรวจ 18 ชิ้น','17 พ.ค.'],['บันทึกการอ่าน','ภาษาไทย','ส่งแล้ว 35/40','19 พ.ค.']]
  const visibleAssignments = assignments.map((item, index) => ({item, index})).filter(({item:[,,status,due]}) => tab === 'ทั้งหมด' || (tab === 'รอตรวจ' ? status.includes('รอตรวจ') : ['วันนี้ 23:59','พรุ่งนี้'].includes(due)))
  return <motion.div className="teacher-workspace" {...enter}><WorkspaceHeader title="การบ้านและตาราง" description="ติดตาม รอส่ง–ส่งแล้ว–ตรวจแล้ว ทั้งออนไลน์และงานกระดาษ" action="สร้างงานใหม่" Icon={ClipboardCheck} onAction={()=>openModal('createAssignment')}/><section className="teacher-schedule workspace-card"><div className="schedule-head"><div><small>ตารางวันนี้ · พุธ 15 พ.ค.</small><h3>4 ช่วงสำคัญ</h3></div><button onClick={()=>notify('เปิดตัวช่วยจัดตารางของครูแล้ว','info')}><CalendarDays size={16}/> จัดตาราง</button></div><div className="schedule-track">{[['08:30','สอน ม.2/3'],['10:20','ตรวจคณิต'],['13:00','สอน ม.1/2'],['15:30','สรุปงาน']].map(([time,title],i)=><button key={time} onClick={()=>notify(`${time} · ${title}`,'info')}><span>{time}</span><b>{title}</b><i className={i===1?'active':''}/></button>)}</div></section><div className="workspace-tabs standalone">{['ทั้งหมด','รอตรวจ','ใกล้ครบกำหนด'].map(label=><button key={label} className={tab===label?'active':''} onClick={()=>setTab(label)}>{label}</button>)}</div><div className="assignment-grid">{visibleAssignments.map(({item:[title,subject,status,due]})=>{const submission=demo.submissions?.find(item=>item.assignment===title);const reviewed=demo.reviewedAssignments?.includes(title);return <article key={title} className="assignment-card"><span className="mini-icon green"><BookOpen size={18}/></span><div><small>{subject}</small><h3>{title}</h3><p><Clock3 size={13}/> กำหนด {due}</p>{submission&&<span className={`hybrid-proof ${submission.method}`}><CheckCircle2 size={13}/>{submission.methodLabel}{submission.fileName&&` · ${submission.fileName}`}</span>}</div><span className={`assignment-status ${reviewed?'reviewed':submission?'submitted':'pending'}`}>{reviewed?'ตรวจแล้ว':submission?'ส่งแล้ว':'รอส่ง'}</span><button onClick={()=>onReview(title)}>{reviewed?'ดูผลตรวจ':'ตรวจงานและบันทึก'} <ArrowRight size={15}/></button></article>})}</div></motion.div>
}

function LearningWorkspace({ notify }) {
  const [subject, setSubject] = useState('คณิตศาสตร์')
  const [assigned, setAssigned] = useState([])
  const subjects = [['คณิตศาสตร์',75],['วิทยาศาสตร์',68],['ภาษาอังกฤษ',62],['ภาษาไทย',70]]
  const assign = (label) => { setAssigned(value => value.includes(label) ? value : [...value,label]); notify(`มอบหมาย ${label} แล้ว`,'success') }
  return <motion.div className="teacher-workspace" {...enter}><WorkspaceHeader title="การเรียนรู้" description="ดูความก้าวหน้ารายวิชาและเลือกกิจกรรมเสริมที่เหมาะกับห้อง" action="วางแผนบทเรียน" Icon={CalendarDays} onAction={()=>notify('เปิดแผนการสอนสัปดาห์นี้','info')}/><div className="subject-selector">{subjects.map(([name,value])=><button className={subject===name?'active':''} key={name} onClick={()=>setSubject(name)}><span>{name}</span><b>{value}%</b><div><i style={{width:`${value}%`}}/></div></button>)}</div><div className="learning-layout"><section className="workspace-card"><h3>ภาพรวม {subject}</h3><div className="learning-chart"><div style={{height:'52%'}}/><div style={{height:'67%'}}/><div style={{height:'61%'}}/><div style={{height:'75%'}}/><div style={{height:'82%'}}/></div><div className="chart-labels"><span>สัปดาห์ 1</span><span>สัปดาห์ 5</span></div></section><section className="workspace-card"><h3>กิจกรรมที่แนะนำ</h3>{['เกมทบทวน 10 นาที','จับคู่เพื่อนช่วยเพื่อน','แบบฝึกเสริมเฉพาะจุด'].map((label,i)=><button className={`recommend-row ${assigned.includes(label)?'assigned':''}`} key={label} onClick={()=>assign(label)}><span>{assigned.includes(label)?<CheckCircle2 size={15}/>:i+1}</span>{assigned.includes(label)?`${label} · มอบหมายแล้ว`:label}<ArrowRight size={15}/></button>)}</section></div></motion.div>
}

function WellbeingWorkspace({ openModal, notify, demo }) {
  const [risk, setRisk] = useState('ทั้งหมด')
  const liveWell = demo.wellbeing.color === 'red' ? 'ควรชวนคุย' : demo.wellbeing.color === 'yellow' ? 'ควรผ่อนจังหวะ' : 'พร้อมเรียน'
  const liveStudents = classroomStudents.map((row,index)=>index===0?[row[0],row[1],row[2],liveWell,demo.wellbeing.color,row[5]]:row)
  const students = liveStudents.filter(([, , ,well]) => risk==='ทั้งหมด' || well===risk)
  const trend = (demo.readinessHistory || []).slice(0,6).reverse()
  return <motion.div className="teacher-workspace" {...enter}><WorkspaceHeader title="ความพร้อมในการเรียน" description="สัญญาณประกอบการดูแลและปรับจังหวะการสอน ไม่ใช่การวินิจฉัย" action="ส่งคำถามเช็กอิน" Icon={Heart} onAction={()=>notify('ส่งคำถามเช็กอินให้นักเรียน 40 คนแล้ว','success')}/><div className="risk-summary">{[['พร้อมเรียน','20','green'],['ควรผ่อนจังหวะ','12','yellow'],['ควรชวนคุย','2','red']].map(([label,count,color])=><button key={label} className={risk===label?'active':''} onClick={()=>setRisk(risk===label?'ทั้งหมด':label)}><i className={color}/><span>{label}</span><b>{count} คน</b></button>)}</div><section className="readiness-trend workspace-card"><div><h3>แนวโน้มน้องพิมพ์</h3><p>พิจารณาหลายครั้งร่วมกับการส่งงาน ไม่ตัดสินจากคำตอบครั้งเดียว</p></div><div className="trend-dots">{trend.length?trend.map(item=><span key={item.id} className={item.color} title={item.level}><i/><small>{item.label}</small></span>):<><span className="green"><i/><small>7 พ.ค.</small></span><span className="green"><i/><small>10 พ.ค.</small></span><span className="yellow"><i/><small>14 พ.ค.</small></span></>}</div>{demo.wellbeing.color==='red'&&<div className="teacher-care-route"><AlertCircle size={17}/><span><b>ส่งต่อให้คนดูแล</b><small>ครูชวนคุย → ครูแนะแนว → ผู้เชี่ยวชาญเมื่อจำเป็น โดย AI ไม่ตัดสินใจแทน</small></span></div>}</section><section className="workspace-table compact">{students.map(([name,no,,well,color])=><div className="student-table-row" key={name}><div><Avatar small/><span><b>{name}</b><small>{no}</small></span></div><span className={`status ${color}`}><i/>{well}</span><span>{name.startsWith('น้องพิมพ์')&&demo.wellbeing.updatedAt?'อัปเดตจากแอปนักเรียน':'เช็กอินล่าสุด 3 วันที่แล้ว'}</span><button onClick={()=>openModal('student',{name})}>ดูแนวทางช่วยเรียน <ArrowRight size={15}/></button></div>)}</section></motion.div>
}

function AIWorkspace({ notify, demo, onTeacherAI }) {
  const [mode,setMode] = useState('plan')
  const [level,setLevel] = useState('คละระดับ')
  const [result,setResult] = useState(null)
  const generate = () => {
    const output=teacherAiOutputs[mode]
    setResult({...output,level})
    onTeacherAI(output.label,level)
    notify(`BloomAI ร่าง${output.label}แล้ว รอครูตรวจ`, 'success', 'ai')
  }
  return <motion.div className="teacher-workspace" {...enter}><WorkspaceHeader title="BloomAI สำหรับครู" description="ช่วยร่างแผน ใบงาน แบบทดสอบ และสรุปเด็กที่ควรติดตาม โดยครูตรวจทุกครั้ง"/><div className="teacher-ai-layout"><section className="workspace-card teacher-ai-builder"><h3>อยากให้ BloomAI ช่วยอะไร?</h3><div className="teacher-ai-modes">{[['plan','แผนการสอน',CalendarDays],['worksheet','ใบงาน',FileText],['quiz','แบบทดสอบ',ClipboardCheck],['support','เด็กที่ควรติดตาม',Heart]].map(([key,label,Icon])=><button key={key} className={mode===key?'active':''} onClick={()=>{setMode(key);setResult(null)}}><Icon size={18}/><span>{label}</span></button>)}</div><label>ปรับตามระดับห้อง<select aria-label="ระดับห้องเรียน" value={level} onChange={e=>setLevel(e.target.value)}><option>คละระดับ</option><option>ต้องการพื้นฐานเพิ่ม</option><option>ระดับมาตรฐาน</option><option>พร้อมรับความท้าทาย</option></select></label><button className="teacher-ai-generate" onClick={generate}><Sprout size={17}/> สร้างฉบับร่าง</button><small className="teacher-control"><CheckCircle2 size={13}/> BloomAI ช่วยตั้งต้น · คุณครูตรวจ แก้ไข และอนุมัติก่อนใช้ทุกครั้ง</small></section><section className="workspace-card teacher-ai-result">{result?<motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><span className="ai-result-label"><Bot size={15}/>{result.label} · {result.level}</span><h3>{result.title}</h3><ul>{result.bullets.map(item=><li key={item}>{item}</li>)}</ul><div className="teacher-ai-actions"><button onClick={()=>notify('เปิดหน้าแก้ไขฉบับร่างแล้ว','info')}>แก้ไข</button><button onClick={()=>notify('ครูอนุมัติและบันทึกฉบับร่างแล้ว','success')}>ครูอนุมัติ</button></div></motion.div>:<div className="ai-result-empty"><MascotPose pose="think" label="BloomAI รอสร้างสื่อ"/><h3>ฉบับร่างจะแสดงตรงนี้</h3><p>เลือกสิ่งที่ต้องการและระดับห้อง แล้วให้ BloomAI ช่วยตั้งต้น</p></div>}</section></div><section className="workspace-card ai-history-card"><h3>งานล่าสุดของครู</h3>{(demo.teacherAiHistory||[]).slice(0,4).map(item=><div key={item.id}><span><Bot size={15}/></span><b>{item.title}</b><small>{item.detail} · {item.at}</small></div>)}{!demo.teacherAiHistory?.length&&<p>ยังไม่มีประวัติการสร้างสื่อ</p>}</section></motion.div>
}

function ReportsWorkspace({ notify }) {
  const [format, setFormat] = useState('PDF')
  const reports = [['รายงานภาพรวมห้องเรียน','อัปเดตวันนี้',LayoutDashboard],['รายงานความก้าวหน้ารายบุคคล','40 คน',UserRound],['สรุปความพร้อมในการเรียน','พฤษภาคม 2569',Heart],['สรุปการใช้ BloomAI ตามงาน','4 หมวด',Bot]]
  const downloadReport = (title) => {
    const date = new Date().toLocaleDateString('th-TH')
    if (format === 'PDF') {
      const printable = window.open('', '_blank', 'width=720,height=820')
      printable.document.write(`<title>${title}</title><style>body{font-family:system-ui;padding:48px;color:#193d26}h1{color:#288b3b}</style><h1>EduBloom</h1><h2>${title}</h2><p>ห้อง ม.2/3</p><p>นักเรียน 40 คน</p><p>สร้างเมื่อ ${date}</p>`)
      printable.document.close()
      printable.focus()
      printable.print()
      notify(`เปิดหน้าบันทึก ${title} เป็น PDF แล้ว`,'success')
      return
    }
    const content = `หัวข้อ,ข้อมูล\nรายงาน,${title}\nห้อง,ม.2/3\nนักเรียน,40\nสร้างเมื่อ,${date}`
    const blob = new Blob(['\ufeff',content], {type:'text/csv;charset=utf-8'})
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${title}.csv`
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    window.setTimeout(() => { link.remove(); URL.revokeObjectURL(url) }, 1000)
    notify(`ดาวน์โหลด ${title} แล้ว`,'success')
  }
  return <motion.div className="teacher-workspace" {...enter}><WorkspaceHeader title="รายงานและส่งออก" description="เตรียมข้อมูลสำหรับครู ผู้บริหาร และการประชุมผู้ปกครอง" action={`รูปแบบ ${format}`} Icon={FileText} onAction={()=>setFormat(format==='PDF'?'Excel':'PDF')}/><div className="report-grid">{reports.map(([title,meta,Icon])=><article key={title}><span><Icon size={22}/></span><div><h3>{title}</h3><p>{meta}</p></div><button onClick={()=>downloadReport(title)}>ดาวน์โหลด {format}</button></article>)}</div></motion.div>
}

function BrandKitWorkspace({ notify }) {
  const colors = [['Bloom Green','#15803D'],['Leaf Green','#2FAE47'],['Sun Yellow','#F4C542'],['Soft Mint','#F0FDF4'],['Ink','#173022'],['White','#FFFFFF']]
  const downloadKit = () => {
    const kit = {brand:'EduBloom',tagline:'เรียนรู้ เติบโต อย่างเข้าใจ',colors:Object.fromEntries(colors),font:'Noto Sans Thai',assets:['/bloom-mascot.png','/bloom-poses.png','/bloom-icons.png']}
    const url=URL.createObjectURL(new Blob([JSON.stringify(kit,null,2)],{type:'application/json'}))
    const link=document.createElement('a'); link.href=url; link.download='edubloom-brand-kit.json'; link.click(); URL.revokeObjectURL(url)
    notify('ดาวน์โหลด Brand Kit แล้ว','success')
  }
  const copyColor = async (hex) => { try { await navigator.clipboard.writeText(hex); notify(`คัดลอก ${hex} แล้ว`,'success') } catch { notify(`สี ${hex}`,'info') } }
  return <motion.div className="teacher-workspace brand-kit-page" {...enter}>
    <WorkspaceHeader title="EduBloom Brand Kit" description="โลโก้ สี ตัวอักษร และมาสคอต" action="ดาวน์โหลด Brand Kit" Icon={Download} onAction={downloadKit}/>
    <section className="brand-kit-hero workspace-card"><div className="brand-lockup"><img src="/bloom-mascot.png" alt="Bloom mascot"/><div><b>EduBloom</b><span>เรียนรู้ เติบโต อย่างเข้าใจ</span></div></div><div className="brand-hero-actions"><a href="/bloom-mascot.png" download><Download size={16}/> โลโก้ PNG</a><a href="/bloom-poses.png" download><Download size={16}/> มาสคอต</a></div></section>
    <div className="brand-kit-grid">
      <section className="workspace-card brand-colors"><div className="brand-section-title"><span>01</span><div><h3>สีประจำแบรนด์</h3><p>แตะสีเพื่อคัดลอกรหัส</p></div></div><div className="brand-swatch-grid">{colors.map(([name,hex])=><button key={hex} onClick={()=>copyColor(hex)} aria-label={`คัดลอกสี ${name} ${hex}`}><i style={{background:hex}}/><span><b>{name}</b><small>{hex}</small></span></button>)}</div></section>
      <section className="workspace-card brand-type"><div className="brand-section-title"><span>02</span><div><h3>ตัวอักษร</h3><p>Noto Sans Thai</p></div></div><div className="type-sample"><b>เรียนรู้ เติบโต</b><span>เด็กทุกคนเติบโตได้ในจังหวะของตัวเอง</span><small>ก ข ค · A B C · 1 2 3</small></div><div className="type-weights"><span>Regular 400</span><span>Medium 500</span><span>Semibold 600</span><span>Bold 700</span></div></section>
      <section className="workspace-card brand-mascot"><div className="brand-section-title"><span>03</span><div><h3>Bloom</h3><p>เพื่อนเรียนรู้ของเด็ก</p></div></div><div className="mascot-showcase">{['wave','care','think'].map(pose=><div key={pose}><MascotPose pose={pose} label={`Bloom ท่า ${pose}`}/></div>)}</div><a href="/bloom-icons.png" download><Download size={16}/> ดาวน์โหลดไอคอน</a></section>
      <section className="workspace-card brand-voice"><div className="brand-section-title"><span>04</span><div><h3>น้ำเสียง</h3><p>อ่อนโยน ชัดเจน ให้กำลังใจ</p></div></div><div className="voice-list"><span><CheckCircle2 size={16}/><b>พูดสั้นและเข้าใจง่าย</b></span><span><CheckCircle2 size={16}/><b>ชวนลอง ไม่กดดัน</b></span><span><CheckCircle2 size={16}/><b>ให้ครูและเด็กตัดสินใจเอง</b></span></div></section>
    </div>
  </motion.div>
}

function SettingsWorkspace({ notify, onExport, onImport, onReset, onInstall, canInstall }) {
  const [settings, setSettings] = useState({notifications:true,weekly:true,aiTopics:true,reduced:false})
  const [showImport,setShowImport] = useState(false)
  const [importText,setImportText] = useState('')
  const rows = [['notifications','แจ้งเตือนเด็กที่ต้องติดตาม','แจ้งเมื่อพบสัญญาณที่ควรให้ครูตรวจสอบ'],['weekly','สรุปรายสัปดาห์','รับสรุปความก้าวหน้าทุกวันศุกร์'],['aiTopics','แสดงหัวข้อที่ขอให้ BloomAI ช่วย','เห็นเฉพาะหัวข้อ ไม่แสดงบทสนทนาส่วนตัว'],['reduced','ลดการเคลื่อนไหว','ทำให้หน้าจอครูเคลื่อนไหวน้อยลง']]
  return <motion.div className="teacher-workspace" {...enter}><WorkspaceHeader title="ตั้งค่า" description="จัดการการแจ้งเตือน ความเป็นส่วนตัว และข้อมูลสำหรับการนำเสนอ"/><section className="settings-panel">{rows.map(([key,title,desc])=><div className="setting-row" key={key}><div><b>{title}</b><small>{desc}</small></div><button role="switch" aria-label={title} aria-checked={settings[key]} className={settings[key]?'on':''} onClick={()=>{setSettings(value=>({...value,[key]:!value[key]}));notify(`อัปเดต ${title} แล้ว`,'success')}}><i/></button></div>)}</section><section className="data-tools workspace-card"><div className="data-tools-head"><div><h3>จัดการข้อมูลการนำเสนอ</h3><p>สำรอง กู้คืน หรือเริ่มการนำเสนอใหม่ได้จากหน้านี้</p></div><img src="/bloom-mascot.png" alt="Bloom mascot"/></div><div className="data-tool-grid"><button onClick={()=>onExport('json')}><Download size={18}/><span><b>สำรองข้อมูล</b><small>เก็บกิจกรรมและผลทั้งหมด</small></span></button><button onClick={()=>onExport('csv')}><FileText size={18}/><span><b>ส่งออกเป็นตาราง</b><small>นำไปเปิดในโปรแกรมตารางได้</small></span></button><button onClick={()=>setShowImport(value=>!value)}><Upload size={18}/><span><b>กู้คืนข้อมูล</b><small>ใช้ข้อมูลที่สำรองไว้ก่อนหน้า</small></span></button><button onClick={onInstall}><Sprout size={18}/><span><b>{canInstall?'ติดตั้ง EduBloom':'เรียนต่อได้แม้ไม่มีอินเทอร์เน็ต'}</b><small>{canInstall?'เพิ่ม EduBloom ลงหน้าจอหลัก':'เปิดเมนูเบราว์เซอร์เพื่อติดตั้งได้'}</small></span></button><button className="danger" onClick={onReset}><RotateCcw size={18}/><span><b>เริ่มการนำเสนอใหม่</b><small>กลับสู่ข้อมูลเริ่มต้น</small></span></button></div>{showImport&&<motion.div className="import-box" initial={{opacity:0,y:6}} animate={{opacity:1,y:0}}><label htmlFor="import-data">วางข้อมูลที่สำรองไว้</label><textarea id="import-data" value={importText} onChange={e=>setImportText(e.target.value)} placeholder="วางข้อมูลสำรองที่นี่"/><button disabled={!importText.trim()} onClick={()=>{onImport(importText);setImportText('');setShowImport(false)}}>กู้คืนข้อมูล</button></motion.div>}</section></motion.div>
}

function TeacherWorkspaceRouter({ activeNav, openModal, notify, demo, dataActions }) {
  if (activeNav === 1) return <StudentsWorkspace openModal={openModal} notify={notify} demo={demo}/>
  if (activeNav === 2) return <AssignmentsWorkspace notify={notify} demo={demo} openModal={openModal} onReview={dataActions.onReview}/>
  if (activeNav === 3) return <LearningWorkspace notify={notify}/>
  if (activeNav === 4) return <WellbeingWorkspace openModal={openModal} notify={notify} demo={demo}/>
  if (activeNav === 5) return <AIWorkspace notify={notify} demo={demo} onTeacherAI={dataActions.onTeacherAI}/>
  if (activeNav === 6) return <ReportsWorkspace notify={notify}/>
  if (activeNav === 7) return <BrandKitWorkspace notify={notify}/>
  return <SettingsWorkspace notify={notify} {...dataActions}/>
}

function TeacherDashboard({ openModal, notify, demo, dataActions }) {
  const [activeNav, setActiveNav] = useState(0)
  const [selectedClass, setSelectedClass] = useState('ม.2/3')
  const [period, setPeriod] = useState('สัปดาห์นี้')
  const [mobileNav, setMobileNav] = useState(false)
  const selectNav = (index, label) => { setActiveNav(index); setMobileNav(false); notify(`เปิดเมนู ${label}`, 'info') }
  return <motion.div className="teacher-app" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .45 }}><TeacherSidebar active={activeNav} onSelect={selectNav} /><main className="dashboard">
    <header className="dash-top"><div className="mobile-brand"><Brand compact /></div><button className="class-picker" onClick={() => setSelectedClass(value => value === 'ม.2/3' ? 'ม.1/2' : 'ม.2/3')}>{selectedClass} <span>โรงเรียนศรีวิทยา</span><ChevronDown size={15} /></button><div className="top-actions"><button aria-label="ค้นหานักเรียน" onClick={() => openModal('search')}><Search size={19} /></button><button className="has-dot" aria-label="การแจ้งเตือนครู" onClick={() => openModal('notifications')}><Bell size={19} /><i /></button><Avatar small /><div><b>ครูศิริพร</b><small>ครูประจำชั้น</small></div><button className="hamburger" aria-label="เมนูมือถือ" aria-expanded={mobileNav} onClick={() => setMobileNav(value=>!value)}><Menu size={20} /></button></div>{mobileNav&&<motion.nav className="teacher-mobile-nav" initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}}>{teacherNav.map(([Icon,label],i)=><button key={label} className={activeNav===i?'active':''} onClick={()=>selectNav(i,label)}><Icon size={18}/>{label}</button>)}<button className={activeNav===7?'active':''} onClick={()=>selectNav(7,'Brand Kit')}><Palette size={18}/>Brand Kit</button><button className={activeNav===8?'active':''} onClick={()=>selectNav(8,'ตั้งค่า')}><Settings size={18}/>ตั้งค่า</button></motion.nav>}</header>
    <div className="dash-content">{activeNav === 0 ? <><div className="dash-title"><div><h1>ภาพรวมห้องเรียน {selectedClass}</h1><p>นักเรียนทั้งหมด 40 คน · ข้อมูลอัปเดตล่าสุดวันนี้ 09:30</p></div><button onClick={() => setPeriod(value => value === 'สัปดาห์นี้' ? 'เดือนนี้' : 'สัปดาห์นี้')}><CalendarDays size={17} /> {period} {period === 'สัปดาห์นี้' ? '(13–19 พ.ค. 2569)' : '(พฤษภาคม 2569)'}<ChevronDown size={14}/></button></div>
      <div className="summary-grid">{summaryCards.map((d,i)=><SummaryCard key={d[1]} data={d} index={i} onOpen={() => setActiveNav(i === 0 ? 1 : i === 3 ? 4 : 2)}/>)}</div>
      <div className="dashboard-grid top-grid"><FollowUp openStudent={(name) => openModal('student', {name})} openAll={() => setActiveNav(4)} /><LearningProgress notify={notify} openReport={() => setActiveNav(3)} /><AssignmentStatus openAssignments={() => setActiveNav(2)} /></div>
      <div className="dashboard-grid bottom-grid"><AIUsage notify={notify} openUsage={() => setActiveNav(5)} demo={demo}/><Wellbeing notify={notify} openReport={() => setActiveNav(4)} demo={demo} /><ActivityGenerator notify={notify} /></div>
      <div className="dashboard-footer"><div className="recent-activity"><span className="activity-icon"><Sprout size={19}/></span><div><b>กิจกรรมล่าสุดจากแอปนักเรียน</b><p>{demo.history[0]?.title || 'ยังไม่มีกิจกรรม'} · {demo.history[0]?.detail || 'รอการอัปเดต'}</p></div><span>{demo.history[0]?.at || '—'}</span></div><div className="sdg"><span>SDG 4</span><span>SDG 3</span><span>SDG 9</span></div></div></> : <TeacherWorkspaceRouter activeNav={activeNav} openModal={openModal} notify={notify} demo={demo} dataActions={dataActions}/>}</div>
  </main></motion.div>
}

function WellbeingQuiz({ close, onSubmit }) {
  const questions = ['ช่วง 3–4 วันนี้ มีวันที่รู้สึกว่างานเรียนเยอะจนเริ่มไม่ไหวไหม?', 'มีบทเรียนที่ตามไม่ทันจนรู้สึกกังวลไหม?', 'พักผ่อนไม่พอจนไม่มีแรงเรียนหรือทำงานไหม?', 'มีวันที่ไม่อยากเริ่มการบ้านหรือเข้าเรียนไหม?']
  const choices = [['ไม่เลย',0],['บางครั้ง',1],['บ่อย',2]]
  const [answers,setAnswers] = useState(Array(questions.length).fill(null))
  const [result,setResult] = useState(null)
  const finish = () => { const score=answers.reduce((sum,value)=>sum+value,0); setResult(onSubmit(score)) }
  if (result) return <div className="assessment-result"><MascotPose pose={result.color==='green'?'celebrate':result.color==='yellow'?'care':'point'} className={`result-pose ${result.color}`} label="Bloom แสดงผลความพร้อม"/><small>ภาพรวมความพร้อมช่วงนี้</small><h2>{result.level}</h2><p>{result.message}</p>{result.color==='red'&&<div className="care-roadmap"><b>ขั้นตอนช่วยเหลือโดยคนจริง</b><span>1. ระบบแจ้งครูประจำชั้น</span><span>2. ครูชวนคุยเป็นการส่วนตัว</span><span>3. หากจำเป็น ครูประสานครูแนะแนวหรือผู้เชี่ยวชาญ</span><small>BloomAI ไม่วินิจฉัยและไม่จัดการเคสแทนครู</small></div>}<div className="result-points"><BloomIcon name="star" size="xs"/> +30 คะแนน</div><p className="assessment-disclaimer"><AlertCircle size={13}/> ผลนี้เป็นสัญญาณเพื่อช่วยจัดการเรียนรู้ ไม่ใช่การวินิจฉัยทางการแพทย์</p><button className="modal-primary" onClick={close}>บันทึกและกลับหน้าหลัก</button></div>
  return <div><span className="modal-kicker">เช็กอินการเรียน · 4 ข้อ</span><h2>ช่วง 3–4 วันนี้ เรียนเป็นอย่างไรบ้าง?</h2><p className="modal-lead">เลือกคำตอบสั้น ๆ ไม่มีคำตอบถูกผิด ครูจะเห็นเฉพาะระดับเพื่อช่วยปรับจังหวะการเรียน</p><div className="assessment-list">{questions.map((question,index)=><section className="assessment-question" key={question}><b>{index+1}. {question}</b><div>{choices.map(([label,value])=><button key={label} aria-label={`${question} ${label}`} className={answers[index]===value?'selected':''} onClick={()=>setAnswers(current=>current.map((item,i)=>i===index?value:item))}>{label}</button>)}</div></section>)}</div><p className="assessment-disclaimer"><AlertCircle size={13}/> ไม่ใช่แบบวินิจฉัยทางการแพทย์</p><button className="modal-primary" disabled={answers.some(value=>value===null)} onClick={finish}>ดูภาพรวมความพร้อม <ArrowRight size={17}/></button></div>
}

function AptitudeQuiz({ close, onSubmit }) {
  const questions = [
    ['เลือกฐานกิจกรรมที่อยากเริ่มก่อน',[['สตูดิโอออกแบบ','creative'],['ห้องแก้ปริศนา','analytical'],['ภารกิจช่วยเพื่อน','social'],['ห้องสร้างของจริง','practical'],['ฐานนำทีม','leadership']]],
    ['ถ้าโรงเรียนมีวันว่าง คุณอยากทำอะไร?',[['ทำหนังสั้น','creative'],['ทดลองหาคำตอบ','analytical'],['สอนรุ่นน้อง','social'],['ประกอบหุ่นยนต์','practical'],['จัดงานโรงเรียน','leadership']]],
    ['เวลาทีมเจอปัญหา คุณมักจะ',[['คิดไอเดียใหม่','creative'],['แยกสาเหตุทีละข้อ','analytical'],['ฟังทุกคนแล้วช่วยเชื่อม','social'],['ลงมือทดลองทันที','practical'],['วางแผนและแบ่งหน้าที่','leadership']]],
    ['ของรางวัลที่อยากปลดล็อกที่สุด',[['ชุดวาดภาพ','creative'],['เกมฝึกสมอง','analytical'],['บัตรกิจกรรมกลุ่ม','social'],['ชุด DIY','practical'],['สมุดวางแผนโปรเจกต์','leadership']]],
  ]
  const [answers,setAnswers] = useState(Array(questions.length).fill(null))
  const [result,setResult] = useState(null)
  const finish = () => { const count=answers.reduce((all,key)=>({...all,[key]:(all[key]||0)+1}),{}); const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0][0]; setResult(onSubmit(top)) }
  if (result) return <div className="assessment-result"><MascotPose pose="reward" className="result-pose" label="Bloom ถือดาวรางวัล"/><small>กลุ่มความสนใจที่เด่นตอนนี้</small><h2>{result.title}</h2><p>{result.description}</p><div className="career-result"><b>สายการเรียนที่ลองสำรวจ</b><span>{result.tracks.join(' · ')}</span><b>ตัวอย่างอาชีพ</b><span>{result.careers.join(' · ')}</span></div><p className="assessment-disclaimer"><Sprout size={13}/> ผลนี้เปลี่ยนแปลงได้เมื่อได้ลองกิจกรรมใหม่ ไม่ได้ฟันธงอนาคตของคุณ</p><div className="result-points"><BloomIcon name="star" size="xs"/> +80 คะแนน</div><button className="modal-primary" onClick={close}>เก็บผลไว้ในโปรไฟล์</button></div>
  return <div><span className="modal-kicker">มินิเกมสำรวจตัวตน · 4 ด่าน</span><h2>เลือกกิจกรรมที่อยากลองที่สุด</h2><p className="modal-lead">สำรวจ 5 กลุ่มความสนใจ ไม่มีคำตอบถูกหรือผิด และผลเปลี่ยนได้เสมอ</p><div className="aptitude-list">{questions.map(([question,options],index)=><section className="aptitude-question" key={question}><b>{index+1}. {question}</b>{options.map(([label,value])=><button key={label} aria-label={`${question} ${label}`} className={answers[index]===value?'selected':''} onClick={()=>setAnswers(current=>current.map((item,i)=>i===index?value:item))}>{answers[index]===value?<CheckCircle2 size={17}/>:<span/>}{label}</button>)}</section>)}</div><button className="modal-primary" disabled={answers.some(value=>value===null)} onClick={finish}>เปิดผลการสำรวจ <ArrowRight size={17}/></button></div>
}

function MissionSubmit({ close, onSubmit, demo, initialAssignment }) {
  const missions = [...new Set([initialAssignment,...(demo.customAssignments || []).map(item=>item.title),'การบ้านสมการเชิงเส้น','ใบงานระบบสุริยะ','My Dream Career','บันทึกการอ่าน'].filter(Boolean))]
  const [selected,setSelected] = useState(initialAssignment || missions[0])
  const [method,setMethod] = useState('online')
  const [fileName,setFileName] = useState('')
  const finish = () => { onSubmit(selected,50,{method,methodLabel:method==='online'?'ส่งออนไลน์':'ส่งกับครูแล้ว',fileName:method==='online'?fileName:''}); close() }
  return <div><span className="modal-kicker">ส่งงานได้ 2 แบบ</span><h2>ส่งงานแบบไหน?</h2><p className="modal-lead">เลือกงานและวิธีส่ง คุณครูจะเห็นสถานะทันที</p><label className="assignment-select-label">งานที่ต้องการส่ง<select aria-label="เลือกงาน" value={selected} onChange={e=>setSelected(e.target.value)}>{missions.map(name=><option key={name}>{name}</option>)}</select></label><div className="submission-methods"><button className={method==='online'?'selected':''} onClick={()=>setMethod('online')}><span><Laptop size={21}/></span><div><b>ส่งออนไลน์</b><small>ถ่ายรูปหรือแนบไฟล์งาน</small></div>{method==='online'&&<CheckCircle2 size={18}/>}</button><button className={method==='physical'?'selected':''} onClick={()=>setMethod('physical')}><span><Hand size={21}/></span><div><b>ส่งกับครูแล้ว</b><small>งานกระดาษหรือสมุดบนโต๊ะครู</small></div>{method==='physical'&&<CheckCircle2 size={18}/>}</button></div>{method==='online'&&<label className="file-picker"><Camera size={18}/><span><b>{fileName||'ถ่ายรูปหรือแนบผลงาน'}</b><small>เลือกภาพหรือเอกสารผลงานที่ต้องการส่ง</small></span><input type="file" accept="image/*,.pdf" onChange={e=>setFileName(e.target.files?.[0]?.name||'')}/></label>}<button className="modal-primary" onClick={finish}>{method==='online'?'ส่งงานออนไลน์':'ยืนยันว่าส่งกับครูแล้ว'} · รับ 50 คะแนน</button></div>
}

function CreateAssignment({ close, onCreate }) {
  const [title,setTitle] = useState('โครงงานเมืองสีเขียว')
  const [subject,setSubject] = useState('วิทยาศาสตร์')
  const [due,setDue] = useState('ศุกร์ 23:59')
  const [material,setMaterial] = useState('ใบความรู้เมืองสีเขียว')
  const [content,setContent] = useState('ให้นักเรียนออกแบบเมืองที่ลดขยะ ประหยัดพลังงาน และอธิบายเหตุผลของแนวคิด')
  const finish = () => { if (!title.trim()) return; onCreate({title:title.trim(),subject,due,material,content}); close() }
  return <div><span className="modal-kicker">สร้างงานใหม่</span><h2>มอบหมายงานให้นักเรียน</h2><p className="modal-lead">แนบรายละเอียดให้เด็กอ่านและช่วยให้ BloomAI ตอบเรื่องงานนี้ได้ถูกต้อง</p><div className="assignment-form"><label>ชื่องาน<input aria-label="ชื่องาน" value={title} onChange={e=>setTitle(e.target.value)}/></label><label>วิชา<select aria-label="วิชา" value={subject} onChange={e=>setSubject(e.target.value)}>{['คณิตศาสตร์','วิทยาศาสตร์','ภาษาอังกฤษ','ภาษาไทย'].map(item=><option key={item}>{item}</option>)}</select></label><label>กำหนดส่ง<input aria-label="กำหนดส่ง" value={due} onChange={e=>setDue(e.target.value)}/></label><label>เอกสารประกอบ<input aria-label="เอกสารประกอบ" value={material} onChange={e=>setMaterial(e.target.value)}/></label><label className="full">คำชี้แจงงาน<textarea aria-label="คำชี้แจงงาน" value={content} onChange={e=>setContent(e.target.value)}/></label></div><div className="hybrid-note"><Laptop size={17}/><Hand size={17}/><span><b>ส่งได้ทั้งออนไลน์และส่งกับครู</b><small>BloomAI จะช่วยตอบจากรายละเอียดของงานนี้</small></span></div><button className="modal-primary" onClick={finish}>สร้างและมอบหมายงาน</button></div>
}

function AudioSettings({ soundEnabled, setSoundEnabled, sfxVolume, setSfxVolume, musicEnabled, setMusicEnabled, musicVolume, setMusicVolume, musicPlaying, previewMusic, close }) {
  return <div className="audio-settings"><span className="modal-kicker">เสียงของนักเรียน</span><h2>ตั้งค่าเสียง EduBloom</h2><p className="modal-lead">ปรับเพลงพื้นหลังและเสียงตอบรับแยกกัน ระบบจะจำค่าที่เลือกไว้</p><section><div className="audio-setting-head"><span className="audio-setting-icon"><Music2 size={19}/></span><div><b>เพลงพื้นหลัง</b><small>Medieval Travelers Journey · เล่นวน</small></div><button role="switch" aria-label="เพลงพื้นหลัง" aria-checked={musicEnabled} className={`audio-switch ${musicEnabled?'on':''}`} onClick={()=>setMusicEnabled(!musicEnabled)}><i/></button></div><label className={musicEnabled?'':'disabled'}>ระดับเพลง <output>{musicVolume}%</output><input aria-label="ระดับเพลงพื้นหลัง" type="range" min="0" max="50" value={musicVolume} disabled={!musicEnabled} onChange={e=>setMusicVolume(Number(e.target.value))}/></label>{musicEnabled&&<button className="audio-preview" onClick={previewMusic}><Music2 size={15}/> ลองฟังเพลง</button>}</section><section><div className="audio-setting-head"><span className="audio-setting-icon"><Volume2 size={19}/></span><div><b>เสียงตอบรับ</b><small>แต้ม ปุ่ม ภารกิจ และ BloomAI</small></div><button role="switch" aria-label="เสียงตอบรับ" aria-checked={soundEnabled} className={`audio-switch ${soundEnabled?'on':''}`} onClick={()=>setSoundEnabled(!soundEnabled)}><i/></button></div><label className={soundEnabled?'':'disabled'}>ระดับเสียงตอบรับ <output>{sfxVolume}%</output><input aria-label="ระดับเสียงตอบรับ" type="range" min="0" max="100" value={sfxVolume} disabled={!soundEnabled} onChange={e=>setSfxVolume(Number(e.target.value))}/></label></section><p className="youtube-note">เพลงเปิดเบา ๆ ที่ 14% และจะเริ่มหลังแตะหน้าจอครั้งแรกหากยังไม่ได้เล่น</p><button className="modal-primary" onClick={close}>บันทึกการตั้งค่า</button></div>
}

function WardrobeRoom({ current, currentPreset, onSave, close }) {
  const [draftPreset, setDraftPreset] = useState(currentPreset || DEFAULT_AVATAR_PRESET)
  const randomize = () => setDraftPreset(AVATAR_PRESETS[Math.floor(Math.random()*AVATAR_PRESETS.length)].id)
  return <div className="wardrobe-room">
    <div className="wardrobe-heading"><span className="modal-kicker">แต่งตัว</span><h2>เลือกลุคของคุณ</h2></div>
    <div className="wardrobe-preview"><motion.div key={draftPreset} initial={{opacity:.5,scale:.94}} animate={{opacity:1,scale:1}} transition={{duration:.2,ease}}><StudentAvatar preset={draftPreset} size="full" label="ตัวอย่างลุค"/></motion.div><div><b>น้องพิมพ์</b><small>{AVATAR_PRESETS.find(item=>item.id===draftPreset)?.label}</small><button onClick={randomize}><Shuffle size={15}/> สุ่มลุค</button></div></div>
    <div className="wardrobe-options preset-grid preset-only-grid" aria-label="ลุคทั้งหมด">{AVATAR_PRESETS.map(item=><button key={item.id} className={draftPreset===item.id?'selected':''} onClick={()=>setDraftPreset(item.id)} aria-label={`เลือกลุค ${item.label}`}><PresetAvatar preset={item.id} size="option" label=""/><span>{item.label}</span>{draftPreset===item.id&&<CheckCircle2 size={16}/>}</button>)}</div>
    <div className="wardrobe-actions"><button className="wardrobe-cancel" onClick={close}>ไว้ทีหลัง</button><button className="modal-primary" onClick={()=>onSave(current,draftPreset)}>ใช้ลุคนี้</button></div>
  </div>
}

const knowledgeQuestions = [
  {subject:'คณิตศาสตร์',question:'ถ้า 3x + 5 = 20 แล้ว x เท่ากับเท่าไร?',options:['3','5','8','15'],answer:1,hint:'ย้าย 5 ไปอีกข้างก่อน แล้วหารด้วย 3'},
  {subject:'วิทยาศาสตร์',question:'พืชใช้ก๊าซใดในการสังเคราะห์ด้วยแสง?',options:['ออกซิเจน','ไนโตรเจน','คาร์บอนไดออกไซด์','ไฮโดรเจน'],answer:2,hint:'พืชรับก๊าซนี้จากอากาศเพื่อสร้างอาหาร'},
  {subject:'ภาษาไทย',question:'ข้อใดเป็นคำประสม?',options:['บ้านเรือน','รถไฟ','ดีดี','โต๊ะ'],answer:1,hint:'เกิดจากคำสองคำรวมกันและมีความหมายใหม่'},
  {subject:'ภาษาอังกฤษ',question:'Choose the correct sentence.',options:['She go to school.','She goes to school.','She going school.','She gone school.'],answer:1,hint:'ประธานเอกพจน์ใน Present Simple เติม s ที่กริยา'},
  {subject:'รอบตัว',question:'การแยกขยะข้อใดช่วยรีไซเคิลได้ดีที่สุด?',options:['รวมทุกอย่างในถุงเดียว','ล้างบรรจุภัณฑ์แล้วแยกประเภท','เผาขยะทั้งหมด','ทิ้งขยะเปียกรวมกับกระดาษ'],answer:1,hint:'ของสะอาดและแยกประเภทนำกลับมาใช้ได้ง่ายกว่า'},
]

function KnowledgeQuiz({ close, onSubmit, demo }) {
  const alreadyDone=demo.submissions?.some(item=>item.assignment==='แบบทดสอบท้าทายสมอง')
  const [step,setStep]=useState(0)
  const [score,setScore]=useState(0)
  const [combo,setCombo]=useState(0)
  const [bestCombo,setBestCombo]=useState(0)
  const [lives,setLives]=useState(3)
  const [fiftyUsed,setFiftyUsed]=useState(false)
  const [hiddenOptions,setHiddenOptions]=useState([])
  const [feedback,setFeedback]=useState(null)
  const [complete,setComplete]=useState(null)
  const [chestOpen,setChestOpen]=useState(false)
  const item=knowledgeQuestions[step]
  const stages=['ป่าตัวเลข','เรือนกระจก','หอคำศัพท์','ปราสาทภาษา','บอสพิทักษ์โลก']
  const xp=score*20+bestCombo*5
  const choose=index=>{
    if(feedback)return
    const correct=index===item.answer
    const nextCombo=correct?combo+1:0
    if(correct)setScore(value=>value+1)
    else setLives(value=>Math.max(0,value-1))
    setCombo(nextCombo)
    setBestCombo(value=>Math.max(value,nextCombo))
    setFeedback({index,correct})
  }
  const useFifty=()=>{
    if(fiftyUsed||feedback)return
    setFiftyUsed(true)
    setHiddenOptions(item.options.map((_,index)=>index).filter(index=>index!==item.answer).slice(0,2))
  }
  const next=()=>{
    if(step<knowledgeQuestions.length-1){setStep(value=>value+1);setFeedback(null);setHiddenOptions([]);return}
    const reward=alreadyDone?0:30+(score*10)+(bestCombo>=3?20:0)
    if(!alreadyDone)onSubmit('แบบทดสอบท้าทายสมอง',reward,{method:'quiz',methodLabel:'ทำแบบทดสอบ',fileName:`${score}/5 คะแนน`})
    setComplete({reward})
  }
  if(complete)return <div className={`quiz-complete ${chestOpen?'opened':''}`}><motion.div initial={{scale:.72,rotate:-8}} animate={{scale:1,rotate:0}} transition={{type:'spring',stiffness:260,damping:18}}><MascotPose pose="celebrate" label="Bloom ฉลองผลแบบทดสอบ"/></motion.div><span>เคลียร์แผนที่ครบ 5 ด่าน</span><h2>{score}/5 ดาว</h2><p>{score===5?'เพอร์เฟกต์! ปราบบอสแบบไร้รอยขีดข่วน':score>=3?'ภารกิจสำเร็จ กล่องรางวัลรออยู่':'ผ่านด่านแล้ว กลับมาเก็บดาวเพิ่มได้'}</p>{!chestOpen?<motion.button className="reward-chest" onClick={()=>setChestOpen(true)} whileTap={{scale:.94}} animate={{y:[0,-5,0]}} transition={{repeat:Infinity,duration:1.4}}><Gift size={34}/><b>เปิดกล่องรางวัล</b><small>แตะเพื่อรับ XP และแต้ม</small></motion.button>:<motion.div initial={{opacity:0,scale:.9}} animate={{opacity:1,scale:1}}><div className="chest-burst"><Star size={22} fill="currentColor"/><b>+{xp} XP</b></div><div className="quiz-result-stats"><div><small>คอมโบสูงสุด</small><b>×{bestCombo}</b></div><div><small>หัวใจเหลือ</small><b>{lives}/3</b></div><div><small>แต้มรางวัล</small><b>+{complete.reward}</b></div></div>{alreadyDone&&<small className="quiz-replay-note">รอบฝึกซ้ำไม่รับแต้มเพิ่ม</small>}<button className="modal-primary" onClick={close}>รับรางวัลและกลับภารกิจ</button></motion.div>}</div>
  return <div className="knowledge-quiz"><div className="quest-title"><span>{step===4?'ด่านบอส':'ด่าน '+(step+1)}</span><b>{stages[step]}</b></div><div className="quest-map" aria-label={`ความคืบหน้าด่าน ${step+1} จาก 5`}>{stages.map((stage,index)=><span key={stage} className={index<step?'cleared':index===step?'active':''}>{index<step?<Check size={12}/>:index===4?<Trophy size={13}/>:index+1}</span>)}</div><div className="quiz-hud"><span className="life-meter" aria-label={`หัวใจเหลือ ${lives}`}>{[0,1,2].map(value=><Heart key={value} size={14} fill={value<lives?'currentColor':'none'} className={value<lives?'alive':'lost'}/>)}</span><b className={combo>=2?'hot':''}><Target size={14}/> ×{combo}</b><strong><Star size={13} fill="currentColor"/> {xp} XP</strong></div><div className="quiz-progress"><motion.i style={{transformOrigin:'left'}} animate={{scaleX:(step+(feedback?1:0))/knowledgeQuestions.length}} transition={{duration:.28,ease}}/></div><div className="quiz-powerbar"><span>พลัง Bloom</span><button disabled={fiftyUsed||Boolean(feedback)} onClick={useFifty}><BrainCircuit size={14}/>{fiftyUsed?'ใช้แล้ว':'ตัด 2 ตัวเลือก'}</button></div><AnimatePresence mode="wait"><motion.section key={step} className={`quiz-card ${step===4?'boss':''}`} initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}} transition={{duration:.22}}><small>{step===4?'ภารกิจบอส · '+item.subject:item.subject}</small><h2>{item.question}</h2><div className="quiz-options">{item.options.map((option,index)=>{const state=feedback?(index===item.answer?'correct':index===feedback.index?'wrong':'muted'):hiddenOptions.includes(index)?'eliminated':'';return <button key={option} disabled={Boolean(feedback)||hiddenOptions.includes(index)} className={state} onClick={()=>choose(index)}><span>{String.fromCharCode(65+index)}</span><b>{hiddenOptions.includes(index)?'ถูกพลัง Bloom ตัดออก':option}</b>{state==='correct'&&<CheckCircle2 size={18}/>} {state==='wrong'&&<XCircle size={18}/>}</button>})}</div>{feedback&&<motion.div className={`quiz-feedback ${feedback.correct?'correct':'wrong'}`} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}><b>{feedback.correct?combo>=2?`คอมโบ ×${combo}! รับโบนัส XP`:'โจมตีสำเร็จ! +20 XP':'เสีย 1 หัวใจ แต่ยังไปต่อได้'}</b><p>{item.hint}</p></motion.div>}</motion.section></AnimatePresence>{feedback&&<button className="modal-primary quiz-next" onClick={next}>{step===knowledgeQuestions.length-1?'เปิดกล่องรางวัล':'เข้าสู่ด่าน '+(step+2)} <ArrowRight size={17}/></button>}</div>
}

function MiniGame({ close, onSubmit }) {
  const rounds=[
    {world:'เกาะไอเดีย',question:'เลือกพลังพิเศษที่อยากใช้ทำภารกิจ',options:[['palette','สร้างภาพให้ทุกคนตื่นเต้น','ความคิดสร้างสรรค์'],['brain','แก้ปริศนาที่ยากที่สุด','การคิดวิเคราะห์'],['heart','รวมทีมให้ผ่านไปด้วยกัน','การสื่อสาร']]},
    {world:'ห้องทดลองลับ',question:'เจอกล่องปริศนา คุณจะทำอย่างไร?',options:[['brain','สังเกตและทดลองทีละวิธี','การคิดวิเคราะห์'],['palette','ออกแบบวิธีเปิดแบบใหม่','ความคิดสร้างสรรค์'],['heart','ชวนเพื่อนช่วยกันคิด','การสื่อสาร']]},
    {world:'เมืองอนาคต',question:'อยากรับบทไหนในทีมสร้างเมือง?',options:[['heart','ผู้นำที่ฟังทุกคน','การสื่อสาร'],['palette','นักออกแบบเมือง','ความคิดสร้างสรรค์'],['brain','วิศวกรแก้ปัญหา','การคิดวิเคราะห์']]},
  ]
  const [round,setRound]=useState(0)
  const [selected,setSelected]=useState(null)
  const [traits,setTraits]=useState([])
  const [complete,setComplete]=useState(null)
  const item=rounds[round]
  const advance=()=>{
    if(selected===null)return
    const nextTraits=[...traits,item.options[selected][2]]
    if(round<rounds.length-1){setTraits(nextTraits);setRound(value=>value+1);setSelected(null);return}
    const result=nextTraits.reduce((best,trait)=>nextTraits.filter(value=>value===trait).length>nextTraits.filter(value=>value===best).length?trait:best,nextTraits[0])
    const profileKey={ความคิดสร้างสรรค์:'creative',การคิดวิเคราะห์:'analytical',การสื่อสาร:'social'}[result]
    setComplete({trait:result,profile:onSubmit(profileKey)})
  }
  return complete ? <div className="game-result discovery-result"><motion.div initial={{scale:.8,opacity:0}} animate={{scale:1,opacity:1}} className="game-result-mascot"><MascotPose pose="celebrate" label="Bloom แสดงความยินดี"/></motion.div><small>เคลียร์ครบ 3 โลก</small><h2>พลังเด่น: {complete.trait}</h2><p>{complete.profile.description}</p><div className="career-result"><b>สายการเรียนที่น่าลอง</b><span>{complete.profile.tracks.join(' · ')}</span><b>ตัวอย่างอาชีพ</b><span>{complete.profile.careers.join(' · ')}</span></div><div className="talent-badges"><span><Trophy size={15}/> นักสำรวจ Lv.2</span><span><Star size={15}/> 3/3 ฉาก</span></div><div className="result-points"><Star size={16} fill="currentColor"/> +80 คะแนน</div><button className="modal-primary" onClick={close}>รับเหรียญและกลับภารกิจ</button></div>
  : <div className="discovery-game"><div className="game-hud"><span>โลก {round+1}/3</span><b><Star size={13} fill="currentColor"/> {round*25} XP</b></div><div className="game-map">{rounds.map((value,index)=><span key={value.world} className={index<round?'cleared':index===round?'active':''}>{index<round?<Check size={13}/>:index+1}<small>{value.world}</small></span>)}</div><motion.div key={round} initial={{opacity:0,x:18}} animate={{opacity:1,x:0}}><h2>{item.question}</h2><p className="modal-lead">เลือกการ์ดที่เป็นตัวคุณมากที่สุด ไม่มีคำตอบผิด</p><div className="game-options game-cards">{item.options.map(([icon,title,trait],index)=><button key={title} className={selected===index?'selected':''} onClick={()=>setSelected(index)}><BloomIcon name={icon} size="sm"/><div><b>{title}</b><small>{trait}</small></div>{selected===index&&<CheckCircle2 size={19}/>}</button>)}</div></motion.div><button className="modal-primary" disabled={selected===null} onClick={advance}>{round===rounds.length-1?'ปลดล็อกพลังประจำตัว':'วาร์ปไปโลกถัดไป'} <ArrowRight size={17}/></button></div>
}

function RewardsDemo({ close, points, spendPoints }) {
  const rewards = rewardItems.slice(0,3)
  return <div><MascotPose pose="celebrate" className="reward-mascot" label="Bloom ฉลองของรางวัล"/><span className="modal-kicker">ร้านแลกแต้ม · ของจริง</span><h2>ของแนะนำจากร้านเดียวกัน</h2><p className="modal-lead wallet-balance"><BloomIcon name="star" size="xs"/> คุณมี <b>{points.toLocaleString()}</b> คะแนน</p><div className="reward-grid">{rewards.map(item=><button key={item.name} disabled={points < item.cost} onClick={() => {if(spendPoints(item.cost, item.name)) close()}}><BloomIcon name={item.icon} size="md"/><b>{item.name}</b><small><Star size={12} fill="currentColor"/> {item.cost} คะแนน</small><em>รับที่โรงเรียน · เหลือ {item.stock}</em></button>)}</div></div>
}

function StudentDetail({ name, close, notify, demo }) {
  const isPim=name.startsWith('น้องพิมพ์')
  const level=isPim?demo.wellbeing.level:'ควรชวนคุย'
  const color=isPim?demo.wellbeing.color:'red'
  return <div className="student-detail"><div className="detail-person"><Avatar/><div><small>นักเรียน ม.2/3</small><h2>{name}</h2><span className={`status ${color}`}><AlertCircle size={13}/> {level}</span></div></div><div className="detail-insight"><span><Heart size={18}/></span><div><b>เหตุผลที่ระบบแนะนำให้ครูตรวจสอบ</b><p>{color==='red'?'ความพร้อมลดลงต่อเนื่องร่วมกับพฤติกรรมส่งงานช้าลง':'ดูจากเช็กอิน การส่งงาน และหัวข้อที่ขอให้ BloomAI ช่วยประกอบกัน'}</p></div></div><div className="detail-stats"><div><small>ส่งงาน</small><b>{isPim?`${demo.submissions.length}/4`:'7/10'}</b></div><div><small>ความพร้อม</small><b>{level}</b></div><div><small>BloomAI ตามงาน</small><b>{isPim?demo.aiUsage.length:4} ครั้ง</b></div></div><h3>ประวัติกิจกรรมนักเรียน</h3><div className="student-timeline">{(isPim?demo.history:DEFAULT_DEMO_DATA.history).slice(0,5).map(item=><div key={item.id}><i/><span><b>{item.title}</b><small>{item.detail} · {item.at}</small></span></div>)}</div><h3>สิ่งที่ครูทำต่อได้</h3><div className="detail-actions"><button onClick={() => notify('เพิ่มนัดพูดคุยในตารางครูแล้ว', 'success')}><CalendarDays size={17}/> นัดพูดคุย</button><button onClick={() => notify('ปรับจังหวะงานให้นักเรียนแล้ว', 'success')}><Heart size={17}/> ปรับจังหวะงาน</button></div>{color==='red'&&<p className="assessment-disclaimer"><AlertCircle size={13}/> ระบบแสดงสัญญาณและเหตุผลเท่านั้น ครูเป็นผู้ชวนคุยและส่งต่อครูแนะแนวหรือผู้เชี่ยวชาญ</p>}<button className="modal-primary" onClick={close}>เสร็จสิ้น</button></div>
}

function InfoDemo({ title, body, close }) {
  return <div className="info-demo"><MascotPose pose="wave" className="info-mascot" label="Bloom ให้ข้อมูล"/><h2>{title}</h2><p>{body}</p><button className="modal-primary" onClick={close}>เข้าใจแล้ว</button></div>
}

function NotificationsDemo({ close, notify }) {
  const [read, setRead] = useState([])
  const items = [['ส่งงานสำเร็จ','การบ้านคณิตศาสตร์ถูกบันทึกแล้ว'],['ภารกิจใหม่','แบบสำรวจความสนใจพร้อมให้ทำ'],['คุณครูส่งข้อความ','เก่งมาก ทำต่อไปนะ']]
  return <div><span className="modal-kicker">การแจ้งเตือน</span><h2>อัปเดตล่าสุด</h2><div className="notification-list">{items.map(([title,body],i)=><button key={title} className={read.includes(i)?'read':''} onClick={() => {setRead(values => [...new Set([...values,i])]);notify('ทำเครื่องหมายว่าอ่านแล้ว','success')}}><span>{read.includes(i)?<CheckCircle2 size={18}/>:<Bell size={18}/>}</span><div><b>{title}</b><small>{body}</small></div></button>)}</div><button className="modal-primary" onClick={close}>ปิดการแจ้งเตือน</button></div>
}

function QuickActions({ openFlow }) {
  const actions = [['heart','เช็กความพร้อมการเรียน','wellbeing'],['palette','ความถนัดและอาชีพ','aptitude'],['clipboard','ส่งภารกิจ','submit'],['trophy','แลกของรางวัล','rewards']]
  return <div className="quick-actions-wrap"><MascotPose pose="point" className="quick-mascot" label="Bloom ช่วยเลือกเมนู"/><span className="modal-kicker">ทำรายการด่วน</span><h2>อยากทำอะไรต่อ?</h2><div className="quick-actions">{actions.map(([icon,label,type])=><button key={label} onClick={() => openFlow(type)}><BloomIcon name={icon} size="sm" label={label}/>{label}<ArrowRight size={16}/></button>)}</div></div>
}

function SearchDemo({ close, notify }) {
  const [query, setQuery] = useState('')
  const names = ['น้องพิมพ์ ศ.', 'น้องกานต์ธิดา อ.', 'น้องธนภัทร พ.']
  const results = names.filter(name => name.includes(query.trim()))
  return <div><span className="modal-kicker">ค้นหา</span><h2>ค้นหานักเรียน</h2><div className="modal-search"><Search size={18}/><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="พิมพ์ชื่อหรือเลขที่..."/></div><div className="search-results">{results.map(name=><button key={name} onClick={() => {notify(`เปิดโปรไฟล์ ${name}`,'info');close()}}><Avatar small/><span>{name}<small>นักเรียนชั้น ม.2/3</small></span><ArrowRight size={16}/></button>)}{!results.length&&<p>ไม่พบนักเรียนที่ค้นหา</p>}</div></div>
}

function DemoModal({ modal, close, notify, points, addPoints, spendPoints, openModal, onWellbeing, onAptitude, onCompleteMission, onCreateAssignment, onSaveAvatar, demo, audioSettings }) {
  if (!modal) return null
  const content = modal.type === 'wellbeing' ? <WellbeingQuiz close={close} onSubmit={onWellbeing}/>
    : modal.type === 'aptitude' ? <MiniGame close={close} onSubmit={onAptitude}/>
    : modal.type === 'submit' ? <MissionSubmit close={close} onSubmit={onCompleteMission} demo={demo} initialAssignment={modal.data?.assignment}/>
    : modal.type === 'createAssignment' ? <CreateAssignment close={close} onCreate={onCreateAssignment}/>
    : modal.type === 'audioSettings' ? <AudioSettings {...audioSettings} close={close}/>
    : modal.type === 'wardrobe' ? <WardrobeRoom current={demo.avatar} currentPreset={demo.avatarPreset} onSave={onSaveAvatar} close={close}/>
    : modal.type === 'knowledgeQuiz' ? <KnowledgeQuiz close={close} onSubmit={onCompleteMission} demo={demo}/>
    : modal.type === 'minigame' ? <MiniGame close={close} onSubmit={onAptitude}/>
    : modal.type === 'rewards' ? <RewardsDemo close={close} points={points} spendPoints={spendPoints}/>
    : modal.type === 'student' ? <StudentDetail name={modal.data?.name || 'นักเรียน'} close={close} notify={notify} demo={demo}/>
    : modal.type === 'notifications' ? <NotificationsDemo close={close} notify={notify}/>
    : modal.type === 'quick' ? <QuickActions openFlow={openModal}/>
    : modal.type === 'search' ? <SearchDemo close={close} notify={notify}/>
    : <InfoDemo title={modal.data?.title || 'ข้อมูลเพิ่มเติม'} body={modal.data?.body || 'ส่วนนี้พร้อมใช้งาน'} close={close}/>
  return <motion.div className="modal-backdrop" role="presentation" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={(e) => e.target === e.currentTarget && close()}><motion.section className="demo-modal" role="dialog" aria-modal="true" aria-label="หน้าต่างข้อมูล" initial={{opacity:0,y:24,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:16,scale:.98}} transition={{duration:.28,ease}}><button className="modal-close" aria-label="ปิด" onClick={close}><XCircle size={22}/></button>{content}</motion.section></motion.div>
}

function Toast({ toast }) {
  if (!toast) return null
  return <motion.div className={`demo-toast ${toast.kind}`} role="status" initial={{opacity:0,y:-12,scale:.96}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:-8}}><span>{toast.kind === 'success' ? <CheckCircle2 size={18}/> : <Bell size={18}/>}</span>{toast.message}</motion.div>
}

export default function App() {
  const [role, setRole] = useState('student')
  const [demo, setDemo] = useState(loadDemoData)
  const [modal, setModal] = useState(null)
  const [toast, setToast] = useState(null)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [soundEnabled, setSoundEnabled] = useState(loadSoundEnabled)
  const [sfxVolume, setSfxVolume] = useState(loadSfxVolume)
  const [musicEnabled, setMusicEnabled] = useState(loadMusicEnabled)
  const [musicVolume, setMusicVolume] = useState(loadMusicVolume)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const points = demo.points
  const notify = (message, kind = 'info', sound = kind === 'success' ? 'success' : 'tap') => { playSfx(sound, soundEnabled, .22, sfxVolume); setToast({ message, kind, id: Date.now() }) }
  const openModal = (type, data = null) => { playSfx('tap', soundEnabled, .14, sfxVolume); setModal({ type, data }) }
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2600)
    return () => window.clearTimeout(timer)
  }, [toast])
  useEffect(() => saveDemoData(demo), [demo])
  useEffect(() => saveSoundEnabled(soundEnabled), [soundEnabled])
  useEffect(() => saveSfxVolume(sfxVolume), [sfxVolume])
  useEffect(() => saveMusicEnabled(musicEnabled), [musicEnabled])
  useEffect(() => saveMusicVolume(musicVolume), [musicVolume])
  useEffect(() => {
    const captureInstall = event => { event.preventDefault(); setInstallPrompt(event) }
    const installed = () => setInstallPrompt(null)
    window.addEventListener('beforeinstallprompt', captureInstall)
    window.addEventListener('appinstalled', installed)
    return () => { window.removeEventListener('beforeinstallprompt', captureInstall); window.removeEventListener('appinstalled', installed) }
  }, [])
  const addPoints = (amount, source) => {
    setDemo(value => ({...value, points:value.points+amount, history:[makeHistory('points',source,`+${amount} คะแนน`),...value.history]}))
    notify(`+${amount} คะแนน · ${source}`, 'success', 'points')
  }
  const spendPoints = (amount, reward) => {
    if (points < amount) { notify('คะแนนยังไม่พอสำหรับรางวัลนี้', 'info', 'error'); return false }
    setDemo(value => ({...value, points:value.points-amount, history:[makeHistory('reward',`แลก ${reward}`,`-${amount} คะแนน`),...value.history]}))
    notify(`แลก ${reward} สำเร็จ · -${amount} คะแนน`, 'success', 'celebrate')
    return true
  }
  const completeMission = (name, reward = 50, submission = {method:'online',methodLabel:'ส่งออนไลน์',fileName:''}) => {
    const alreadySubmitted = demo.submissions?.some(item=>item.assignment===name)
    if (alreadySubmitted) { notify(`${name}: ส่งแล้ว`, 'info'); return false }
    const item = {id:`submission-${Date.now()}`,assignment:name,...submission,submittedAt:'เมื่อสักครู่',status:'submitted'}
    setDemo(value => ({...value, points:value.points+reward, completedMissions:[...new Set([...value.completedMissions,name])], submissions:[item,...(value.submissions||[])], history:[makeHistory('mission',`ส่ง ${name}`,`${submission.methodLabel} · +${reward} คะแนน`),...value.history]}))
    notify(`${submission.methodLabel}สำเร็จ · +${reward} คะแนน`, 'success', 'points')
    return true
  }
  const createAssignment = assignment => {
    setDemo(value=>({...value,customAssignments:[{id:`assignment-${Date.now()}`,...assignment},...(value.customAssignments||[])],history:[makeHistory('assignment',`ครูมอบหมาย ${assignment.title}`,`${assignment.subject} · ${assignment.due}`),...value.history]}))
    notify(`มอบหมาย ${assignment.title} แล้ว`, 'success')
  }
  const reviewAssignment = title => {
    if (demo.reviewedAssignments?.includes(title)) { notify(`เปิดผลตรวจ ${title}`, 'info'); return }
    setDemo(value=>({...value,reviewedAssignments:[...(value.reviewedAssignments||[]),title],submissions:(value.submissions||[]).map(item=>item.assignment===title?{...item,status:'reviewed'}:item),history:[makeHistory('review',`ครูตรวจ ${title}`,'สถานะ: ตรวจแล้ว'),...value.history]}))
    notify(`ตรวจและบันทึก ${title} แล้ว`, 'success')
  }
  const recordAIUsage = usage => {
    const item={id:`ai-${Date.now()}`,...usage,at:new Date().toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'})}
    setDemo(value=>({...value,aiUsage:[item,...(value.aiUsage||[])],history:[makeHistory('ai',usage.topic,`อ้างอิง ${usage.assignment}`),...value.history]}))
  }
  const recordTeacherAI = (label,level) => {
    setDemo(value=>({...value,teacherAiHistory:[makeHistory('teacher-ai',`BloomAI ร่าง${label}`,`ระดับห้อง: ${level}`),...(value.teacherAiHistory||[])],history:[makeHistory('teacher-ai',`ครูสร้าง${label}ด้วย BloomAI`,`ครูตรวจและอนุมัติก่อนใช้`),...value.history]}))
  }
  const saveAvatar = (avatar,avatarPreset) => {
    setDemo(value=>({...value,avatar,avatarPreset,history:[makeHistory('avatar','เปลี่ยนลุคแล้ว',avatarPreset?'เลือกจากห้องแต่งตัว':'ออกแบบลุคเอง'),...value.history]}))
    setModal(null)
    notify('บันทึกอวตารใหม่แล้ว', 'success', 'celebrate')
  }
  const claimDailyReward = () => {
    if (demo.dailyRewardClaimed) return
    setDemo(value=>({...value,points:value.points+20,dailyRewardClaimed:true,history:[makeHistory('streak','รับรางวัลวันต่อเนื่อง',`ต่อเนื่อง ${value.streak || 7} วัน · +20 คะแนน`),...value.history]}))
    notify('+20 คะแนน · รางวัลวันต่อเนื่อง', 'success', 'points')
  }
  const submitWellbeing = score => {
    const result = score <= 2 ? {level:'พร้อมเรียน',color:'green',message:'จังหวะการเรียนช่วงนี้ดูพร้อมดี รักษาเวลาพักและค่อย ๆ ทำงานต่อไปนะ'} : score <= 5 ? {level:'ควรผ่อนจังหวะ',color:'yellow',message:'มีบางเรื่องที่เริ่มหนักไป ลองแบ่งงานเป็นช่วงสั้น ๆ และบอกครูว่าติดตรงไหนได้เลย'} : {level:'ควรชวนคุย',color:'red',message:'ช่วงนี้การเรียนอาจหนักเกินไป ครูจะเห็นเฉพาะระดับเพื่อช่วยปรับงานและชวนคุย ไม่ใช่การวินิจฉัย'}
    const check={id:`ready-${Date.now()}`,score,...result,label:new Date().toLocaleDateString('th-TH',{day:'numeric',month:'short'}),updatedAt:new Date().toISOString()}
    setDemo(value => ({...value, points:value.points+30, wellbeing:{score,...result,updatedAt:check.updatedAt}, readinessHistory:[check,...(value.readinessHistory||[])], history:[makeHistory('wellbeing','เช็กความพร้อมการเรียน',`${result.level} · +30 คะแนน`),...value.history]}))
    notify(`บันทึกความพร้อม: ${result.level}`, 'success', result.color === 'green' ? 'celebrate' : 'success')
    return result
  }
  const submitAptitude = key => {
    const result = interestProfiles[key]
    setDemo(value => ({...value, points:value.points+80, aptitude:{result:result.title,careers:result.careers,tracks:result.tracks,profile:key,updatedAt:new Date().toISOString()}, history:[makeHistory('aptitude','เล่นมินิเกมสำรวจตัวตน',`${result.title} · +80 คะแนน`),...value.history]}))
    notify(`ค้นพบความถนัด: ${result.title}`, 'success', 'celebrate')
    return result
  }
  const downloadFile = (name, content, type) => {
    const url = URL.createObjectURL(new Blob([content], {type}))
    const link = document.createElement('a'); link.href=url; link.download=name; link.style.display='none'; document.body.appendChild(link); link.click(); window.setTimeout(()=>{link.remove();URL.revokeObjectURL(url)},1000)
  }
  const exportData = format => {
    if (format === 'json') downloadFile('edubloom-demo.json', JSON.stringify(demo,null,2), 'application/json')
    else {
      const rows = [['ประเภท','กิจกรรม','รายละเอียด','เวลา'],...demo.history.map(item=>[item.type,item.title,item.detail,item.at])]
      downloadFile('edubloom-history.csv', '\ufeff'+rows.map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(',')).join('\n'), 'text/csv;charset=utf-8')
    }
    notify(format === 'json' ? 'สำรองข้อมูลสำเร็จ' : 'ส่งออกตารางสำเร็จ', 'success')
  }
  const importData = async source => {
    try {
      const parsed = JSON.parse(typeof source === 'string' ? source : await source.text())
      if (typeof parsed.points !== 'number' || !Array.isArray(parsed.history)) throw new Error('invalid')
      setDemo({...DEFAULT_DEMO_DATA,...parsed, wellbeing:{...DEFAULT_DEMO_DATA.wellbeing,...parsed.wellbeing}, aptitude:{...DEFAULT_DEMO_DATA.aptitude,...parsed.aptitude}})
      notify('กู้คืนข้อมูลสำเร็จ', 'success')
    } catch { notify('ข้อมูลสำรองไม่ถูกต้อง กรุณาใช้ข้อมูลที่สร้างจาก EduBloom', 'info', 'error') }
  }
  const resetDemo = () => { setDemo(JSON.parse(JSON.stringify(DEFAULT_DEMO_DATA))); setModal(null); notify('พร้อมเริ่มการนำเสนอใหม่แล้ว', 'success', 'reset') }
  const installApp = async () => {
    if (!installPrompt) { notify('ใช้เมนูเบราว์เซอร์ “เพิ่มไปยังหน้าจอหลัก” เพื่อติดตั้ง', 'info'); return }
    await installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null)
  }
  const changeRole = (next) => { playSfx('transition', soundEnabled, .16, sfxVolume); if(next==='teacher') setMusicPlaying(false); setRole(next); setModal(null); setToast({message:next === 'student' ? 'เปลี่ยนเป็นมุมมองนักเรียน' : 'เปลี่ยนเป็นมุมมองครู',kind:'info',id:Date.now()}) }
  const toggleSound = () => setSoundEnabled(value => { const next=!value; if(next) playSfx('tap', true, .16, sfxVolume); return next })
  const audioSettings = {soundEnabled,setSoundEnabled,sfxVolume,setSfxVolume,musicEnabled,setMusicEnabled,musicVolume,setMusicVolume,musicPlaying,previewMusic:()=>window.dispatchEvent(new Event('edubloom:play-music'))}
  const dataActions = {onExport:exportData,onImport:importData,onReset:resetDemo,onInstall:installApp,canInstall:Boolean(installPrompt),onReview:reviewAssignment,onTeacherAI:recordTeacherAI}
  return <div className={`app role-${role}`}><RoleSwitch role={role} setRole={changeRole} soundEnabled={soundEnabled} toggleSound={toggleSound} openAudioSettings={()=>openModal('audioSettings')} musicPlaying={musicPlaying}/>{role === 'student' && <BackgroundMusicPlayer enabled={musicEnabled} volume={musicVolume} onPlayingChange={setMusicPlaying}/>}<AnimatePresence mode="wait">{role === 'student' ? <StudentApp key="student" openModal={openModal} notify={notify} points={points} demo={demo} onCompleteMission={completeMission} onAIUsage={recordAIUsage} onClaimDaily={claimDailyReward} onWellbeing={submitWellbeing} spendPoints={spendPoints}/> : <TeacherDashboard key="teacher" openModal={openModal} notify={notify} demo={demo} dataActions={dataActions} />}</AnimatePresence><AnimatePresence>{modal && <DemoModal key="demo-modal" modal={modal} close={() => setModal(null)} notify={notify} points={points} addPoints={addPoints} spendPoints={spendPoints} openModal={openModal} onWellbeing={submitWellbeing} onAptitude={submitAptitude} onCompleteMission={completeMission} onCreateAssignment={createAssignment} onSaveAvatar={saveAvatar} demo={demo} audioSettings={audioSettings}/>} {toast && <Toast key={`toast-${toast.id}`} toast={toast}/>}</AnimatePresence></div>
}
