export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      battle_votes: {
        Row: {
          battle_id: string
          created_at: string
          id: string
          voted_for: number
          voter_id: string
        }
        Insert: {
          battle_id: string
          created_at?: string
          id?: string
          voted_for: number
          voter_id: string
        }
        Update: {
          battle_id?: string
          created_at?: string
          id?: string
          voted_for?: number
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "battle_votes_battle_id_fkey"
            columns: ["battle_id"]
            isOneToOne: false
            referencedRelation: "beat_battles"
            referencedColumns: ["id"]
          },
        ]
      }
      beat_battles: {
        Row: {
          created_at: string
          id: string
          producer_1_beat_id: string | null
          producer_1_id: string
          producer_2_beat_id: string | null
          producer_2_id: string
          status: string
          stream_id: string | null
          winner_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          producer_1_beat_id?: string | null
          producer_1_id: string
          producer_2_beat_id?: string | null
          producer_2_id: string
          status?: string
          stream_id?: string | null
          winner_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          producer_1_beat_id?: string | null
          producer_1_id?: string
          producer_2_beat_id?: string | null
          producer_2_id?: string
          status?: string
          stream_id?: string | null
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "beat_battles_producer_1_beat_id_fkey"
            columns: ["producer_1_beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "beat_battles_producer_2_beat_id_fkey"
            columns: ["producer_2_beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "beat_battles_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "streams"
            referencedColumns: ["id"]
          },
        ]
      }
      beats: {
        Row: {
          audio_url: string | null
          bpm: number | null
          collaborators: string | null
          cover_art_url: string | null
          created_at: string
          description: string | null
          genre: string | null
          id: string
          is_sample_based: boolean | null
          key: string | null
          legal_name: string | null
          mood_tags: string[] | null
          plays: number | null
          pro_affiliation: string | null
          producer_id: string
          publishing_name: string | null
          sample_clearance_status: string | null
          sample_details: string | null
          saves: number | null
          status: string | null
          stems_url: string | null
          title: string
          updated_at: string
          wav_url: string | null
        }
        Insert: {
          audio_url?: string | null
          bpm?: number | null
          collaborators?: string | null
          cover_art_url?: string | null
          created_at?: string
          description?: string | null
          genre?: string | null
          id?: string
          is_sample_based?: boolean | null
          key?: string | null
          legal_name?: string | null
          mood_tags?: string[] | null
          plays?: number | null
          pro_affiliation?: string | null
          producer_id: string
          publishing_name?: string | null
          sample_clearance_status?: string | null
          sample_details?: string | null
          saves?: number | null
          status?: string | null
          stems_url?: string | null
          title: string
          updated_at?: string
          wav_url?: string | null
        }
        Update: {
          audio_url?: string | null
          bpm?: number | null
          collaborators?: string | null
          cover_art_url?: string | null
          created_at?: string
          description?: string | null
          genre?: string | null
          id?: string
          is_sample_based?: boolean | null
          key?: string | null
          legal_name?: string | null
          mood_tags?: string[] | null
          plays?: number | null
          pro_affiliation?: string | null
          producer_id?: string
          publishing_name?: string | null
          sample_clearance_status?: string | null
          sample_details?: string | null
          saves?: number | null
          status?: string | null
          stems_url?: string | null
          title?: string
          updated_at?: string
          wav_url?: string | null
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string
          category: string | null
          content: string | null
          cover_image: string | null
          created_at: string
          id: string
          published_at: string | null
          slug: string
          status: string | null
          title: string
          updated_at: string
        }
        Insert: {
          author_id: string
          category?: string | null
          content?: string | null
          cover_image?: string | null
          created_at?: string
          id?: string
          published_at?: string | null
          slug: string
          status?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          category?: string | null
          content?: string | null
          cover_image?: string | null
          created_at?: string
          id?: string
          published_at?: string | null
          slug?: string
          status?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cart_items: {
        Row: {
          beat_id: string
          created_at: string
          id: string
          license_id: string
          user_id: string
        }
        Insert: {
          beat_id: string
          created_at?: string
          id?: string
          license_id: string
          user_id: string
        }
        Update: {
          beat_id?: string
          created_at?: string
          id?: string
          license_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_beat_id_fkey"
            columns: ["beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cart_items_license_id_fkey"
            columns: ["license_id"]
            isOneToOne: false
            referencedRelation: "licenses"
            referencedColumns: ["id"]
          },
        ]
      }
      collab_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          room_id: string
          timestamp_seconds: number | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          room_id: string
          timestamp_seconds?: number | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          room_id?: string
          timestamp_seconds?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collab_comments_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "collab_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      collab_files: {
        Row: {
          created_at: string
          file_name: string
          file_type: string | null
          file_url: string
          id: string
          room_id: string
          uploader_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_type?: string | null
          file_url: string
          id?: string
          room_id: string
          uploader_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_type?: string | null
          file_url?: string
          id?: string
          room_id?: string
          uploader_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collab_files_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "collab_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      collab_room_members: {
        Row: {
          id: string
          joined_at: string
          role: string
          room_id: string
          user_id: string
        }
        Insert: {
          id?: string
          joined_at?: string
          role?: string
          room_id: string
          user_id: string
        }
        Update: {
          id?: string
          joined_at?: string
          role?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collab_room_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "collab_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      collab_rooms: {
        Row: {
          created_at: string
          description: string | null
          id: string
          invite_code: string | null
          name: string
          owner_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          invite_code?: string | null
          name: string
          owner_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          invite_code?: string | null
          name?: string
          owner_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          beat_id: string
          content: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          beat_id: string
          content: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          beat_id?: string
          content?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_beat_id_fkey"
            columns: ["beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          id: string
          last_message_at: string | null
          participant_1: string
          participant_2: string
        }
        Insert: {
          id?: string
          last_message_at?: string | null
          participant_1: string
          participant_2: string
        }
        Update: {
          id?: string
          last_message_at?: string | null
          participant_1?: string
          participant_2?: string
        }
        Relationships: []
      }
      discount_codes: {
        Row: {
          code: string
          created_at: string
          expires_at: string | null
          id: string
          max_uses: number | null
          percent_off: number
          producer_id: string
          usage_count: number | null
        }
        Insert: {
          code: string
          created_at?: string
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          percent_off: number
          producer_id: string
          usage_count?: number | null
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          percent_off?: number
          producer_id?: string
          usage_count?: number | null
        }
        Relationships: []
      }
      disputes: {
        Row: {
          admin_notes: string | null
          against_user_id: string
          created_at: string
          description: string
          filed_by: string
          id: string
          order_id: string | null
          reason: string
          resolution: string | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          against_user_id: string
          created_at?: string
          description: string
          filed_by: string
          id?: string
          order_id?: string | null
          reason: string
          resolution?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          against_user_id?: string
          created_at?: string
          description?: string
          filed_by?: string
          id?: string
          order_id?: string | null
          reason?: string
          resolution?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      dmca_requests: {
        Row: {
          admin_notes: string | null
          beat_id: string | null
          claimant_email: string
          claimant_name: string
          claimant_user_id: string
          created_at: string
          description: string
          id: string
          original_work_url: string | null
          status: string
          sworn_statement: boolean
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          beat_id?: string | null
          claimant_email: string
          claimant_name: string
          claimant_user_id: string
          created_at?: string
          description: string
          id?: string
          original_work_url?: string | null
          status?: string
          sworn_statement?: boolean
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          beat_id?: string | null
          claimant_email?: string
          claimant_name?: string
          claimant_user_id?: string
          created_at?: string
          description?: string
          id?: string
          original_work_url?: string | null
          status?: string
          sworn_statement?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dmca_requests_beat_id_fkey"
            columns: ["beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          city: string | null
          created_at: string
          date: string | null
          description: string | null
          id: string
          status: string | null
          submitted_by: string
          ticket_url: string | null
          title: string
          venue: string | null
        }
        Insert: {
          city?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: string
          status?: string | null
          submitted_by: string
          ticket_url?: string | null
          title: string
          venue?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          date?: string | null
          description?: string | null
          id?: string
          status?: string | null
          submitted_by?: string
          ticket_url?: string | null
          title?: string
          venue?: string | null
        }
        Relationships: []
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
          id: string
        }
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      licenses: {
        Row: {
          beat_id: string
          created_at: string
          credit_required: boolean | null
          custom_terms: string | null
          id: string
          is_exclusive: boolean | null
          price: number
          stems_included: boolean | null
          streams_allowed: string | null
          tier_name: string
          videos_allowed: string | null
        }
        Insert: {
          beat_id: string
          created_at?: string
          credit_required?: boolean | null
          custom_terms?: string | null
          id?: string
          is_exclusive?: boolean | null
          price?: number
          stems_included?: boolean | null
          streams_allowed?: string | null
          tier_name: string
          videos_allowed?: string | null
        }
        Update: {
          beat_id?: string
          created_at?: string
          credit_required?: boolean | null
          custom_terms?: string | null
          id?: string
          is_exclusive?: boolean | null
          price?: number
          stems_included?: boolean | null
          streams_allowed?: string | null
          tier_name?: string
          videos_allowed?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "licenses_beat_id_fkey"
            columns: ["beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_tiers: {
        Row: {
          can_battle: boolean
          can_book_sessions: boolean
          can_collab: boolean
          can_livestream: boolean
          can_upload: boolean
          created_at: string
          description: string | null
          id: string
          level: number
          max_beats: number | null
          name: string
        }
        Insert: {
          can_battle?: boolean
          can_book_sessions?: boolean
          can_collab?: boolean
          can_livestream?: boolean
          can_upload?: boolean
          created_at?: string
          description?: string | null
          id?: string
          level?: number
          max_beats?: number | null
          name: string
        }
        Update: {
          can_battle?: boolean
          can_book_sessions?: boolean
          can_collab?: boolean
          can_livestream?: boolean
          can_upload?: boolean
          created_at?: string
          description?: string | null
          id?: string
          level?: number
          max_beats?: number | null
          name?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          read: boolean | null
          receiver_id: string
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          read?: boolean | null
          receiver_id: string
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read?: boolean | null
          receiver_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          content: string
          created_at: string
          id: string
          is_read: boolean
          reference_id: string | null
          type: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_read?: boolean
          reference_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_read?: boolean
          reference_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount: number
          beat_id: string
          buyer_id: string
          created_at: string
          id: string
          license_id: string
          license_pdf_url: string | null
          status: string | null
        }
        Insert: {
          amount: number
          beat_id: string
          buyer_id: string
          created_at?: string
          id?: string
          license_id: string
          license_pdf_url?: string | null
          status?: string | null
        }
        Update: {
          amount?: number
          beat_id?: string
          buyer_id?: string
          created_at?: string
          id?: string
          license_id?: string
          license_pdf_url?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_beat_id_fkey"
            columns: ["beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_license_id_fkey"
            columns: ["license_id"]
            isOneToOne: false
            referencedRelation: "licenses"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          beat_id: string | null
          comments_count: number
          content: string | null
          created_at: string
          id: string
          image_url: string | null
          likes_count: number
          reposts_count: number
          user_id: string
        }
        Insert: {
          beat_id?: string | null
          comments_count?: number
          content?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          likes_count?: number
          reposts_count?: number
          user_id: string
        }
        Update: {
          beat_id?: string | null
          comments_count?: number
          content?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          likes_count?: number
          reposts_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "posts_beat_id_fkey"
            columns: ["beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          cover_url: string | null
          created_at: string
          display_name: string | null
          id: string
          is_verified: boolean | null
          location: string | null
          membership_tier: string
          role: string | null
          social_links: Json | null
          updated_at: string
          user_id: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          cover_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_verified?: boolean | null
          location?: string | null
          membership_tier?: string
          role?: string | null
          social_links?: Json | null
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          cover_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          is_verified?: boolean | null
          location?: string | null
          membership_tier?: string
          role?: string | null
          social_links?: Json | null
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          id: string
          reason: string
          reported_beat_id: string | null
          reported_user_id: string | null
          reporter_id: string
          status: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          reason: string
          reported_beat_id?: string | null
          reported_user_id?: string | null
          reporter_id: string
          status?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          reason?: string
          reported_beat_id?: string | null
          reported_user_id?: string | null
          reporter_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_reported_beat_id_fkey"
            columns: ["reported_beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
        ]
      }
      reposts: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reposts_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_streams: {
        Row: {
          created_at: string
          description: string | null
          duration_minutes: number | null
          host_id: string
          id: string
          scheduled_at: string
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          host_id: string
          id?: string
          scheduled_at: string
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration_minutes?: number | null
          host_id?: string
          id?: string
          scheduled_at?: string
          title?: string
        }
        Relationships: []
      }
      session_bookings: {
        Row: {
          artist_id: string
          created_at: string
          id: string
          notes: string | null
          producer_id: string
          slot_id: string
          status: string
        }
        Insert: {
          artist_id: string
          created_at?: string
          id?: string
          notes?: string | null
          producer_id: string
          slot_id: string
          status?: string
        }
        Update: {
          artist_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          producer_id?: string
          slot_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_bookings_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "session_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      session_slots: {
        Row: {
          created_at: string
          date: string
          end_time: string
          id: string
          is_booked: boolean
          price: number
          producer_id: string
          start_time: string
        }
        Insert: {
          created_at?: string
          date: string
          end_time: string
          id?: string
          is_booked?: boolean
          price?: number
          producer_id: string
          start_time: string
        }
        Update: {
          created_at?: string
          date?: string
          end_time?: string
          id?: string
          is_booked?: boolean
          price?: number
          producer_id?: string
          start_time?: string
        }
        Relationships: []
      }
      social_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      stream_chat: {
        Row: {
          content: string
          created_at: string
          id: string
          message_type: string
          stream_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          message_type?: string
          stream_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          message_type?: string
          stream_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stream_chat_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "streams"
            referencedColumns: ["id"]
          },
        ]
      }
      stream_tips: {
        Row: {
          amount: number
          created_at: string
          id: string
          message: string | null
          stream_id: string
          tipper_id: string
        }
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          message?: string | null
          stream_id: string
          tipper_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          message?: string | null
          stream_id?: string
          tipper_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stream_tips_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "streams"
            referencedColumns: ["id"]
          },
        ]
      }
      streams: {
        Row: {
          beat_drop_id: string | null
          description: string | null
          ended_at: string | null
          host_id: string
          id: string
          started_at: string
          status: string
          title: string
          viewer_count: number | null
        }
        Insert: {
          beat_drop_id?: string | null
          description?: string | null
          ended_at?: string | null
          host_id: string
          id?: string
          started_at?: string
          status?: string
          title: string
          viewer_count?: number | null
        }
        Update: {
          beat_drop_id?: string | null
          description?: string | null
          ended_at?: string | null
          host_id?: string
          id?: string
          started_at?: string
          status?: string
          title?: string
          viewer_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "streams_beat_drop_id_fkey"
            columns: ["beat_drop_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges: {
        Row: {
          awarded_at: string
          awarded_by: string | null
          badge_name: string
          badge_type: string
          id: string
          user_id: string
        }
        Insert: {
          awarded_at?: string
          awarded_by?: string | null
          badge_name: string
          badge_type?: string
          id?: string
          user_id: string
        }
        Update: {
          awarded_at?: string
          awarded_by?: string | null
          badge_name?: string
          badge_type?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          beat_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          beat_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          beat_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_beat_id_fkey"
            columns: ["beat_id"]
            isOneToOne: false
            referencedRelation: "beats"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "producer" | "buyer" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["producer", "buyer", "admin"],
    },
  },
} as const
