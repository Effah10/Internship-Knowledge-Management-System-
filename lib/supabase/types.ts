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
          category_id: string | null;
          summary: string;
          content: string;
          updated_at: string;
          created_at: string;
          author_id: string | null;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          category_id?: string | null;
          summary: string;
          content: string;
          updated_at: string;
          created_at?: string;
          author_id?: string | null;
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
          contact_info: string;
          previous_acceptance: boolean | string | null;
          notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          industry: string;
          location: string;
          contact_info: string;
          previous_acceptance?: boolean | string | null;
          notes: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["companies"]["Insert"]>;
        Relationships: [];
      };
      templates: {
        Row: {
          id: string;
          title: string;
          description: string;
          file_url: string | null;
          file_type: string | null;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          file_url: string;
          file_type: string;
          uploaded_by?: string | null;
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
          company_name: string;
          role: string;
          lessons_learnt: string;
          challenges: string;
          advice: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          student_name: string;
          company_name: string;
          role: string;
          lessons_learnt: string;
          challenges: string;
          advice: string;
          status?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["experiences"]["Insert"]>;
        Relationships: [];
      };
      resource_submissions: {
        Row: {
          id: string;
          title: string;
          description: string;
          file_url: string;
          file_type: string;
          submitted_by: string | null;
          status: string;
          published_template_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description: string;
          file_url: string;
          file_type: string;
          submitted_by?: string | null;
          status?: string;
          published_template_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["resource_submissions"]["Insert"]>;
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
