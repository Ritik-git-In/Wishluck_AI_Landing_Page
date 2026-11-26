import fs from 'node:fs';
import path from 'node:path';
import type { AnalysisRun, CategoryMemory, GeneratedDesign, Learning } from '../types/index.ts';

// Data storage directory
const DATA_DIR = path.join(process.cwd(), 'data');
const RUNS_FILE = path.join(DATA_DIR, 'runs.json');
const MEMORY_FILE = path.join(DATA_DIR, 'category_memory.json');
const FEEDBACK_FILE = path.join(DATA_DIR, 'feedback.json');

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface FeedbackRecord {
  id: string;
  runId: string;
  designId: string;
  direction: string;
  status: 'approved' | 'rejected' | 'published';
  reason?: string;
  category: string;
  timestamp: string;
}

class Database {
  private runs: Map<string, AnalysisRun> = new Map();
  private memory: Map<string, CategoryMemory> = new Map();
  private feedback: FeedbackRecord[] = [];

  constructor() {
    this.loadData();
    this.initDefaultCategories();
  }

  private loadData() {
    try {
      if (fs.existsSync(RUNS_FILE)) {
        const data = JSON.parse(fs.readFileSync(RUNS_FILE, 'utf-8'));
        Object.entries(data).forEach(([id, run]) => {
          this.runs.set(id, run as AnalysisRun);
        });
      }
      if (fs.existsSync(MEMORY_FILE)) {
        const data = JSON.parse(fs.readFileSync(MEMORY_FILE, 'utf-8'));
        Object.entries(data).forEach(([cat, mem]) => {
          this.memory.set(cat, mem as CategoryMemory);
        });
      }
      if (fs.existsSync(FEEDBACK_FILE)) {
        this.feedback = JSON.parse(fs.readFileSync(FEEDBACK_FILE, 'utf-8'));
      }
    } catch (err) {
      console.warn('Could not load existing data, starting clean:', err);
    }
  }

  private persist() {
    try {
      const runsObj: Record<string, AnalysisRun> = {};
      this.runs.forEach((run, id) => { runsObj[id] = run; });
      fs.writeFileSync(RUNS_FILE, JSON.stringify(runsObj, null, 2), 'utf-8');

      const memObj: Record<string, CategoryMemory> = {};
      this.memory.forEach((mem, cat) => { memObj[cat] = mem; });
      fs.writeFileSync(MEMORY_FILE, JSON.stringify(memObj, null, 2), 'utf-8');

      fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(this.feedback, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error persisting database:', err);
    }
  }

  private initDefaultCategories() {
    const defaults: Record<string, Partial<CategoryMemory>> = {
      'Apparel': {
        totalRuns: 3,
        winningPatterns: [
          'Sticky mobile ATC with instant size pill',
          'Fabric GSM weight table before fold',
          'Cash on delivery guarantee badge directly under button'
        ],
        rejectedPatterns: [
          { pattern: 'Single column long text description', reason: 'Mobile bounce rate was 68%' }
        ]
      },
      'Electronics': {
        totalRuns: 2,
        winningPatterns: [
          'Battery life and latency spec comparison grid',
          'Sound driver exploded view diagram',
          '1-Year replacement warranty badge'
        ],
        rejectedPatterns: [
          { pattern: 'Hidden specs behind accordion', reason: 'Buyers need quick scan of IPX rating and playtime' }
        ]
      },
      'Beauty & Skincare': {
        totalRuns: 2,
        winningPatterns: [
          'Active ingredient % callout in hero',
          'Before/After dermatologically tested clinical stats',
          'Direct pH level and skin type suitability guide'
        ],
        rejectedPatterns: []
      },
      'Footwear': {
        totalRuns: 1,
        winningPatterns: [
          'Lightweight grams scale comparison',
          'Breathability test callouts',
          'Free size exchange guarantee'
        ],
        rejectedPatterns: []
      },
      'Home & Furniture': {
        totalRuns: 1,
        winningPatterns: [
          '100 Nights home trial badge',
          'Orthopedic spine alignment diagram',
          'Unboxing in 3 easy steps'
        ],
        rejectedPatterns: []
      }
    };

    Object.entries(defaults).forEach(([category, data]) => {
      if (!this.memory.has(category)) {
        this.memory.set(category, {
          category,
          totalRuns: data.totalRuns || 0,
          pastFingerprints: [],
          learnings: [],
          winningPatterns: data.winningPatterns || [],
          rejectedPatterns: data.rejectedPatterns || []
        });
      }
    });
    this.persist();
  }

  // Runs operations
  saveRun(run: AnalysisRun): AnalysisRun {
    this.runs.set(run.id, run);
    
    // Update category memory
    const cat = run.category || 'General';
    let mem = this.memory.get(cat);
    if (!mem) {
      mem = {
        category: cat,
        totalRuns: 0,
        pastFingerprints: [],
        learnings: [],
        winningPatterns: [],
        rejectedPatterns: []
      };
      this.memory.set(cat, mem);
    }
    mem.totalRuns += 1;
    if (run.designs && run.designs.length > 0) {
      run.designs.forEach(d => {
        if (d.layoutFingerprint) mem!.pastFingerprints.push(d.layoutFingerprint);
      });
    }
    if (run.learnings && run.learnings.length > 0) {
      // deduplicate learnings by statement
      const existing = new Set(mem.learnings.map(l => l.statement));
      run.learnings.forEach(l => {
        if (!existing.has(l.statement)) {
          mem!.learnings.push(l);
          existing.add(l.statement);
        }
      });
    }

    this.persist();
    return run;
  }

  getRun(id: string): AnalysisRun | undefined {
    return this.runs.get(id);
  }

  getAllRuns(): AnalysisRun[] {
    return Array.from(this.runs.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  // Memory operations
  getCategoryMemory(category: string): CategoryMemory {
    let mem = this.memory.get(category);
    if (!mem) {
      mem = {
        category,
        totalRuns: 0,
        pastFingerprints: [],
        learnings: [],
        winningPatterns: [],
        rejectedPatterns: []
      };
      this.memory.set(category, mem);
      this.persist();
    }
    return mem;
  }

  getAllCategories(): CategoryMemory[] {
    return Array.from(this.memory.values());
  }

  // Feedback & Signals
  recordFeedback(record: FeedbackRecord) {
    this.feedback.push(record);

    // Update design status in run
    const run = this.runs.get(record.runId);
    if (run) {
      const design = run.designs.find(d => d.id === record.designId);
      if (design) {
        design.status = record.status;
        if (record.reason) design.rejectionReason = record.reason;
      }
    }

    // Update category memory signals
    const mem = this.getCategoryMemory(record.category);
    if (record.status === 'approved' || record.status === 'published') {
      mem.winningPatterns.push(`Direction: ${record.direction} approved for ${record.category}`);
    } else if (record.status === 'rejected' && record.reason) {
      mem.rejectedPatterns.push({
        pattern: `Direction: ${record.direction}`,
        reason: record.reason
      });
    }

    this.persist();
  }

  getFeedbackHistory(): FeedbackRecord[] {
    return this.feedback;
  }
}

export const db = new Database();
