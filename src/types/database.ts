export type Role =
  | 'platform_admin'
  | 'school_manager'
  | 'instructor'
  | 'student'

export type MembershipRole = 'school_manager' | 'instructor' | 'student'

export type StudentStatus = 'active' | 'archived'
export type LessonStatus = 'planned' | 'completed' | 'cancelled'
export type SyncStatus = 'synced' | 'pending' | 'conflict'
export type GoalStatus = 'active' | 'completed' | 'cancelled'

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          ice: string | null
          email: string | null
          phone: string | null
          address: string | null
          city: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          ice?: string
          email?: string
          phone?: string
          address?: string
          city?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          ice?: string
          email?: string
          phone?: string
          address?: string
          city?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          full_name: string
          email: string | null
          role: Role
          phone: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          email?: string
          role: Role
          phone?: string
          avatar_url?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          email?: string
          role?: Role
          phone?: string
          avatar_url?: string
          updated_at?: string
        }
      }
      memberships: {
        Row: {
          id: string
          user_id: string
          organization_id: string
          role: MembershipRole
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          organization_id: string
          role: MembershipRole
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          organization_id?: string
          role?: MembershipRole
        }
      }
      students: {
        Row: {
          id: string
          organization_id: string
          instructor_id: string | null
          first_name: string
          last_name: string
          email: string | null
          phone: string | null
          date_of_birth: string | null
          license_category: string | null
          file_number: string | null
          status: StudentStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          instructor_id?: string | null
          first_name: string
          last_name: string
          email?: string | null
          phone?: string | null
          date_of_birth?: string | null
          license_category?: string | null
          file_number?: string | null
          status?: StudentStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          instructor_id?: string | null
          first_name?: string
          last_name?: string
          email?: string | null
          phone?: string | null
          date_of_birth?: string | null
          license_category?: string | null
          file_number?: string | null
          status?: StudentStatus
          updated_at?: string
        }
      }
      instructors: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          hire_date: string | null
          active: boolean
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          hire_date?: string | null
          active?: boolean
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          hire_date?: string | null
          active?: boolean
        }
      }
      skill_catalog: {
        Row: {
          id: string
          organization_id: string | null
          name: string
          description: string | null
          category: string
          license_categories: string[]
          evaluation_criteria: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id?: string | null
          name: string
          description?: string | null
          category: string
          license_categories?: string[]
          evaluation_criteria?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          name?: string
          description?: string | null
          category?: string
          license_categories?: string[]
          evaluation_criteria?: string | null
          is_active?: boolean
          updated_at?: string
        }
      }
      lessons: {
        Row: {
          id: string
          organization_id: string
          student_id: string
          instructor_id: string
          lesson_date: string
          start_time: string
          duration_minutes: number
          notes: string | null
          status: LessonStatus
          sync_status: SyncStatus
          sync_id: string | null
          deleted_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          student_id: string
          instructor_id: string
          lesson_date: string
          start_time: string
          duration_minutes?: number
          notes?: string | null
          status?: LessonStatus
          sync_status?: SyncStatus
          sync_id?: string | null
          deleted_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          student_id?: string
          instructor_id?: string
          lesson_date?: string
          start_time?: string
          duration_minutes?: number
          notes?: string | null
          status?: LessonStatus
          sync_status?: SyncStatus
          sync_id?: string | null
          deleted_at?: string | null
          updated_at?: string
        }
      }
      lesson_skills: {
        Row: {
          id: string
          lesson_id: string
          skill_id: string
          score: number
          assessed_at: string
          assessed_by: string | null
        }
        Insert: {
          id?: string
          lesson_id: string
          skill_id: string
          score: number
          assessed_at?: string
          assessed_by?: string | null
        }
        Update: {
          id?: string
          lesson_id?: string
          skill_id?: string
          score?: number
          assessed_at?: string
          assessed_by?: string | null
        }
      }
      skill_observations: {
        Row: {
          id: string
          lesson_skill_id: string
          observation: string
          created_at: string
          created_by: string | null
        }
        Insert: {
          id?: string
          lesson_skill_id: string
          observation: string
          created_at?: string
          created_by?: string | null
        }
        Update: {
          id?: string
          lesson_skill_id?: string
          observation?: string
          created_at?: string
          created_by?: string | null
        }
      }
      learning_goals: {
        Row: {
          id: string
          student_id: string
          instructor_id: string | null
          title: string
          description: string | null
          target_date: string | null
          status: GoalStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          instructor_id?: string | null
          title: string
          description?: string | null
          target_date?: string | null
          status?: GoalStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          instructor_id?: string | null
          title?: string
          description?: string | null
          target_date?: string | null
          status?: GoalStatus
          updated_at?: string
        }
      }
      progress_snapshots: {
        Row: {
          id: string
          student_id: string
          skill_id: string
          snapshot_date: string
          average_score: number
          assessment_count: number
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          skill_id: string
          snapshot_date: string
          average_score?: number
          assessment_count?: number
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          skill_id?: string
          snapshot_date?: string
          average_score?: number
          assessment_count?: number
        }
      }
      audit_logs: {
        Row: {
          id: string
          organization_id: string | null
          user_id: string | null
          action: string
          table_name: string | null
          record_id: string | null
          old_values: Json | null
          new_values: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          organization_id?: string | null
          user_id?: string | null
          action: string
          table_name?: string | null
          record_id?: string | null
          old_values?: Json | null
          new_values?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string | null
          user_id?: string | null
          action?: string
          table_name?: string | null
          record_id?: string | null
          old_values?: Json | null
          new_values?: Json | null
        }
      }
    }
    Views: {}
    Functions: {}
    Enums: {}
  }
}

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[]