export const seedAssignments = [
  { id:'math-linear', title:'การบ้านสมการเชิงเส้น', subject:'คณิตศาสตร์', due:'วันนี้ 23:59', material:'ใบความรู้สมการเชิงเส้น ม.2', content:'สมการเชิงเส้นตัวแปรเดียว แก้โดยทำการดำเนินการเหมือนกันทั้งสองข้าง ตรวจคำตอบด้วยการแทนค่ากลับ' },
  { id:'science-solar', title:'ใบงานระบบสุริยะ', subject:'วิทยาศาสตร์', due:'พรุ่งนี้', material:'สไลด์ระบบสุริยะ บทที่ 3', content:'ดาวเคราะห์โคจรรอบดวงอาทิตย์ ดาวเคราะห์ชั้นในเป็นดาวเคราะห์หิน และดาวเคราะห์ชั้นนอกมีขนาดใหญ่กว่า' },
  { id:'english-career', title:'My Dream Career', subject:'ภาษาอังกฤษ', due:'17 พ.ค.', material:'Career vocabulary worksheet', content:'เขียนย่อหน้าอธิบายอาชีพในฝัน หน้าที่ ทักษะที่ต้องใช้ และเหตุผล โดยใช้ because, want to และ future tense' },
  { id:'thai-reading', title:'บันทึกการอ่าน', subject:'ภาษาไทย', due:'19 พ.ค.', material:'แบบฟอร์มบันทึกการอ่าน', content:'สรุปใจความสำคัญ ตัวละครหรือแนวคิดที่ชอบ และสิ่งที่นำไปใช้ได้จากหนังสือที่เลือกอ่าน' },
]

const keywordGroups = [
  { keys:['สมการ','คณิต','โจทย์','คำนวณ'], id:'math-linear' },
  { keys:['ระบบสุริยะ','ดาว','วิทย์','โลก'], id:'science-solar' },
  { keys:['career','อาชีพ','อังกฤษ','english'], id:'english-career' },
  { keys:['อ่าน','หนังสือ','ภาษาไทย','สรุป'], id:'thai-reading' },
]

export function getAssignments(demo) {
  const custom = (demo.customAssignments || []).map(item => ({...item, material:item.material || `เอกสารประกอบ ${item.subject}`, content:item.content || `คำชี้แจงและเกณฑ์ของงาน ${item.title} ที่ครูมอบหมายในห้องเรียน`}))
  return [...custom, ...seedAssignments]
}

export function answerFromLesson(question, demo, preferredTitle) {
  const assignments = getAssignments(demo)
  const normalized = question.toLowerCase()
  const group = keywordGroups.find(item => item.keys.some(key => normalized.includes(key)))
  const source = assignments.find(item => item.title === preferredTitle) || assignments.find(item => item.id === group?.id) || assignments[0]
  const isInScope = group || normalized.includes(source.title.toLowerCase()) || ['อธิบาย','สรุป','ฝึก','วิธีเรียน'].some(key => normalized.includes(key))
  if (!isInScope) return { blocked:true, title:'คำถามนี้อยู่นอกงานในห้อง', answer:'BloomAI ตอบเฉพาะงานและเอกสารที่ครูมอบหมาย ลองเลือกงานก่อนแล้วถามจากโจทย์หรือเนื้อหาในงานนั้นนะครับ', source:null }
  const answer = normalized.includes('สรุป')
    ? `สรุปสั้น ๆ: ${source.content}`
    : normalized.includes('เฉลย')
      ? `ผมจะไม่ให้เฉลยทันที ลองบอกขั้นตอนแรกที่คิดได้ แล้วผมจะช่วยตรวจจากเนื้อหาใน ${source.material}`
      : `จาก ${source.material}: ${source.content} ลองเริ่มจากแยกสิ่งที่โจทย์ให้ สิ่งที่ต้องหา และตรวจคำตอบทีละขั้นครับ`
  return { blocked:false, title:`ช่วยเรื่อง ${source.title}`, answer, source:{assignment:source.title, material:source.material} }
}

export const interestProfiles = {
  creative:{title:'นักสร้างสรรค์',description:'สนุกกับการออกแบบ เล่าเรื่อง และสร้างสิ่งใหม่',tracks:['ศิลป์–ออกแบบ','นิเทศศาสตร์'],careers:['กราฟิกดีไซเนอร์','สถาปนิก','นักสร้างคอนเทนต์']},
  analytical:{title:'นักคิดวิเคราะห์',description:'ชอบแก้ปัญหาเป็นขั้นตอนและค้นหาคำตอบจากข้อมูล',tracks:['วิทย์–คณิต','วิศวกรรม'],careers:['วิศวกร','นักวิทยาศาสตร์ข้อมูล','นักพัฒนาซอฟต์แวร์']},
  social:{title:'นักสื่อสาร',description:'มีพลังเมื่อได้ร่วมมือ อธิบาย และช่วยเหลือผู้อื่น',tracks:['ศิลป์–สังคม','ครุศาสตร์'],careers:['ครู','นักสื่อสาร','ผู้จัดการโครงการ']},
  practical:{title:'นักลงมือทำ',description:'เรียนรู้ได้ดีจากการทดลอง สร้าง และเห็นผลจริง',tracks:['อาชีวศึกษา','เทคโนโลยี'],careers:['ช่างเทคนิค','นักออกแบบผลิตภัณฑ์','ผู้ประกอบการ']},
  leadership:{title:'นักริเริ่ม',description:'ชอบวางแผน ตัดสินใจ และพาทีมไปสู่เป้าหมาย',tracks:['บริหารธุรกิจ','รัฐศาสตร์'],careers:['ผู้ประกอบการ','ผู้จัดการผลิตภัณฑ์','นักจัดกิจกรรม']},
}

export const teacherAiOutputs = {
  plan:{label:'แผนการสอน',title:'แผน 50 นาที: สมการในชีวิตประจำวัน',bullets:['เริ่มคาบ 5 นาทีด้วยโจทย์ซื้อขนม','สาธิตคิดทีละขั้น 10 นาที','ทำงานคู่แบบระดับพื้นฐาน/ท้าทาย 20 นาที','เช็กความเข้าใจท้ายคาบ 3 ข้อ']},
  worksheet:{label:'ใบงาน',title:'ใบงานสมการ 3 ระดับ',bullets:['ระดับเริ่มต้น: เติมขั้นตอนที่หายไป','ระดับมาตรฐาน: แก้โจทย์สถานการณ์','ระดับท้าทาย: สร้างโจทย์ให้เพื่อน']},
  quiz:{label:'แบบทดสอบ',title:'แบบทดสอบตรวจความเข้าใจ 5 ข้อ',bullets:['เลือกตอบ 3 ข้อ','อธิบายวิธีคิด 1 ข้อ','เลือกภาพแทนความมั่นใจ 1 ข้อ']},
  support:{label:'สรุปเด็กที่ควรติดตาม',title:'2 คนที่ควรชวนคุยก่อนคาบถัดไป',bullets:['กานต์ธิดา: ความพร้อมลดลง 2 ครั้งและส่งงานช้าลง','ธนภัทร: ค้าง 3 งานและขอความช่วยเหลือเรื่องเริ่มงานหลายครั้ง','ข้อเสนอ: ลดชิ้นงาน แบ่งเป้าหมาย และนัดคุยส่วนตัว']},
}
