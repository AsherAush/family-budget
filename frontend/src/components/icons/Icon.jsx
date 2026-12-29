import HomeIcon from './HomeIcon.jsx'
import CalendarIcon from './CalendarIcon.jsx'
import SparklesIcon from './SparklesIcon.jsx'
import RepeatIcon from './RepeatIcon.jsx'
import ChartIcon from './ChartIcon.jsx'
import ScaleIcon from './ScaleIcon.jsx'
import SettingsIcon from './SettingsIcon.jsx'
import UploadIcon from './UploadIcon.jsx'
import TrashIcon from './TrashIcon.jsx'
import EditIcon from './EditIcon.jsx'
import SearchIcon from './SearchIcon.jsx'
import PlusIcon from './PlusIcon.jsx'
import DownloadIcon from './DownloadIcon.jsx'
import WalletIcon from './WalletIcon.jsx'
import PiggyIcon from './PiggyIcon.jsx'
import TrendingUpIcon from './TrendingUpIcon.jsx'
import TrendingDownIcon from './TrendingDownIcon.jsx'
import AlertIcon from './AlertIcon.jsx'
import CheckIcon from './CheckIcon.jsx'
import XIcon from './XIcon.jsx'
import ChevronLeftIcon from './ChevronLeftIcon.jsx'
import ChevronRightIcon from './ChevronRightIcon.jsx'
import ChevronDownIcon from './ChevronDownIcon.jsx'
import SunIcon from './SunIcon.jsx'
import MoonIcon from './MoonIcon.jsx'
import PaletteIcon from './PaletteIcon.jsx'
import BriefcaseIcon from './BriefcaseIcon.jsx'
import SmartphoneIcon from './SmartphoneIcon.jsx'
import HeartPulseIcon from './HeartPulseIcon.jsx'
import CarIcon from './CarIcon.jsx'
import GraduationCapIcon from './GraduationCapIcon.jsx'
import ShirtIcon from './ShirtIcon.jsx'
import ShoppingCartIcon from './ShoppingCartIcon.jsx'
import LandmarkIcon from './LandmarkIcon.jsx'
import HandHeartIcon from './HandHeartIcon.jsx'
import PackageIcon from './PackageIcon.jsx'
import TargetIcon from './TargetIcon.jsx'
import ReceiptIcon from './ReceiptIcon.jsx'
import BanknoteIcon from './BanknoteIcon.jsx'
import InfoIcon from './InfoIcon.jsx'
import KeyboardIcon from './KeyboardIcon.jsx'
import DonutIcon from './DonutIcon.jsx'
import LeafIcon from './LeafIcon.jsx'
import TrophyIcon from './TrophyIcon.jsx'
import ZapIcon from './ZapIcon.jsx'
import FileTextIcon from './FileTextIcon.jsx'
import LogOutIcon from './LogOutIcon.jsx'
import WavesIcon from './WavesIcon.jsx'
import SunsetIcon from './SunsetIcon.jsx'
import SproutIcon from './SproutIcon.jsx'
import TagIcon from './TagIcon.jsx'
import MinusIcon from './MinusIcon.jsx'
import ArrowUpIcon from './ArrowUpIcon.jsx'
import ArrowDownIcon from './ArrowDownIcon.jsx'
import EyeIcon from './EyeIcon.jsx'
import EyeOffIcon from './EyeOffIcon.jsx'
import LockIcon from './LockIcon.jsx'
import DatabaseIcon from './DatabaseIcon.jsx'
import HeartIcon from './HeartIcon.jsx'
import CopyIcon from './CopyIcon.jsx'
import MoreHorizontalIcon from './MoreHorizontalIcon.jsx'
import ChevronsLeftIcon from './ChevronsLeftIcon.jsx'
import ChevronsRightIcon from './ChevronsRightIcon.jsx'

/** Registry: kebab-case icon key -> component. */
export const ICONS = {
  'home': HomeIcon,
  'calendar': CalendarIcon,
  'sparkles': SparklesIcon,
  'repeat': RepeatIcon,
  'chart': ChartIcon,
  'scale': ScaleIcon,
  'settings': SettingsIcon,
  'upload': UploadIcon,
  'trash': TrashIcon,
  'edit': EditIcon,
  'search': SearchIcon,
  'plus': PlusIcon,
  'download': DownloadIcon,
  'wallet': WalletIcon,
  'piggy': PiggyIcon,
  'trending-up': TrendingUpIcon,
  'trending-down': TrendingDownIcon,
  'alert': AlertIcon,
  'check': CheckIcon,
  'x': XIcon,
  'chevron-left': ChevronLeftIcon,
  'chevron-right': ChevronRightIcon,
  'chevron-down': ChevronDownIcon,
  'sun': SunIcon,
  'moon': MoonIcon,
  'palette': PaletteIcon,
  'briefcase': BriefcaseIcon,
  'smartphone': SmartphoneIcon,
  'heart-pulse': HeartPulseIcon,
  'car': CarIcon,
  'graduation-cap': GraduationCapIcon,
  'shirt': ShirtIcon,
  'shopping-cart': ShoppingCartIcon,
  'landmark': LandmarkIcon,
  'hand-heart': HandHeartIcon,
  'package': PackageIcon,
  'target': TargetIcon,
  'receipt': ReceiptIcon,
  'banknote': BanknoteIcon,
  'info': InfoIcon,
  'keyboard': KeyboardIcon,
  'donut': DonutIcon,
  'leaf': LeafIcon,
  'trophy': TrophyIcon,
  'zap': ZapIcon,
  'file-text': FileTextIcon,
  'log-out': LogOutIcon,
  'waves': WavesIcon,
  'sunset': SunsetIcon,
  'sprout': SproutIcon,
  'tag': TagIcon,
  'minus': MinusIcon,
  'arrow-up': ArrowUpIcon,
  'arrow-down': ArrowDownIcon,
  'eye': EyeIcon,
  'eye-off': EyeOffIcon,
  'lock': LockIcon,
  'database': DatabaseIcon,
  'heart': HeartIcon,
  'copy': CopyIcon,
  'more-horizontal': MoreHorizontalIcon,
  'chevrons-left': ChevronsLeftIcon,
  'chevrons-right': ChevronsRightIcon,
}

/** Render an icon by key, e.g. <Icon name="wallet" size={18} />. */
export default function Icon({ name, size, className }) {
  const Component = ICONS[name] || ICONS.tag
  return <Component size={size} className={className} />
}
