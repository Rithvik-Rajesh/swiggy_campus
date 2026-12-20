import { log } from '@/store/console';
import type { Slice } from '../types';

export const FEAST_STAGES = ['Plan', 'Vote', 'Bid', 'Result'] as const;

export interface FeastSlice {
  feast: { stage: number; myVote: string | null; bidsIn: boolean };
  setFeastStage: (stage: number) => void;
  castVote: (restaurantId: string) => void;
  collectBids: () => void;
}

export const createFeastSlice: Slice<FeastSlice> = (set, get) => ({
  feast: { stage: 0, myVote: null, bidsIn: false },
  setFeastStage: (stage) => {
    log('campus', 'campus.feast.stage', { stage }, FEAST_STAGES[stage]);
    set((s) => ({ feast: stage === 0 ? { stage, myVote: null, bidsIn: false } : { ...s.feast, stage } }));
  },
  castVote: (myVote) => {
    log('campus', 'campus.feast.vote', { shop: myVote }, '1 vote recorded');
    set((s) => ({ feast: { ...s.feast, myVote } }));
    get().track({ votes: 1 });
  },
  collectBids: () => {
    log('campus', 'campus.feast.bids', {}, '5 bids received');
    set((s) => ({ feast: { ...s.feast, bidsIn: true } }));
  },
});
