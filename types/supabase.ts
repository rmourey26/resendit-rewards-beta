export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      reusable_packaging: {
        Row: {
          created_at: string | null
          description: string | null
          dimensions: Json
          id: string
          iot_sensor_id: string | null
          location_id: string | null
          material: string | null
          metadata: Json | null
          name: string
          package_id: string
          reuse_count: number | null
          status: string | null
          updated_at: string | null
          weight_capacity: number
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          dimensions: Json
          id?: string
          iot_sensor_id?: string | null
          location_id?: string | null
          material?: string | null
          metadata?: Json | null
          name: string
          package_id: string
          reuse_count?: number | null
          status?: string | null
          updated_at?: string | null
          weight_capacity: number
        }
        Update: {
          created_at?: string | null
          description?: string | null
          dimensions?: Json
          id?: string
          iot_sensor_id?: string | null
          location_id?: string | null
          material?: string | null
          metadata?: Json | null
          name?: string
          package_id?: string
          reuse_count?: number | null
          status?: string | null
          updated_at?: string | null
          weight_capacity?: number
        }
      }
      shipping: {
        Row: {
          actual_delivery: string | null
          carrier: string | null
          cost: number | null
          created_at: string | null
          current_location: Json | null
          destination_address: Json
          dimensions: Json | null
          estimated_delivery: string | null
          id: string
          iot_sensor_id: string | null
          last_updated: string | null
          metadata: Json | null
          origin_address: Json
          package_ids: Json | null
          shipping_date: string | null
          status: string | null
          tracking_number: string
          transit_events: Json[] | null
          updated_at: string | null
          weight: number | null
        }
        Insert: {
          actual_delivery?: string | null
          carrier?: string | null
          cost?: number | null
          created_at?: string | null
          current_location?: Json | null
          destination_address: Json
          dimensions?: Json | null
          estimated_delivery?: string | null
          id?: string
          iot_sensor_id?: string | null
          last_updated?: string | null
          metadata?: Json | null
          origin_address: Json
          package_ids?: Json | null
          shipping_date?: string | null
          status?: string | null
          tracking_number: string
          transit_events?: Json[] | null
          updated_at?: string | null
          weight?: number | null
        }
        Update: {
          actual_delivery?: string | null
          carrier?: string | null
          cost?: number | null
          created_at?: string | null
          current_location?: Json | null
          destination_address?: Json
          dimensions?: Json | null
          estimated_delivery?: string | null
          id?: string
          iot_sensor_id?: string | null
          last_updated?: string | null
          metadata?: Json | null
          origin_address?: Json
          package_ids?: Json | null
          shipping_date?: string | null
          status?: string | null
          tracking_number?: string
          transit_events?: Json[] | null
          updated_at?: string | null
          weight?: number | null
        }
      }
      iot_sensor_data: {
        Row: {
          battery_level: number | null
          created_at: string | null
          humidity: number | null
          id: string
          iot_sensor_id: string
          location: Json | null
          metadata: Json | null
          temperature: number | null
          timestamp: string | null
        }
        Insert: {
          battery_level?: number | null
          created_at?: string | null
          humidity?: number | null
          id?: string
          iot_sensor_id: string
          location?: Json | null
          metadata?: Json | null
          temperature?: number | null
          timestamp?: string | null
        }
        Update: {
          battery_level?: number | null
          created_at?: string | null
          humidity?: number | null
          id?: string
          iot_sensor_id?: string
          location?: Json | null
          metadata?: Json | null
          temperature?: number | null
          timestamp?: string | null
        }
      }
      sui_transactions: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          package_id: string
          status: string
          transaction_hash: string
          user_id: string
          wallet_address: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          package_id: string
          status: string
          transaction_hash: string
          user_id: string
          wallet_address: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          package_id?: string
          status?: string
          transaction_hash?: string
          user_id?: string
          wallet_address?: string
        }
      }
    }
  }
}
