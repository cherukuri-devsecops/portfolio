// Icons from Lucide (ISC licence), copied into the page at build time.
import {
  Activity, ArrowRight, ArrowRightLeft, Award, Blocks, Bot, Boxes, Briefcase, Building2,
  Calendar, ChartLine, CircleDollarSign, Cloud, Contrast, GitBranch, GitPullRequest,
  GraduationCap, Layers, MapPin, Menu, MessageCircle, Monitor, Package, Percent, RefreshCw,
  Server, ServerCog, ShieldCheck, Terminal, Workflow, Wrench, X,
} from 'lucide-static';
import { Html } from './html.ts';

const ICONS = {
  activity: Activity, arrow: ArrowRight, award: Award, blocks: Blocks, bot: Bot, boxes: Boxes,
  briefcase: Briefcase, building: Building2, calendar: Calendar, chart: ChartLine, close: X,
  cloud: Cloud, contrast: Contrast, cost: CircleDollarSign, education: GraduationCap,
  git: GitBranch, layers: Layers, menu: Menu, message: MessageCircle, monitor: Monitor,
  package: Package, percent: Percent, pin: MapPin, pipeline: Workflow, pull: GitPullRequest,
  refresh: RefreshCw, server: Server, servers: ServerCog, shield: ShieldCheck,
  terminal: Terminal, transfer: ArrowRightLeft, wrench: Wrench,
};

export type IconName = keyof typeof ICONS;

const stripHtmlComments = (input: string): string => {
  let previous: string;
  let current = input;
  do {
    previous = current;
    current = current.replace(/<!--[\s\S]*?-->/g, '');
  } while (current !== previous);
  return current;
};

/** A decorative icon; screen readers skip it. */
export const icon = (name: IconName): Html =>
  new Html(stripHtmlComments(ICONS[name]).replace('<svg', '<svg aria-hidden="true" focusable="false"').trim());
