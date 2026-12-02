import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  ArrowRight,
  Bell,
  Bot,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Command,
  CreditCard,
  Gift,
  GitCompareArrows,
  Heart,
  House,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Minus,
  Moon,
  Package,
  PackageCheck,
  Plus,
  Radio,
  Search,
  Send,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Sun,
  Tag,
  TicketPercent,
  Trash2,
  TrendingDown,
  Truck,
  Upload,
  User,
  Users,
  Wand,
  X,
  type IconNode,
} from 'lucide';

const ICONS: Record<string, IconNode> = {
  'arrow-right': ArrowRight,
  bell: Bell,
  bot: Bot,
  check: Check,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  alert: CircleAlert,
  command: Command,
  card: CreditCard,
  gift: Gift,
  compare: GitCompareArrows,
  heart: Heart,
  home: House,
  dashboard: LayoutDashboard,
  logout: LogOut,
  pin: MapPin,
  menu: Menu,
  minus: Minus,
  moon: Moon,
  package: Package,
  'package-check': PackageCheck,
  plus: Plus,
  live: Radio,
  search: Search,
  send: Send,
  bag: ShoppingBag,
  cart: ShoppingCart,
  sparkles: Sparkles,
  star: Star,
  sun: Sun,
  tag: Tag,
  coupon: TicketPercent,
  trash: Trash2,
  'price-drop': TrendingDown,
  truck: Truck,
  upload: Upload,
  user: User,
  users: Users,
  wand: Wand,
  x: X,
};

export type IconName = keyof typeof ICONS;

/** Renders Lucide icons (ISC licensed) as inline SVG without innerHTML. */
@Component({
  selector: 'ht-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0', 'aria-hidden': 'true' },
  template: `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      [attr.fill]="filled() ? 'currentColor' : 'none'"
      stroke="currentColor"
      [attr.stroke-width]="strokeWidth()"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      @for (node of nodes(); track $index) {
        @switch (node[0]) {
          @case ('path') {
            <svg:path [attr.d]="node[1]['d']" />
          }
          @case ('circle') {
            <svg:circle [attr.cx]="node[1]['cx']" [attr.cy]="node[1]['cy']" [attr.r]="node[1]['r']" />
          }
          @case ('rect') {
            <svg:rect
              [attr.x]="node[1]['x']"
              [attr.y]="node[1]['y']"
              [attr.width]="node[1]['width']"
              [attr.height]="node[1]['height']"
              [attr.rx]="node[1]['rx']"
            />
          }
          @case ('line') {
            <svg:line [attr.x1]="node[1]['x1']" [attr.y1]="node[1]['y1']" [attr.x2]="node[1]['x2']" [attr.y2]="node[1]['y2']" />
          }
          @case ('polyline') {
            <svg:polyline [attr.points]="node[1]['points']" />
          }
          @case ('polygon') {
            <svg:polygon [attr.points]="node[1]['points']" />
          }
          @case ('ellipse') {
            <svg:ellipse [attr.cx]="node[1]['cx']" [attr.cy]="node[1]['cy']" [attr.rx]="node[1]['rx']" [attr.ry]="node[1]['ry']" />
          }
        }
      }
    </svg>
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly size = input(20);
  readonly strokeWidth = input(2);
  readonly filled = input(false);
  protected readonly nodes = computed(
    () => (ICONS[this.name()] ?? []) as unknown as [string, Record<string, string>][],
  );
}
