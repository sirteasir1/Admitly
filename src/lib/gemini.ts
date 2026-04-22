// ─── Gemini AI Client (server-side via API route) ─────────
// All calls go through /api/gemini to avoid CORS issues

async function callGemini(prompt: string, options: {
  systemPrompt?: string
  history?: ChatMessage[]
  modelName?: string
} = {}): Promise<string> {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      systemPrompt: options.systemPrompt,
      history: options.history,
      modelName: options.modelName || 'gemini-2.0-flash',
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(err.error || `Gemini API error: ${res.status}`)
  }

  const data = await res.json()
  return data.text
}

const SYSTEM_PROMPT = `You are AdmitAI, an expert university admissions advisor. 
You help students from Central Asia and globally to get into top universities worldwide.
You know about GPA requirements, IELTS/TOEFL scores, SOPs, scholarships, and deadlines.
Keep responses concise, practical, and encouraging. Use bullet points when listing things.
When a student mentions their GPA and target university, estimate their admission chances.
Format: respond in plain text, no markdown headers, max 200 words unless asked for more.`

export interface ChatMessage {
  role: 'user' | 'model'
  parts: [{ text: string }]
}

export async function askGemini(
  userMessage: string,
  history: ChatMessage[] = [],
  profile?: {
    name?: string; gpa?: string; ielts?: string; activities?: string
    targetCountries?: string[]; dreamUniversity?: string; program?: string; country?: string
  } | null
): Promise<string> {
  let systemPrompt = SYSTEM_PROMPT
  if (profile?.gpa || profile?.ielts) {
    const actList = profile.activities ? profile.activities.split(',').map(a => a.trim()).filter(Boolean) : []
    const gpaNum = parseFloat(profile.gpa || '0')
    const ieltsNum = parseFloat(profile.ielts || '0')
    const weaknesses: string[] = []
    if (gpaNum > 0 && gpaNum < 3.3) weaknesses.push('low GPA — needs addressing in SOP')
    if (ieltsNum > 0 && ieltsNum < 6.5) weaknesses.push('IELTS critically below 6.5 minimum — must improve before applying')
    if (ieltsNum >= 6.5 && ieltsNum < 7.0) weaknesses.push('IELTS borderline — retaking to 7.0+ would open more doors')
    if (actList.length < 2) weaknesses.push('very few extracurricular activities — portfolio is thin')
    if (!actList.some((a: string) => /research|lab|paper|thesis/i.test(a))) weaknesses.push('no research experience listed')
    systemPrompt = SYSTEM_PROMPT + `

STUDENT PROFILE — use this for personalized advice, do not ask for it again:
- Name: ${profile.name || 'Student'}
- Country: ${profile.country || 'not specified'}
- GPA: ${profile.gpa || '?'}/4.0
- IELTS: ${profile.ielts || '?'}/9.0
- Program: ${profile.program || 'not specified'}
- Target countries: ${profile.targetCountries?.join(', ') || 'not specified'}
- Dream university: ${profile.dreamUniversity || 'not specified'}
- Activities: ${profile.activities || 'none listed'}
- PROFILE WEAKNESSES: ${weaknesses.length > 0 ? weaknesses.join('; ') : 'profile looks solid'}

Always reference the student by name. When asked about portfolio gaps or what to improve, address the weaknesses directly without asking what their profile is.`
  }
  return callGemini(userMessage, { systemPrompt, history })
}

export async function generateSOP(params: {
  name: string
  university: string
  program: string
  gpa: string
  ielts: string
  careerGoal: string
  keyStrength: string
  country?: string
  activities?: string
}): Promise<string> {
  const prompt = `Write a professional Statement of Purpose (SOP) for university application.

Student Details:
- Name: ${params.name}
- Country: ${params.country || 'Central Asia'}
- Target University: ${params.university}
- Program: ${params.program}
- GPA: ${params.gpa}/4.0
- IELTS Score: ${params.ielts}/9.0
- Career Goal: ${params.careerGoal}
- Key Strength / Achievement: ${params.keyStrength}
- Extracurriculars: ${params.activities || 'Not specified'}

Requirements:
- 450-550 words, professional academic tone
- Start with a compelling specific moment (NOT "since childhood" or "from a young age")
- Paragraph 2: academic achievements with specifics
- Paragraph 3: why THIS specific university — research environment, specific faculty, programs
- Paragraph 4: past to future goals
- Confident closing, first person, no markdown, no cliches`

  return callGemini(prompt)
}

export async function generateCV(params: {
  name: string
  email: string
  education: string
  experience: string
  achievements: string
  skills: string
  program: string
}): Promise<string> {
  const prompt = `Create a professional academic CV for university application. Plain text, clear sections.

Student Info:
- Name: ${params.name}
- Email: ${params.email}
- Current Education: ${params.education}
- Work/Research Experience: ${params.experience}
- Achievements & Awards: ${params.achievements}
- Technical Skills: ${params.skills}
- Applying for: ${params.program}

Format (ALL CAPS headers, dashes for separators, bullet points with •):
EDUCATION
---------
[content]

EXPERIENCE  
----------
[content]

ACHIEVEMENTS
------------
[content]

SKILLS
------
[content]

Concise, professional, ATS-friendly, max 1 page content.`

  return callGemini(prompt)
}

export async function generateLOR(params: {
  recommenderName: string
  relationship: string
  achievements: string
  program: string
  university: string
}): Promise<string> {
  const prompt = `Write a professional Recommendation Letter for a university application.

Details:
- Recommender: ${params.recommenderName}
- Relationship to student: ${params.relationship}
- Student's key achievements: ${params.achievements}
- Target Program: ${params.program}
- Target University: ${params.university}

Write 350-400 words that:
- Opens with how long/how recommender knows student
- 2-3 specific examples of abilities and achievements
- Favorable comparison to peers
- Specific endorsement for this program
- Strong unconditional recommendation closing
- Uses [STUDENT NAME] as placeholder
- Plain text only, no markdown`

  return callGemini(prompt)
}

export interface RoadmapTask {
  title: string
  type: 'exam' | 'docs' | 'research' | 'apply' | 'setup' | 'prep' | 'admin'
  description: string
}

export interface RoadmapMonth {
  month: string
  focus: string
  tasks: RoadmapTask[]
}

export async function generateRoadmap(params: {
  name: string
  gpa: string
  ielts: string
  targetUniversities: string[]
  targetCountries: string[]
  dreamUniversity: string
  activities: string
}): Promise<RoadmapMonth[]> {
  const now = new Date()
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const startMonthName = monthNames[now.getMonth()]
  const year = now.getFullYear()
  const needsIelts = parseFloat(params.ielts) < 6.5

  const gpaNum = parseFloat(params.gpa) || 0
  const ieltsNum = parseFloat(params.ielts) || 0
  const actList = params.activities ? params.activities.split(',').map((a: string) => a.trim()).filter(Boolean) : []
  const hasResearch = actList.some((a: string) => /research|lab|paper|thesis/i.test(a))
  const hasAwards = actList.some((a: string) => /olympiad|competition|award|prize|medal/i.test(a))
  const hasWork = actList.some((a: string) => /intern|work|job|company|startup/i.test(a))
  const weakPoints: string[] = []
  if (gpaNum > 0 && gpaNum < 3.3) weakPoints.push('GPA below 3.3 — address in SOP and target programs with lower GPA cutoffs')
  if (ieltsNum > 0 && ieltsNum < 6.5) weakPoints.push('IELTS critically low — must reach 6.5 before any application')
  if (ieltsNum >= 6.5 && ieltsNum < 7.0) weakPoints.push('IELTS borderline — retaking to 7.0+ opens premium programs')
  if (actList.length === 0) weakPoints.push('Zero listed activities — urgent to add research/projects/volunteering')
  if (!hasResearch && (params.targetCountries.includes('USA') || params.targetCountries.includes('UK'))) weakPoints.push('No research experience — US/UK grad schools expect this')
  const targetUniStr = params.targetUniversities.join(', ') || params.dreamUniversity || 'top universities'
  const targetCountryStr = params.targetCountries.join(', ') || 'various countries'

  const prompt = `Generate a highly personalized, non-generic 8-month university application roadmap as JSON.

STUDENT DATA — every task MUST reference these specifics:
- Name: ${params.name || 'Student'}
- GPA: ${params.gpa}/4.0 (${gpaNum >= 3.7 ? 'strong' : gpaNum >= 3.3 ? 'average' : 'weak'})
- IELTS: ${params.ielts}/9.0 (${ieltsNum >= 7.0 ? 'strong' : ieltsNum >= 6.5 ? 'borderline' : 'MUST IMPROVE'})
- Dream University / Targets: ${targetUniStr}
- Target Countries: ${targetCountryStr}
- Activities so far: ${params.activities || 'NONE'}
- Has research: ${hasResearch ? 'yes' : 'no'}
- Has awards/olympiads: ${hasAwards ? 'yes' : 'no'}
- Has work/internship: ${hasWork ? 'yes' : 'no'}
- Profile weaknesses to fix: ${weakPoints.length ? weakPoints.join(' | ') : 'profile is solid'}
- Current month: ${startMonthName} ${year}

TASK GENERATION RULES (strictly follow these):
1. Mention SPECIFIC universities from their target list in task titles where relevant
2. Mention SPECIFIC scores (e.g. "target IELTS 7.0", "improve GPA explanation for ${gpaNum < 3.5 ? 'low GPA' : 'your GPA'}")
3. If IELTS < 6.5: months 1-3 must have 2 tasks each dedicated to IELTS improvement
4. If no research experience + targeting USA/UK: include "find research assistant position" in first 2 months
5. If zero activities: month 1 must include "join [specific club/project] to build portfolio"
6. Each month focus theme must be different and build on the previous
7. Tasks in month 4+ must reference outputs from earlier months (e.g. "finalize SOP draft started in month 2")
8. Include country-specific admin: Germany needs blocked account + APS; Canada needs proof of funds; Singapore needs financial guarantee
9. Month 7-8 must have visa application steps specific to ${params.targetCountries[0] || 'target country'}
10. NO duplicate or near-duplicate task titles across all 8 months

Return ONLY a valid JSON array (no markdown, no explanation):
[{"month":"${startMonthName} ${year}","focus":"string","tasks":[{"title":"string","type":"exam|docs|research|apply|setup|prep|admin","description":"string"}]}]

8 months total, 3-4 tasks each. Make every task title unique and specific to this student.`


  try {
    const text = await callGemini(prompt)
    const cleaned = text.replace(/^```json\s*/,'').replace(/\s*```$/,'').replace(/^```\s*/,'').trim()
    return JSON.parse(cleaned) as RoadmapMonth[]
  } catch {
    return generateFallbackRoadmap(params, startMonthName, year)
  }
}

function generateFallbackRoadmap(params: any, startMonth: string, year: number): RoadmapMonth[] {
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const startIdx = monthNames.indexOf(startMonth)
  const months = Array.from({length: 8}, (_, i) => {
    const idx = (startIdx + i) % 12
    const y = startIdx + i >= 12 ? year + 1 : year
    return `${monthNames[idx]} ${y}`
  })
  const needsIelts = parseFloat(params.ielts) < 6.5

  return [
    { month: months[0], focus: 'Foundation', tasks: [
      { title: 'Complete AdmitAI profile', type: 'setup', description: 'Fill all fields for personalized AI recommendations' },
      { title: 'Research 10 target universities', type: 'research', description: 'Compare programs, requirements and deadlines' },
      { title: needsIelts ? 'Enroll in IELTS preparation' : 'Confirm IELTS score validity', type: 'exam', description: needsIelts ? 'Target 6.5+ for most top universities' : 'IELTS scores valid for 2 years' },
    ]},
    { month: months[1], focus: 'Research & Preparation', tasks: [
      { title: 'Request official transcripts', type: 'docs', description: 'Contact your university registrar now' },
      { title: 'Research scholarship opportunities', type: 'research', description: 'Find financial aid for your target countries' },
      { title: 'Identify 3 recommenders', type: 'docs', description: 'Ask professors or employers early with plenty of notice' },
    ]},
    { month: months[2], focus: 'Documents & Testing', tasks: [
      { title: needsIelts ? 'Book IELTS exam date' : 'Draft SOP outline', type: needsIelts ? 'exam' : 'docs', description: needsIelts ? 'Book at least 4 weeks in advance' : 'Use AdmitAI SOP generator' },
      { title: 'Update CV/Resume', type: 'docs', description: 'Use AdmitAI CV generator in Documents section' },
      { title: 'Send LOR requests', type: 'docs', description: 'Send formal requests with your CV attached' },
    ]},
    { month: months[3], focus: 'Writing & Applications', tasks: [
      { title: 'Write SOP first draft', type: 'docs', description: 'Generate with AI then personalize deeply' },
      { title: 'Create accounts on university portals', type: 'apply', description: 'Register on all target university application portals' },
      { title: 'Research visa requirements', type: 'admin', description: 'Check financial requirements for target countries' },
    ]},
    { month: months[4], focus: 'Application Sprint', tasks: [
      { title: 'Finalize and proofread SOP', type: 'docs', description: 'Have mentors review your statement' },
      { title: 'Submit reach school applications', type: 'apply', description: 'Early deadlines are typically October-December' },
      { title: 'Submit scholarship applications', type: 'apply', description: 'Apply for financial aid alongside admissions' },
    ]},
    { month: months[5], focus: 'Main Applications', tasks: [
      { title: 'Submit match school applications', type: 'apply', description: 'Your highest probability schools' },
      { title: 'Track all application statuses', type: 'admin', description: 'Maintain a spreadsheet of all applications' },
      { title: 'Prepare for potential interviews', type: 'prep', description: 'Practice common questions with AI assistant' },
    ]},
    { month: months[6], focus: 'Safety Net', tasks: [
      { title: 'Submit safe school applications', type: 'apply', description: 'Ensure you have strong backup options' },
      { title: 'Confirm all LOR submissions', type: 'admin', description: 'Verify recommenders submitted on time' },
      { title: 'Prepare visa documentation', type: 'admin', description: 'Gather financial statements and bank letters' },
    ]},
    { month: months[7], focus: 'Decisions & Offers', tasks: [
      { title: 'Evaluate acceptance offers', type: 'research', description: 'Compare funding, location, career outcomes' },
      { title: 'Accept offer and pay deposit', type: 'admin', description: 'Secure your place before deposit deadline' },
      { title: 'Apply for student visa', type: 'admin', description: 'Start visa process immediately after acceptance' },
    ]},
  ]
}

export async function analyzeProfile(params: {
  gpa: string
  ielts: string
  activities: string
  targetUni: string
}): Promise<string> {
  const prompt = `Analyze this student profile for university admissions:
GPA: ${params.gpa}/4.0
IELTS: ${params.ielts}/9.0
Extracurriculars: ${params.activities}
Target University: ${params.targetUni}

Provide:
1. Admission probability estimate (%)
2. Top 3 strengths
3. Top 3 areas to improve
4. 3 specific next steps (actionable, time-bound)
Keep concise, encouraging. Plain text, no markdown.`

  return callGemini(prompt)
}
