export interface SearchSource {
  uri: string;
  title: string;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface PageContent {
  title: string;
  markdown: string;
  sources: SearchSource[];
  chartData?: ChartDataPoint[];
  chartType?: 'bar' | 'line' | 'pie';
  loading: boolean;
  error?: string;
}

export interface HistoryItem {
  url: string; // The search query or topic acts as the URL
  timestamp: number;
}

export interface Tab {
  id: string;
  title: string;
  history: string[]; // Stack of URLs (queries)
  currentIndex: number; // Pointer in history stack
  content: PageContent;
}

export enum BrowserTheme {
  DARK = 'dark',
  LIGHT = 'light'
}