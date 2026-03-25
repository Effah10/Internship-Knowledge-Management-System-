export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          number: string | null;
          class_name: string | null;
          year_group: string | null;
          role: "student" | "admin";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          number?: string | null;
          class_name?: string | null;
          year_group?: string | null;
          role?: "student" | "admin";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          email?: string | null;
          number?: string | null;
          class_name?: string | null;
          year_group?: string | null;
          role?: "student" | "admin";
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          description: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      knowledge_articles: {
        Row: {
          id: string;
          slug: string;
          title: string;
          category_id: string;
          category_name: string;
          summary: string;
          content: string;
          updated_at: string;
          read_time: string;
          published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          category_id: string;
          category_name: string;
          summary: string;
          content: string;
          updated_at: string;
          read_time: string;
          published?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["knowledge_articles"]["Insert"]>;
        Relationships: [];
      };
      companies: {
        Row: {
          id: string;
          name: string;
          industry: string;
          location: string;
          previous_internship_acceptance: string;
          notes: string;
          published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          industry: string;
          location: string;
          previous_internship_acceptance: string;
          notes: string;
          published?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["companies"]["Insert"]>;
        Relationships: [];
      };
      templates: {
        Row: {
          id: string;
          title: string;
          category: string;
          description: string;
          type: string;
          href: string;
          action_label: string;
          storage_path: string | null;
          published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          category: string;
          description: string;
          type: string;
          href: string;
          action_label: string;
          storage_path?: string | null;
          published?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["templates"]["Insert"]>;
        Relationships: [];
      };
      announcements: {
        Row: {
          id: string;
          title: string;
          content: string;
          is_important: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          content: string;
          is_important?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["announcements"]["Insert"]>;
        Relationships: [];
      };
      experiences: {
        Row: {
          id: string;
          student_name: string;
          company: string;
          role: string;
          lessons_learnt: string;
          challenges_faced: string;
          advice: string;
          published: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_name: string;
          company: string;
          role: string;
          lessons_learnt: string;
          challenges_faced: string;
          advice: string;
          published?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["experiences"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
  storage: {
    Buckets: "resources" | "templates";
  };
};
