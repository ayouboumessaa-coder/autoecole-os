import { store, genId, nowISO } from './storage'
import type { Database } from '@/types/database'

type Student = Database['public']['Tables']['students']['Row']
type Lesson = Database['public']['Tables']['lessons']['Row']
type LessonSkill = Database['public']['Tables']['lesson_skills']['Row']
type Skill = Database['public']['Tables']['skill_catalog']['Row']
type Organization = Database['public']['Tables']['organizations']['Row']
type Instructor = Database['public']['Tables']['instructors']['Row']
type LearningGoal = Database['public']['Tables']['learning_goals']['Row']

// ---------------------------------------------------------------------------
// Demo (synthetic) data — purely fictional, no real student records.
// ---------------------------------------------------------------------------

export const DEMO_SKILLS: Omit<Skill, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    organization_id: null,
    name: 'Démarrage et arrêt du véhicule',
    description: "Capacité à démarrer le véhicule en toute sécurité et à s'arrêter correctement.",
    category: 'Contrôle du véhicule',
    license_categories: ['B'],
    evaluation_criteria: 'Maîtrise de l\'embrayage, freinage progressif, point de patinage.',
    is_active: true,
  },
  {
    organization_id: null,
    name: 'Direction et trajectoire',
    description: 'Tenue du volant, regard lointain, maintien de la trajectoire.',
    category: 'Contrôle du véhicule',
    license_categories: ['B'],
    evaluation_criteria: 'Position des mains, regard, stabilité de la trajectoire.',
    is_active: true,
  },
  {
    organization_id: null,
    name: 'Passage des rapports',
    description: "Changement de vitesse adapté à la vitesse et à la route.",
    category: 'Contrôle du véhicule',
    license_categories: ['B'],
    evaluation_criteria: 'Rapport adapté, pas de calage, passage fluide.',
    is_active: true,
  },
  {
    organization_id: null,
    name: 'Observation et priorités',
    description: 'Vérification des miroirs, angles morts, respect des priorités.',
    category: 'Sécurité',
    license_categories: ['B'],
    evaluation_criteria: 'Contrôles visuels systématiques, cédez-le-passage respecté.',
    is_active: true,
  },
  {
    organization_id: null,
    name: 'Stationnement et créneau',
    description: 'Créneau, battement, stationnement en créneau et en épi.',
    category: 'Manœuvres',
    license_categories: ['B'],
    evaluation_criteria: 'Positionnement final, contrôles, sécurité autour du véhicule.',
    is_active: true,
  },
  {
    organization_id: null,
    name: 'Conduite en agglomération',
    description: 'Conduite en ville, croisements, ronds-points, zones 30.',
    category: 'Circulation',
    license_categories: ['B'],
    evaluation_criteria: 'Vitesse adaptée, distances de sécurité, signalisation.',
    is_active: true,
  },
  {
    organization_id: null,
    name: 'Conduite de nuit / par faible luminosité',
    description: 'Usage des feux, adaptation de la vitesse la nuit.',
    category: 'Circulation',
    license_categories: ['B'],
    evaluation_criteria: 'Feux adaptés, vitesse réduite, vigilance accrue.',
    is_active: false,
  },
]

export const DEMO_INSTRUCTORS: Omit<Instructor, 'id'>[] = [
  {
    organization_id: 'demo-org-0000000000000001',
    user_id: 'demo-instructor-000000000001',
    hire_date: '2022-03-15',
    active: true,
  },
]

export const DEMO_STUDENTS: Omit<Student, 'id' | 'created_at' | 'updated_at'>[] = [
  {
    organization_id: 'demo-org-0000000000000001',
    instructor_id: 'demo-user-instructor-0001',
    first_name: 'Youssef',
    last_name: 'Benali',
    email: 'youssef.benali@example.ma',
    phone: '0612345678',
    date_of_birth: '2002-04-12',
    license_category: 'B',
    file_number: 'DOSS-1001',
    status: 'active',
  },
  {
    organization_id: 'demo-org-0000000000000001',
    instructor_id: 'demo-user-instructor-0001',
    first_name: 'Fatima',
    last_name: 'Mansouri',
    email: 'fatima.mansouri@example.ma',
    phone: '0623456789',
    date_of_birth: '1998-11-03',
    license_category: 'B',
    file_number: 'DOSS-1002',
    status: 'active',
  },
  {
    organization_id: 'demo-org-0000000000000001',
    instructor_id: 'demo-user-instructor-0001',
    first_name: 'Omar',
    last_name: 'Tazi',
    email: 'omar.tazi@example.ma',
    phone: '0634567890',
    date_of_birth: '2000-07-20',
    license_category: 'B',
    file_number: 'DOSS-1003',
    status: 'archived',
  },
]

export const DEMO_ORGANIZATION: Omit<Organization, 'id' | 'created_at' | 'updated_at'> = {
  name: 'Auto-École Atlas (démo)',
  ice: '000000000000001',
  email: 'contact@autoecole-atlas.demo.ma',
  phone: '0522000000',
  address: 'Avenue Hassan II, Casablanca',
  city: 'Casablanca',
}

export async function seedDemoData(orgId?: string): Promise<string> {
  const id = orgId ?? 'demo-org-0000000000000001'
  const org: Organization = {
    ...DEMO_ORGANIZATION,
    id,
    created_at: nowISO(),
    updated_at: nowISO(),
  }
  await store.put('organizations', org)

  // Seed skills (scoped to this org)
  for (const s of DEMO_SKILLS) {
    const skill: Skill = {
      ...s,
      id: genId(),
      organization_id: id,
      created_at: nowISO(),
      updated_at: nowISO(),
    }
    await store.put('skill_catalog', skill)
  }

  // Seed students
  for (const s of DEMO_STUDENTS) {
    const student: Student = {
      ...s,
      id: genId(),
      organization_id: id,
      created_at: nowISO(),
      updated_at: nowISO(),
    }
    await store.put('students', student)
  }

  return id
}

// ---------------------------------------------------------------------------
// CRUD helpers (tenant-scoped)
// ---------------------------------------------------------------------------

export async function getOrganization(id: string): Promise<Organization | null> {
  return store.get('organizations', id)
}

export async function getOrganizations(): Promise<Organization[]> {
  return store.getAll('organizations')
}

export async function putOrganization(org: Organization): Promise<void> {
  await store.put('organizations', org)
}

export async function getSkills(orgId: string): Promise<Skill[]> {
  const all = await store.getAll<Skill>('skill_catalog')
  return all.filter((s) => s.is_active && s.organization_id === orgId)
}

export async function putSkill(skill: Skill): Promise<void> {
  await store.put('skill_catalog', skill)
}

export async function deleteSkill(id: string): Promise<void> {
  await store.del('skill_catalog', id)
}

export async function getStudents(orgId: string): Promise<Student[]> {
  const all = await store.getAll<Student>('students')
  return all.filter((s) => s.organization_id === orgId)
}

export async function getStudent(id: string): Promise<Student | null> {
  return store.get<Student>('students', id)
}

export async function createStudent(student: Omit<Student, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
  const id = genId()
  const row: Student = { ...student, id, created_at: nowISO(), updated_at: nowISO() }
  await store.add('students', row)
  await store.queue({
    table: 'students',
    op: 'create',
    payload: row,
    sync_id: id,
    organization_id: student.organization_id,
  })
  return id
}

export async function updateStudent(id: string, patch: Partial<Student>): Promise<void> {
  const existing = await store.get<Student>('students', id)
  if (!existing) throw new Error('Student not found')
  await store.put('students', { ...existing, ...patch, updated_at: nowISO() })
}

export async function archiveStudent(id: string): Promise<void> {
  await updateStudent(id, { status: 'archived' })
}

export async function getLessons(orgId: string): Promise<Lesson[]> {
  const all = await store.getAll<Lesson>('lessons')
  return all
    .filter((l) => l.organization_id === orgId && !l.deleted_at)
    .sort((a, b) => b.lesson_date.localeCompare(a.lesson_date))
}

export async function getLesson(id: string): Promise<Lesson | null> {
  return store.get<Lesson>('lessons', id)
}

export async function createLesson(lesson: Omit<Lesson, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
  const id = genId()
  const row: Lesson = {
    ...lesson,
    id,
    sync_status: 'pending' as SyncStatus,
    sync_id: id,
    deleted_at: null,
    created_at: nowISO(),
    updated_at: nowISO(),
  }
  await store.add('lessons', row)
  await store.queue({
    table: 'lessons',
    op: 'create',
    payload: row,
    sync_id: id,
    organization_id: lesson.organization_id,
  })
  return id
}

export async function updateLesson(id: string, patch: Partial<Lesson>): Promise<void> {
  const existing = await store.get<Lesson>('lessons', id)
  if (!existing) throw new Error('Lesson not found')
  await store.put('lessons', { ...existing, ...patch, updated_at: nowISO() })
}

export async function getLessonSkills(lessonId: string): Promise<LessonSkill[]> {
  const all = await store.getAll<LessonSkill>('lesson_skills')
  return all.filter((ls) => ls.lesson_id === lessonId)
}

export async function upsertLessonSkill(
  lessonId: string,
  skillId: string,
  score: number,
  assessedBy: string,
): Promise<string> {
  const existing = (
    await store.getAll<LessonSkill>('lesson_skills')
  ).find((ls) => ls.lesson_id === lessonId && ls.skill_id === skillId)
  if (existing) {
    await store.put('lesson_skills', {
      ...existing,
      score,
      assessed_at: nowISO(),
      assessed_by: assessedBy,
    })
    return existing.id
  }
  const id = genId()
  const row: LessonSkill = {
    id,
    lesson_id: lessonId,
    skill_id: skillId,
    score,
    assessed_at: nowISO(),
    assessed_by: assessedBy,
  }
  await store.add('lesson_skills', row)
  await store.queue({
    table: 'lesson_skills',
    op: 'create',
    payload: row,
    sync_id: id,
  })
  return id
}

export async function getStudentLessons(studentId: string): Promise<Lesson[]> {
  const all = await store.getAll<Lesson>('lessons')
  return all
    .filter((l) => l.student_id === studentId && !l.deleted_at)
    .sort((a, b) => b.lesson_date.localeCompare(a.lesson_date))
}

export async function getLearningGoals(studentId: string): Promise<LearningGoal[]> {
  const all = await store.getAll<LearningGoal>('learning_goals')
  return all
    .filter((g) => g.student_id === studentId)
    .sort((a, b) => (b.target_date ?? '').localeCompare(a.target_date ?? ''))
}

export async function createLearningGoal(goal: Omit<LearningGoal, 'id' | 'created_at' | 'updated_at'>): Promise<string> {
  const id = genId()
  const row: LearningGoal = {
    ...goal,
    id,
    created_at: nowISO(),
    updated_at: nowISO(),
  }
  await store.add('learning_goals', row)
  return id
}

export function skillLevelLabel(score: number): string {
  switch (score) {
    case 1: return 'Très faible'
    case 2: return 'Faible'
    case 3: return 'Moyen'
    case 4: return 'Bon'
    case 5: return 'Excellent'
    default: return 'Non évalué'
  }
}

