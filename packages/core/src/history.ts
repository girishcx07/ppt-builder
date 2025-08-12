import { EventEmitter } from 'eventemitter3';
import { cloneDeep } from 'lodash';
import { HistoryEntry } from '@ppt-builder/types';
import { v4 as uuid } from 'uuid';

export interface HistoryState {
  entries: HistoryEntry[];
  currentIndex: number;
  maxEntries: number;
}

export class HistoryManager extends EventEmitter {
  private state: HistoryState;

  constructor(maxEntries: number = 50) {
    super();
    this.state = {
      entries: [],
      currentIndex: -1,
      maxEntries,
    };
  }

  addEntry(action: string, data: any): void {
    const entry: HistoryEntry = {
      id: uuid(),
      action,
      timestamp: new Date(),
      data: cloneDeep(data),
    };

    // Remove entries after current index (when undoing then adding new action)
    if (this.state.currentIndex < this.state.entries.length - 1) {
      this.state.entries = this.state.entries.slice(0, this.state.currentIndex + 1);
    }

    // Add new entry
    this.state.entries.push(entry);
    this.state.currentIndex = this.state.entries.length - 1;

    // Maintain max entries limit
    if (this.state.entries.length > this.state.maxEntries) {
      this.state.entries.shift();
      this.state.currentIndex--;
    }

    this.emit('history:added', { entry, index: this.state.currentIndex });
  }

  undo(): HistoryEntry | null {
  if (!this.canUndo()) return null;

  const entry = this.state.entries[this.state.currentIndex];
  if (!entry) return null; // Additional safety check
  
  this.state.currentIndex--;

  this.emit('history:undo', { entry, index: this.state.currentIndex + 1 });
  return entry;
}

redo(): HistoryEntry | null {
  if (!this.canRedo()) return null;

  this.state.currentIndex++;
  const entry = this.state.entries[this.state.currentIndex];
  
  if (!entry) {
    // Rollback the index change if entry doesn't exist
    this.state.currentIndex--;
    return null;
  }

  this.emit('history:redo', { entry, index: this.state.currentIndex });
  return entry;
}

  canUndo(): boolean {
    return this.state.currentIndex >= 0;
  }

  canRedo(): boolean {
    return this.state.currentIndex < this.state.entries.length - 1;
  }

  clear(): void {
    this.state.entries = [];
    this.state.currentIndex = -1;
    this.emit('history:cleared');
  }

  getHistory(): HistoryEntry[] {
    return [...this.state.entries];
  }

  getCurrentIndex(): number {
    return this.state.currentIndex;
  }

  getEntry(index: number): HistoryEntry | null {
    return this.state.entries[index] || null;
  }
}