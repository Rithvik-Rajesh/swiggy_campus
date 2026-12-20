import type { StateCreator } from 'zustand';
import type { CommunitySlice } from './slices/community';
import type { FeastSlice } from './slices/feast';
import type { OrderingSlice } from './slices/ordering';
import type { RoomSlice } from './slices/room';
import type { ScheduleSlice } from './slices/schedule';
import type { SessionSlice } from './slices/session';

export type AppState = SessionSlice & OrderingSlice & RoomSlice & ScheduleSlice & FeastSlice & CommunitySlice;
export type Slice<T> = StateCreator<AppState, [], [], T>;
