import {
  Building20Regular,
  CalendarCheckmark20Regular,
  CheckmarkCircle20Regular,
  ClipboardTaskListLtr20Regular,
  Couch20Regular,
  Document20Regular,
  Flash20Regular,
  Home20Regular,
  Lightbulb20Regular,
  PaintBrush20Regular,
  Ruler20Regular,
  ShieldCheckmark20Regular,
  Sparkle20Regular,
  Toolbox20Regular,
  Window20Regular,
  Wrench20Regular,
} from '@fluentui/react-icons';
import type { ComponentType } from 'react';

export interface MilestoneIconOption {
  id: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
}

export const MILESTONE_ICON_OPTIONS: MilestoneIconOption[] = [
  { id: 'ruler', label: 'Desain & Survey', Icon: Ruler20Regular },
  { id: 'toolbox', label: 'Pembongkaran', Icon: Toolbox20Regular },
  { id: 'building', label: 'Struktur & Dinding', Icon: Building20Regular },
  { id: 'flash', label: 'Listrik & MEP', Icon: Flash20Regular },
  { id: 'paintbrush', label: 'Cat & Finishing', Icon: PaintBrush20Regular },
  { id: 'couch', label: 'Interior & Furniture', Icon: Couch20Regular },
  { id: 'home', label: 'Rumah / Bangunan', Icon: Home20Regular },
  { id: 'window', label: 'Kusen & Jendela', Icon: Window20Regular },
  { id: 'wrench', label: 'Pekerjaan Teknis', Icon: Wrench20Regular },
  { id: 'lightbulb', label: 'Pencahayaan', Icon: Lightbulb20Regular },
  { id: 'clipboard', label: 'Perencanaan', Icon: ClipboardTaskListLtr20Regular },
  { id: 'document', label: 'Dokumen & IMB', Icon: Document20Regular },
  { id: 'calendar', label: 'Jadwal & Target', Icon: CalendarCheckmark20Regular },
  { id: 'shield', label: 'Garansi & Inspeksi', Icon: ShieldCheckmark20Regular },
  { id: 'sparkle', label: 'Styling Akhir', Icon: Sparkle20Regular },
  { id: 'checkmark', label: 'Serah Terima', Icon: CheckmarkCircle20Regular },
];

const LEGACY_EMOJI_MAP: Record<string, string> = {
  '📐': 'ruler',
  '🔨': 'toolbox',
  '🧱': 'building',
  '⚡': 'flash',
  '🎨': 'paintbrush',
  '🛋️': 'couch',
  '🛋': 'couch',
  '🏠': 'home',
  '🪟': 'window',
  '🛠️': 'wrench',
  '🛠': 'wrench',
  '💡': 'lightbulb',
  '📋': 'clipboard',
  '📄': 'document',
  '📅': 'calendar',
  '🛡️': 'shield',
  '✨': 'sparkle',
  '✅': 'checkmark',
};

export function normalizeMilestoneIconId(rawIcon?: string): string {
  if (!rawIcon) return 'wrench';
  const trimmed = rawIcon.trim();
  if (LEGACY_EMOJI_MAP[trimmed]) return LEGACY_EMOJI_MAP[trimmed];
  if (MILESTONE_ICON_OPTIONS.some((opt) => opt.id === trimmed)) return trimmed;
  return 'wrench';
}

export function renderMilestoneIcon(
  rawIcon?: string,
  className = 'w-5 h-5 text-[#B8330A]'
) {
  const id = normalizeMilestoneIconId(rawIcon);
  const found =
    MILESTONE_ICON_OPTIONS.find((opt) => opt.id === id) ||
    MILESTONE_ICON_OPTIONS[8];
  const IconComp = found.Icon;
  return <IconComp className={className} />;
}
