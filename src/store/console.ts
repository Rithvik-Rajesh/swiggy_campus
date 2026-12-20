import { create } from 'zustand';

export interface LogEntry { id: number; time: string; tool: string; args: unknown; mode: 'mock' | 'live' | 'campus'; state: 'pending' | 'ok' | 'error'; output?: string }

interface ConsoleState { logs: LogEntry[]; panelOpen: boolean; setPanelOpen: (open: boolean) => void }

export const useConsole = create<ConsoleState>()((set) => ({ logs: [], panelOpen: false, setPanelOpen: (panelOpen) => set({ panelOpen }) }));

let nextId = 1;
/** Adds a line to the demo console and returns a function that settles it. */
export function log(mode: LogEntry['mode'], tool: string, args: unknown, output?: string) {
  const id = nextId++;
  const entry: LogEntry = { id, time: new Date().toLocaleTimeString('en-IN', { hour12: false }), tool, args, mode, output, state: output === undefined ? 'pending' : 'ok' };
  useConsole.setState((s) => ({ logs: [entry, ...s.logs].slice(0, 60) }));
  return (state: 'ok' | 'error', out: string) =>
    useConsole.setState((s) => ({ logs: s.logs.map((l) => (l.id === id ? { ...l, state, output: out } : l)) }));
}
