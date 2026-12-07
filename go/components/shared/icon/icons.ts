import type { FC, SVGProps } from "react"

import AdgangsplatformenIcon from "@/public/icons/adgangsplatformen.svg"
import AdjustIcon from "@/public/icons/adjust.svg"
import AlertIcon from "@/public/icons/alert.svg"
import ArrowDownIcon from "@/public/icons/arrow-down.svg"
import ArrowLeftIcon from "@/public/icons/arrow-left.svg"
import ArrowRightIcon from "@/public/icons/arrow-right.svg"
import BookIcon from "@/public/icons/book.svg"
import CalendarCheckIcon from "@/public/icons/calendar-check.svg"
import CategoryBg1Icon from "@/public/icons/category_bg_1.svg"
import CategoryBg2Icon from "@/public/icons/category_bg_2.svg"
import CategoryBg3Icon from "@/public/icons/category_bg_3.svg"
import CategoryBg4Icon from "@/public/icons/category_bg_4.svg"
import ChatIcon from "@/public/icons/chat.svg"
import CheckIcon from "@/public/icons/check.svg"
import ClockIcon from "@/public/icons/clock.svg"
import CloseIcon from "@/public/icons/close.svg"
import ComicIcon from "@/public/icons/comic.svg"
import ControllerIcon from "@/public/icons/controller.svg"
import DocumentIcon from "@/public/icons/document.svg"
import EComicIcon from "@/public/icons/e-comic.svg"
import EPicturebookIcon from "@/public/icons/e-picturebook.svg"
import EbookIcon from "@/public/icons/ebook.svg"
import EditionsIcon from "@/public/icons/editions.svg"
import EnvelopeIcon from "@/public/icons/envelope.svg"
import HeadphonesIcon from "@/public/icons/headphones.svg"
import LockIcon from "@/public/icons/lock.svg"
import LogoBorderlessIcon from "@/public/icons/logo-borderless.svg"
import LogoGoGreenIcon from "@/public/icons/logo-go-green.svg"
import LogoWhiteReadmeIcon from "@/public/icons/logo-white-readme.svg"
import LogoWithOutlineIcon from "@/public/icons/logo-with-outline.svg"
import MoonIcon from "@/public/icons/moon.svg"
import PicturebookIcon from "@/public/icons/picturebook.svg"
import PinIcon from "@/public/icons/pin.svg"
import PodcastIcon from "@/public/icons/podcast.svg"
import ProfileIcon from "@/public/icons/profile.svg"
import QuestionMarkIcon from "@/public/icons/question-mark.svg"
import SearchIcon from "@/public/icons/search.svg"
import SunIcon from "@/public/icons/sun.svg"
import SwitchIcon from "@/public/icons/switch.svg"
import VideoIcon from "@/public/icons/video.svg"

// Every icon in public/icons, by file name. A static map, as Vite cannot
// bundle a require() with a variable path the way Turbopack does.
const icons: Record<string, FC<SVGProps<SVGSVGElement>>> = {
  adgangsplatformen: AdgangsplatformenIcon,
  adjust: AdjustIcon,
  alert: AlertIcon,
  "arrow-down": ArrowDownIcon,
  "arrow-left": ArrowLeftIcon,
  "arrow-right": ArrowRightIcon,
  book: BookIcon,
  "calendar-check": CalendarCheckIcon,
  category_bg_1: CategoryBg1Icon,
  category_bg_2: CategoryBg2Icon,
  category_bg_3: CategoryBg3Icon,
  category_bg_4: CategoryBg4Icon,
  chat: ChatIcon,
  check: CheckIcon,
  clock: ClockIcon,
  close: CloseIcon,
  comic: ComicIcon,
  controller: ControllerIcon,
  document: DocumentIcon,
  "e-comic": EComicIcon,
  "e-picturebook": EPicturebookIcon,
  ebook: EbookIcon,
  editions: EditionsIcon,
  envelope: EnvelopeIcon,
  headphones: HeadphonesIcon,
  lock: LockIcon,
  "logo-borderless": LogoBorderlessIcon,
  "logo-go-green": LogoGoGreenIcon,
  "logo-white-readme": LogoWhiteReadmeIcon,
  "logo-with-outline": LogoWithOutlineIcon,
  moon: MoonIcon,
  picturebook: PicturebookIcon,
  pin: PinIcon,
  podcast: PodcastIcon,
  profile: ProfileIcon,
  "question-mark": QuestionMarkIcon,
  search: SearchIcon,
  sun: SunIcon,
  switch: SwitchIcon,
  video: VideoIcon,
}

export default icons
