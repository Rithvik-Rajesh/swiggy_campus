'use client';
import { Screen } from '@/components/layout/screen';
import { rankFeast } from '@/lib/feast';
import { useApp } from '@/store/app';
import { BidStage, PlanStage, ResultStage, VoteStage } from './feast-stages';
import { FeastStepper } from './feast-stepper';

const STAGES = [PlanStage, VoteStage, BidStage, ResultStage];

export function FeastScreen() {
  const { stage, myVote } = useApp((s) => s.feast);
  const Stage = STAGES[stage];
  return (
    <Screen key={stage} title="Campus Feast" description="Students vote, kitchens bid, everyone eats.">
      <FeastStepper stage={stage} />
      <Stage {...rankFeast(myVote)} />
    </Screen>
  );
}
