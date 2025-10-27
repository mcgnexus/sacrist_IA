export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      events: {
        Row: {
          id: string;
          title: string;
          category: string | null;
          datetime_start: string;
          datetime_end: string | null;
          timezone: string;
          venue_id: string | null;
          celebrant_ids: string[];
          audience: string | null;
          notes_liturgical: string | null;
          tags: string[];
          status: string;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['events']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['events']['Insert']>;
      };
      // Add other tables as needed
    };
  };
}
