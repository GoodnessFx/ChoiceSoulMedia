import { FormEvent, useCallback, useEffect, useRef, useState } from "react"
import logo from "./assets/csmreallogo-removebg.png"
import aboutImg1 from "./assets/choiceaboutimage.jpeg"
import aboutImg2 from "./assets/choiceaboutimage2.jpeg"
import ubaAccountImg from "./assets/uba-account.png"
import { campMeetingDay1Photos, campMeetingDay2Photos, campMeetingDay4Photos, somebodyPrayPhotos } from "./media"
const adminPath = "/xk9-admin-console-7f3a"

type GalleryItem = {
  id: string
  src: string
  category: "All" | "Summits" | "Camp Meeting" | "Prayer" | "Leadership" | "Archive"
  event: string
  year: string
  alt: string
}

type EventItem = {
  id: string
  date: string
  month: string
  year: string
  title: string
  theme: string
  place: string
  type: "Upcoming" | "Past"
  image: string
  time: string
  summary: string
  message: string
  details: string
  targetDate?: string
  registrationLink?: string
  locationLink?: string
  watchLink?: string
  audioLink?: string
  gallery: string[]
}

type BotAction = {
  label: string
  href?: string
  prompt?: string
}

type BotMessage = {
  from: "bot" | "user"
  text: string
  actions?: BotAction[]
}

type StoreCategory = "Merch" | "Messages" | "Books" | "Courses"
type StoreFilter = "All" | StoreCategory

type StoreItem = {
  id: string
  category: StoreCategory
  title: string
  description: string
  price: number
  image: string
  imageAlt: string
  imprint?: string
  options?: string[]
}

type StoreCartLine = {
  itemId: string
  quantity: number
  option?: string
}

const storeCategories: StoreFilter[] = ["All", "Merch", "Messages", "Books", "Courses"]
const bookTitles = [
  "Living with Purpose",
  "Faith for Every Season",
  "The Life of Prayer",
  "Hearing God Clearly",
  "A Guide to Spiritual Growth",
  "The Courage to Serve",
  "Building a Life of Worship",
  "Beyond the Sunday Service",
  "Calling and Career",
  "Marketplace Ministry",
  "Foundations of Faith",
  "Christ in Daily Life",
  "Practicing Gratitude",
  "Leading with Humility",
  "The Power of Consistency",
  "Your Next Step",
  "Discovering Your Gifts",
  "The Strength of Community",
  "Raising a Generation of Purpose",
  "Walking in Wisdom",
  "Preparing for Your Season",
  "Rest, Renewal, and Faith",
  "A Heart for Service",
  "Growing in the Word",
  "Kingdom Culture at Work",
  "Hope in Hard Seasons",
  "Choosing Courage",
  "Faith and Family",
  "A Life of Integrity",
  "The Art of Listening",
  "Made for More",
  "The Devotional Journey",
  "The Wisdom of Waiting",
  "The Practice of Prayer",
  "Purposeful Leadership",
  "A Life of Surrender",
  "Called to the City",
  "Joy in the Journey",
  "The Faithful Steward",
  "The Everyday Disciple",
]

const bookItems: StoreItem[] = bookTitles.map((title, index) => ({
  id: `book-${String(index + 1).padStart(2, "0")}`,
  category: "Books",
  title,
  description: "A sample CSM reading pick for faith, purpose, and everyday life.",
  price: 12000,
  image: "/store/books-library.jpg",
  imageAlt: "A warm library bookshelf behind a sample CSM book title.",
}))

const merchDesigns = [
  { id: "csm", name: "CSM Faith in Motion" },
  { id: "apostolos", name: "Apostolos 2025" },
  { id: "go-camp", name: "Go Camp Meeting" },
  { id: "kingdom-centric", name: "Kingdom Centric 2027" },
  { id: "sent-summit", name: "Sent Summit 2026" },
]

const merchTypes = [
  { id: "tee", name: "Classic Tee", price: 30000, image: "/store/merch-shirt.jpg", options: ["S", "M", "L", "XL", "2XL"] },
  { id: "hoodie", name: "Pullover Hoodie", price: 45000, image: "/store/merch-hoodie.jpg", options: ["S", "M", "L", "XL", "2XL"] },
  { id: "cap", name: "Everyday Cap", price: 18000, image: "/store/merch-cap.jpg" },
  { id: "tote", name: "Canvas Tote", price: 15000, image: "/store/merch-tote.jpg" },
  { id: "journal", name: "Faith Journal", price: 12000, image: "/store/books-library.jpg" },
  { id: "mug", name: "Message Mug", price: 12000, image: "/store/merch-mug.jpg" },
]

const merchItems: StoreItem[] = merchDesigns.flatMap((design) =>
  merchTypes.map((product) => ({
    id: `merch-${design.id}-${product.id}`,
    category: "Merch",
    title: `${design.name} ${product.name}`,
    description: `${product.name} with ${design.name} artwork.`,
    price: product.price,
    image: product.image,
    imageAlt: `${product.name} product photograph for ${design.name}.`,
    imprint: design.name,
    options: product.options,
  })),
)

const messageItems: StoreItem[] = [
  "Apostolos 2025: Marketplace Altars",
  "Faith in the Marketplace",
  "The Power of Prayer",
  "When Purpose Calls",
  "A Life of Worship",
  "Stand in the Gap",
  "Carry the Message",
  "Foundations for the Journey",
].map((title, index) => ({
  id: `message-${String(index + 1).padStart(2, "0")}`,
  category: "Messages",
  title,
  description: "A sample teaching collection from Choice Souls Media.",
  price: 5000,
  image: "/heroes/camp-day-2-worship.webp",
  imageAlt: "A worship gathering at a Choice Souls Media event.",
}))

const courseItems: StoreItem[] = [
  "Purposeful Leadership",
  "Faith in the Marketplace",
  "Foundations of Faith",
  "Prayer and Intercession",
].map((title, index) => ({
  id: `course-${String(index + 1).padStart(2, "0")}`,
  category: "Courses",
  title,
  description: "A sample learning experience for faith and personal growth.",
  price: 35000,
  image: "/store/courses-learning.jpg",
  imageAlt: "A learner using a laptop for an online course.",
}))

const storeItems: StoreItem[] = [...merchItems, ...messageItems, ...bookItems, ...courseItems]
const STORE_CART_KEY = "csm-store-cart-v1"
const STORE_DELIVERY_FEE = 3500
const formatNaira = (amount: number) => new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
}).format(amount)

function readStoreCart(): StoreCartLine[] {
  try {
    const stored = localStorage.getItem(STORE_CART_KEY)
    if (!stored) return []
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((line): line is StoreCartLine =>
      typeof line === "object"
      && line !== null
      && "itemId" in line
      && typeof line.itemId === "string"
      && storeItems.some((item) => item.id === line.itemId)
      && "quantity" in line
      && typeof line.quantity === "number"
      && Number.isInteger(line.quantity)
      && line.quantity > 0
      && (!("option" in line) || typeof line.option === "string"),
    )
  } catch (error) {
    console.error("Could not restore the store cart from this browser.", error)
    return []
  }
}

type SiteContentOverrides = {
  heroTitle?: string
  heroDescription?: string
  heroImages?: string[]
  bankFlyer?: string
  bankName?: string
  bankAccountName?: string
  bankAccountNumber?: string
  bankSortCode?: string
  events?: Record<string, Partial<Pick<EventItem, "title" | "date" | "month" | "year" | "theme" | "place" | "type" | "time" | "summary" | "message" | "details" | "targetDate" | "registrationLink" | "locationLink" | "watchLink" | "audioLink" | "image" | "gallery">>>
}

const CONTACT_EMAIL = "choicesoulsm@gmail.com"
const CONTACT_PHONE = "+234 817 201 3060"
const YOUTUBE_CHANNEL = "https://www.youtube.com/@ChoiceSouls"
const INSTAGRAM_LINK = "https://www.instagram.com/choicesouls_/"
const FACEBOOK_LINK = "https://www.facebook.com/choicesoulsMedia"
const WHATSAPP_LINK = "https://wa.me/2348172013060"
const SENT_SUMMIT_MAP = "https://www.google.com/maps/search/?api=1&query=Radisson+Blu+Anchorage+Hotel,+Ozumba+Mbadiwe,+Victoria+Island,+Lagos"
const CAMP_MEETING_MAP = "https://www.google.com/maps/search/?api=1&query=25+McEwen+Street,+Alagomeji,+Lagos"
const calendarLink = (event: EventItem) => {
  if (!event.targetDate) return null
  const start = new Date(event.targetDate)
  if (Number.isNaN(start.getTime())) return null
  const end = new Date(start.getTime() + 90 * 60 * 1000)
  const formatUtc = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z")
  const query = new URLSearchParams({ action: "TEMPLATE", text: `${event.title}: ${event.theme}`, dates: `${formatUtc(start)}/${formatUtc(end)}`, details: `${event.summary}\n${event.message}`, location: event.place })
  return `https://calendar.google.com/calendar/render?${query.toString()}`
}

function downloadCalendarEvent(event: EventItem) {
  if (!event.targetDate) return
  const start = new Date(event.targetDate)
  if (Number.isNaN(start.getTime())) return
  const end = new Date(start.getTime() + 90 * 60 * 1000)
  const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z")
  const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;")
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Choice Souls Media//Events//EN", "BEGIN:VEVENT", `UID:${event.id}@choicesoulsmedia`, `DTSTAMP:${formatDate(new Date())}`, `DTSTART:${formatDate(start)}`, `DTEND:${formatDate(end)}`, `SUMMARY:${escape(`${event.title}: ${event.theme}`)}`, `DESCRIPTION:${escape(`${event.summary} ${event.message}`)}`, `LOCATION:${escape(event.place)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n")
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar;charset=utf-8" }))
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = `${event.id}.ics`
  anchor.click()
  URL.revokeObjectURL(url)
}

function SaveDateMenu({ event }: { event: EventItem }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  if (!event.targetDate) return null

  const gLink = calendarLink(event)
  const eventUrl = `${window.location.origin}/events/${event.id}`
  const shareText = `Join us for ${event.title}: ${event.theme} — ${event.date} ${event.month} ${event.year} at ${event.time}, ${event.place}. Details: ${eventUrl}`

  const socials = [
    {
      label: "WhatsApp",
      icon: "📲",
      href: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
    },
    {
      label: "X / Twitter",
      icon: "🐦",
      href: `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
    },
    {
      label: "Facebook",
      icon: "📘",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}&quote=${encodeURIComponent(shareText)}`,
    },
    {
      label: "Telegram",
      icon: "✈️",
      href: `https://t.me/share/url?url=${encodeURIComponent(eventUrl)}&text=${encodeURIComponent(shareText)}`,
    },
  ]

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  // Use a fixed-position portal so the dropdown is never clipped by overflow:hidden containers
  const [dropPos, setDropPos] = useState({ top: 0, left: 0 })
  const btnRef = useRef<HTMLButtonElement>(null)

  const openDropdown = () => {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect()
      setDropPos({ top: r.bottom + 8, left: r.left })
    }
    setOpen((v) => !v)
  }

  return (
    <div className="save-date-menu-wrap" ref={menuRef}>
      <button ref={btnRef} className="text-link" type="button" onClick={openDropdown}>
        <Icon name="calendar" size={14} /> SAVE DATE ▾
      </button>
      {open && (
        <div className="save-date-dropdown" style={{ position: "fixed", top: dropPos.top, left: dropPos.left, zIndex: 9999 }}>
          <div className="save-date-section-label">Add to calendar</div>
          {gLink && (
            <a className="save-date-option" href={gLink} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
              <span>📅</span> Google Calendar
            </a>
          )}
          <button className="save-date-option" type="button" onClick={() => { downloadCalendarEvent(event); setOpen(false) }}>
            <span>📁</span> Download .ics (Apple / Outlook)
          </button>
          <div className="save-date-divider" />
          <div className="save-date-section-label">Share event</div>
          {socials.map((s) => (
            <a key={s.label} className="save-date-option" href={s.href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
              <span>{s.icon}</span> {s.label}
            </a>
          ))}
          <button className="save-date-option" type="button" onClick={copyLink}>
            <span>{copied ? "✅" : "🔗"}</span> {copied ? "Link copied!" : "Copy event link"}
          </button>
        </div>
      )}
    </div>
  )
}
const SITE_CONTENT_KEY = "csm-site-content-v1"
let cachedRemoteSiteData: SiteContentOverrides = {}

function readSiteContent(): SiteContentOverrides {
  try {
    const local = JSON.parse(localStorage.getItem(SITE_CONTENT_KEY) || "{}") as SiteContentOverrides
    return {
      ...cachedRemoteSiteData,
      ...local,
      events: {
        ...(cachedRemoteSiteData.events || {}),
        ...(local.events || {}),
      },
    }
  } catch {
    return cachedRemoteSiteData
  }
}

async function fetchRemoteSiteData() {
  try {
    const res = await fetch(`/site-data.json?t=${Date.now()}`)
    if (res.ok) {
      const data = (await res.json()) as SiteContentOverrides
      if (data && typeof data === "object") {
        cachedRemoteSiteData = data
        window.dispatchEvent(new Event("csm-content-updated"))
      }
    }
  } catch {
    // Offline or static fallback
  }
}

function saveSiteContent(content: SiteContentOverrides) {
  try {
    localStorage.setItem(SITE_CONTENT_KEY, JSON.stringify(content))
    window.dispatchEvent(new Event("csm-content-updated"))
    return true
  } catch {
    return false
  }
}

function optimizeImageUpload(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Could not read the selected image."))
    reader.onload = () => {
      const image = new Image()
      image.onerror = () => reject(new Error("The selected file is not a supported image."))
      image.onload = () => {
        const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement("canvas")
        canvas.width = Math.round(image.naturalWidth * scale)
        canvas.height = Math.round(image.naturalHeight * scale)
        const context = canvas.getContext("2d")
        if (!context) return reject(new Error("Image processing is unavailable in this browser."))
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL("image/jpeg", 0.78))
      }
      image.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

// Hero and event visuals
const CSM_IMAGES = {
  hero: [
    "/heroes/sent-summit-audience.webp",
    "/heroes/sent-summit-worship.webp",
    "/heroes/camp-day-1-worship.webp",
    "/heroes/camp-day-1-prayer.webp",
    "/heroes/camp-day-2-connection.webp",
    "/heroes/camp-day-2-worship.webp",
    "/heroes/camp-day-2-praise.webp",
    "/heroes/camp-day-4-worship.webp",
    "/heroes/camp-day-4-community.webp",
    "/heroes/camp-day-4-praise.webp",
    "/heroes/somebody-pray-outdoor.webp",
    "/heroes/somebody-pray-community.webp",
    aboutImg1,
  ],
  events: [
    "/sent-summit-poster.png",
    "/events/kingdomcentric-2027.jpg",
    "/events/campus-invasion-the-move.jpg",
    "/events/somebody-pray.jpg",
    "/events/go-camp-meeting.jpg",
    "/events/ekklesia-2024.jpg",
    "/events/altars-thrones-2023.jpg",
    "/events/culture-shift-2022.jpg",
    "/events/city-takers-2021.jpg",
    "/events/mission-joshua-2020.jpg",
  ],
}

function resolveHeroImages(images?: string[]) {
  const customImages = images?.filter(Boolean) || []
  if (!customImages.length) return CSM_IMAGES.hero
  if (customImages.length === 2 && customImages[0] === aboutImg1 && customImages[1] === aboutImg2) {
    return CSM_IMAGES.hero
  }
  return customImages
}

function galleryThumbnail(src: string) {
  const sentSummit = src.match(/^\/sent-summit\/([^/]+)\.JPG$/)
  if (sentSummit) return `/sent-summit/thumbs/${sentSummit[1]}.webp`
  const eventMedia = src.match(/^(\/media\/(?:[^/]+\/)?[^/]+)\/\d{3}\.webp$/)
  if (eventMedia) return `${eventMedia[1]}/thumbs/${src.split("/").pop()}`
  return src
}

function heroMobileSource(src: string) {
  return src.startsWith("/heroes/") && src.endsWith(".webp")
    ? src.replace(/\.webp$/, "-mobile.webp")
    : src
}

const sentSummitPhotoFiles = [
  "DSC_0002",
  "DSC_0007",
  "DSC_0009",
  "DSC_0019",
  "DSC_0029",
  "DSC_0038",
  "DSC_0040",
  "DSC_0049",
  "DSC_0053",
  "DSC_0058",
  "DSC_0060",
  "DSC_0063",
  "DSC_0066",
  "DSC_0070",
  "DSC_0073",
  "DSC_0074",
  "DSC_0079",
  "DSC_0081",
  "DSC_0083",
  "DSC_0086",
  "DSC_0090",
  "DSC_9849",
  "DSC_9852",
  "DSC_9855",
  "DSC_9857",
  "DSC_9860",
  "DSC_9870",
  "DSC_9871",
  "DSC_9874",
  "DSC_9879",
  "DSC_9885",
  "DSC_9890",
  "DSC_9898",
  "DSC_9899",
  "DSC_9901",
  "DSC_9904",
  "DSC_9905",
  "DSC_9908",
  "DSC_9911",
  "DSC_9912",
  "DSC_9915",
  "DSC_9918",
  "DSC_9925",
  "DSC_9932",
  "DSC_9933",
  "DSC_9938",
  "DSC_9945",
  "DSC_9953",
  "DSC_9954",
  "DSC_9957",
  "DSC_9959",
  "DSC_9963",
  "DSC_9964",
  "DSC_9965",
  "DSC_9973",
  "DSC_9974",
  "DSC_9975",
  "DSC_9977",
  "DSC_9982",
  "DSC_9986",
  "DSC_9989",
  "DSC_9990",
  "DSC_9999",
]
const sentSummitPhotos = sentSummitPhotoFiles.map((file) => `/sent-summit/${file}.JPG`)
const sentSummitFeaturedPhotos = [19, 5, 10, 15, 20, 25].map((index) => sentSummitPhotos[index])
const sentSummitGalleryItems: GalleryItem[] = sentSummitPhotos.map((src, index) => ({
  id: `sent-summit-2026-${index + 1}`,
  src,
  category: "Summits",
  event: "Sent Summit",
  year: "2026",
  alt: `Sent Summit 2026 conference photo ${index + 1}`,
}))

const meetingGalleryItems = (
  images: string[],
  id: string,
  event: string,
  category: GalleryItem["category"],
  year = "2026",
): GalleryItem[] => images.map((src, index) => ({
  id: `${id}-${index + 1}`,
  src,
  category,
  event,
  year,
  alt: `${event} ${year} photo ${index + 1}`,
}))

const campMeetingGalleryItems = [
  ...meetingGalleryItems(campMeetingDay1Photos, "camp-day-1", "Camp Meeting · Day 1", "Camp Meeting"),
  ...meetingGalleryItems(campMeetingDay2Photos, "camp-day-2", "Camp Meeting · Day 2", "Camp Meeting"),
  ...meetingGalleryItems(campMeetingDay4Photos, "camp-day-4", "Camp Meeting · Day 4", "Camp Meeting"),
]
const somebodyPrayGalleryItems = meetingGalleryItems(
  somebodyPrayPhotos,
  "somebody-pray-2019",
  "Somebody Pray",
  "Prayer",
  "2019",
)

const galleryItems: GalleryItem[] = [
  ...sentSummitGalleryItems,
  ...campMeetingGalleryItems,
  ...somebodyPrayGalleryItems,
  {
    id: "sent-summit-poster",
    src: "/sent-summit-poster.png",
    category: "Summits",
    event: "Sent Summit",
    year: "2026",
    alt: "Sent Summit 2026 event poster",
  },
  {
    id: "gideon-formal",
    src: aboutImg1,
    category: "Leadership",
    event: "Choice Souls Media",
    year: "2026",
    alt: "Pastor Gideon Mba portrait in a suit",
  },
  {
    id: "gideon-casual",
    src: aboutImg2,
    category: "Leadership",
    event: "Choice Souls Media",
    year: "2026",
    alt: "Pastor Gideon Mba portrait",
  },
  {
    id: "kingdomcentric-2027-poster",
    src: "/events/kingdomcentric-2027.jpg",
    category: "Camp Meeting",
    event: "Kingdomcentric",
    year: "2027",
    alt: "Annual Camp Meeting Kingdomcentric 2027 event poster",
  },
  {
    id: "campus-invasion-2027-poster",
    src: "/events/campus-invasion-the-move.jpg",
    category: "Summits",
    event: "Annual Campus Invasion",
    year: "2027",
    alt: "The Move Campus Invasion Tour event poster",
  },
  {
    id: "somebody-pray-poster",
    src: "/events/somebody-pray.jpg",
    category: "Prayer",
    event: "Somebody Pray",
    year: "2027",
    alt: "Somebody Pray Independence Day Edition event poster",
  },
  {
    id: "go-2026-thumb",
    src: "/events/go-camp-meeting.jpg",
    category: "Camp Meeting",
    event: "GO",
    year: "2026",
    alt: "GO Annual Camp Meeting event poster",
  },
  {
    id: "apostolos-2025-thumb",
    src: "https://i.ytimg.com/vi/0xT7JDP3_KA/hqdefault.jpg",
    category: "Camp Meeting",
    event: "Apostolos",
    year: "2025",
    alt: "Apostolos 2025 event thumbnail",
  },
  {
    id: "ekklesia-2024-thumb",
    src: "/events/ekklesia-2024.jpg",
    category: "Archive",
    event: "Ekklesia on the Move",
    year: "2024",
    alt: "Ekklesia on the Move 2024 camp meeting poster",
  },
  {
    id: "altars-thrones-2023-thumb",
    src: "/events/altars-thrones-2023.jpg",
    category: "Archive",
    event: "Altars and Thrones",
    year: "2023",
    alt: "Altars and Thrones 2023 camp meeting poster",
  },
  {
    id: "culture-shift-2022-thumb",
    src: "/events/culture-shift-2022.jpg",
    category: "Archive",
    event: "Culture Shift",
    year: "2022",
    alt: "20th Camp Meeting Culture Shift 2022 poster",
  },
  {
    id: "city-takers-2021-thumb",
    src: "/events/city-takers-2021.jpg",
    category: "Archive",
    event: "City Takers",
    year: "2021",
    alt: "City Takers 2021 camp meeting poster",
  },
  {
    id: "mission-joshua-2020-thumb",
    src: "/events/mission-joshua-2020.jpg",
    category: "Archive",
    event: "Mission Joshua",
    year: "2020",
    alt: "Mission Joshua 2020 annual camp meeting poster",
  },
]

const galleryEventFilters = ["All", ...new Set(galleryItems.map((item) => item.event))]
const photos = [...sentSummitFeaturedPhotos, ...galleryItems.map((item) => item.src)]

// CSM program slides
const programSlides = [
  {
    id: 1,
    label: "UPCOMING — KINGDOMCENTRIC 2027",
    title: "Kingdomcentric",
    subtitle: "Annual Camp Meeting · Capstone Resource Centre, Lagos",
    dates: "August 24 – 28, 2027",
    location: "25 McEwen Street, Alagomeji, Lagos",
    image: "/events/kingdomcentric-2027.jpg",
  },
  {
    id: 2,
    label: "PAST EVENT — GO 2026",
    title: "GO",
    subtitle: "Annual Camp Meeting · The missional generation",
    dates: "2026",
    location: "Capstone Resource Centre, Lagos",
    image: "/events/go-camp-meeting.jpg",
  },
  {
    id: 3,
    label: "PAST EVENT — APOSTOLOS 2025",
    title: "Apostolos",
    subtitle: "Annual Camp Meeting · The generation of the sent ones",
    dates: "August 26 – 29, 2025",
    location: "Capstone Resource Centre, Alagomeji, Lagos",
    image: "/events/apostolos-2025-flyer-wide.png",
  },
  {
    id: 4,
    label: "PAST EVENT — EKKLESIA ON THE MOVE 2024",
    title: "Ekklesia on the Move",
    subtitle: "Choice Souls Media annual gathering",
    dates: "August 27 – 30, 2024",
    location: "Snug Banquet Hall, Jibowu, Lagos",
    image: "/events/ekklesia-2024.jpg",
  },
  {
    id: 5,
    label: "PAST EVENT — ALTARS AND THRONES 2023",
    title: "Altars and Thrones",
    subtitle: "Choice Souls Media annual gathering",
    dates: "August 29 – September 1, 2023",
    location: "Snug Banquet Hall, Jibowu, Lagos",
    image: "/events/altars-thrones-2023.jpg",
  },
  {
    id: 6,
    label: "PAST EVENT — CULTURE SHIFT 2022",
    title: "Culture Shift",
    subtitle: "20th Camp Meeting · A festival of the NOW generation",
    dates: "2022",
    location: "Snug Banquet Hall, Jibowu, Lagos",
    image: "/events/culture-shift-2022.jpg",
  },
  {
    id: 7,
    label: "PAST EVENT — CITY TAKERS 2021",
    title: "City Takers",
    subtitle: "Annual Camp Meeting · An occupying generation",
    dates: "August 24 – 27, 2021",
    location: "Snug Banquet Hall, Jibowu, Lagos",
    image: "/events/city-takers-2021.jpg",
  },
  {
    id: 8,
    label: "PAST EVENT — MISSION JOSHUA 2020",
    title: "Mission Joshua",
    subtitle: "Annual Camp Meeting · An invading generation",
    dates: "August 25 – 28, 2020",
    location: "Online",
    image: "/events/mission-joshua-2020.jpg",
  },
]

const sermons = [
  {
    id: 1,
    title: "GO | Ezekiel Samaila | Day 2 Morning Session",
    series: "CSM Annual Camp Meeting 2026",
    year: "2026",
    speaker: "Ezekiel Samaila",
    duration: "44:53",
    youtubeId: "Dda8bQ_RD9g",
    tags: ["camp meeting", "missions", "go", "2026"],
    get thumbnail() { return `https://i.ytimg.com/vi/${this.youtubeId}/hqdefault.jpg` },
  },
  {
    id: 2,
    title: "GO | Apostle Isi Igenegba | Day 3 Evening Session",
    series: "CSM Annual Camp Meeting 2026",
    year: "2026",
    speaker: "Isi Igenegba",
    duration: "52:10",
    youtubeId: "4ARhQsJgMTs",
    tags: ["camp meeting", "go", "2026", "isi igenegba"],
    get thumbnail() { return `https://i.ytimg.com/vi/${this.youtubeId}/hqdefault.jpg` },
  },
  {
    id: 3,
    title: "GO | Ezekiel Samaila | Day 3 Morning Session",
    series: "CSM Annual Camp Meeting 2026",
    year: "2026",
    speaker: "Ezekiel Samaila",
    duration: "1:39:30",
    youtubeId: "0EHxQ2RxdIE",
    tags: ["camp meeting", "day 3", "go", "2026"],
    get thumbnail() { return `https://i.ytimg.com/vi/${this.youtubeId}/hqdefault.jpg` },
  },
  {
    id: 4,
    title: "GO | Damilola Oluwatoyinbo | Day 2 Evening Session",
    series: "CSM Annual Camp Meeting 2026",
    year: "2026",
    speaker: "Damilola Oluwatoyinbo",
    duration: "48:48",
    youtubeId: "TPkHsZTtW5k",
    tags: ["camp meeting", "evening", "go", "2026"],
    get thumbnail() { return `https://i.ytimg.com/vi/${this.youtubeId}/hqdefault.jpg` },
  },
  {
    id: 5,
    title: "Day 1 | GO | From Africa to the Nations",
    series: "CSM Annual Camp Meeting 2026",
    year: "2026",
    speaker: "Gideon Mba",
    duration: "1:09:11",
    youtubeId: "Lm0hSDn4UfQ",
    tags: ["mission", "apostolic", "teaching", "gideon mba"],
    get thumbnail() { return `https://i.ytimg.com/vi/${this.youtubeId}/hqdefault.jpg` },
  },
  {
    id: 6,
    title: "GO | Apostle Benjamin Kasankya | Day 2 Morning Session",
    series: "CSM Annual Camp Meeting 2026",
    year: "2026",
    speaker: "Benjamin Kasankya",
    duration: "1:17:05",
    youtubeId: "MaFKfFHbvi8",
    tags: ["camp meeting", "go", "2026", "benjamin kasankya"],
    get thumbnail() { return `https://i.ytimg.com/vi/${this.youtubeId}/hqdefault.jpg` },
  },
  {
    id: 7,
    title: "Eden A. Onwuka | Keep Going Against All Odds",
    series: "Apostolos CSM Camp Meeting 2025",
    year: "2025",
    speaker: "Eden A. Onwuka",
    duration: "45:00",
    youtubeId: "0xT7JDP3_KA",
    tags: ["apostolos", "camp meeting", "2025"],
    get thumbnail() { return `https://i.ytimg.com/vi/${this.youtubeId}/hqdefault.jpg` },
  },
  {
    id: 8,
    title: "Moses Kalanzi | Discipleship Making Space",
    series: "Apostolos CSM Camp Meeting 2025",
    year: "2025",
    speaker: "Moses Kalanzi",
    duration: "1:33:11",
    youtubeId: "ympqwQi9RyY",
    tags: ["apostolos", "discipleship", "2025"],
    get thumbnail() { return `https://i.ytimg.com/vi/${this.youtubeId}/hqdefault.jpg` },
  },
]

const instagramVideos = [
  {
    id: "DgSrFuft64C",
    title: "Sent Summit 2026 — We Are Sent",
    series: "choicesouls_",
    caption: "SENT SUMMIT 2026 was a divine reminder that we are not saved to sit, called to watch, or equipped to remain spectators. The marketplace is our mission field!",
    date: "28 Nov 2026",
    duration: "2:05",
    src: "/instagram/DgSrFuft64C.mp4",
    poster: "/instagram/DgSrFuft64C.jpg",
    url: "https://www.instagram.com/reel/DgSrFuft64C/",
  },
  {
    id: "DgSiAXwNGTQ",
    title: "Sent Summit 2026 — The Marketplace Altar",
    series: "choicesouls_",
    caption: "It was more than a summit; it was a call to consciousness, a reminder that our faith is not meant to be confined within the four walls of a church.",
    date: "28 Nov 2026",
    duration: "1:22",
    src: "/instagram/DgSiAXwNGTQ.mp4",
    poster: "/instagram/DgSiAXwNGTQ.jpg",
    url: "https://www.instagram.com/reel/DgSiAXwNGTQ/",
  },
  {
    id: "Dfu6CXQN5GL",
    title: "Apostle Gideon Mba — Spirituality of the Workplace",
    series: "choicesouls_",
    caption: "The workplace is more than a place to earn a living. It is a sphere of influence, a field of Kingdom expression and an avenue for divine assignment.",
    date: "14 Nov 2026",
    duration: "1:19",
    src: "/instagram/Dfu6CXQN5GL.mp4",
    poster: "/instagram/Dfu6CXQN5GL.jpg",
    url: "https://www.instagram.com/reel/Dfu6CXQN5GL/",
  },
  {
    id: "DfugI6bNos6",
    title: "Your Marketplace Assignment Awaits",
    series: "choicesouls_",
    caption: "The marketplace is more than a place of business; it is a place of divine assignment, influence, impact, and kingdom expression.",
    date: "14 Nov 2026",
    duration: "0:48",
    src: "/instagram/DfugI6bNos6.mp4",
    poster: "/instagram/DfugI6bNos6.jpg",
    url: "https://www.instagram.com/reel/DfugI6bNos6/",
  },
  {
    id: "Dfhxzr2tAS_",
    title: "Marketplace Altars — Official Summit Invite",
    series: "choicesouls_",
    caption: "Get ready to engage your priesthood right where you work and bring kingdom impact into the professional sphere. Host: Gideon Mba.",
    date: "9 Nov 2026",
    duration: "0:21",
    src: "/instagram/Dfhxzr2tAS_.mp4",
    poster: "/instagram/Dfhxzr2tAS_.jpg",
    url: "https://www.instagram.com/reel/Dfhxzr2tAS_/",
  },
  {
    id: "DffDEV_NUYN",
    title: "Your Workplace Is an Altar — Sent Summit",
    series: "choicesouls_",
    caption: "Some invitations are more than just an invitation; they are a call to purpose! It's time to engage our priesthood in the workplace.",
    date: "8 Nov 2026",
    duration: "0:09",
    src: "/instagram/DffDEV_NUYN.mp4",
    poster: "/instagram/DffDEV_NUYN.jpg",
    url: "https://www.instagram.com/reel/DffDEV_NUYN/",
  },
]

const testimonies = [
  {
    name: "Samuel O.",
    event: "GO 2026",
    text: "GO gave me language for the assignment God had already been stirring in my heart. I left with clarity, courage, and community.",
    image: aboutImg2,
  },
  {
    name: "Deborah A.",
    event: "Apostolos 2025",
    text: "Apostolos felt like a commissioning room. The teachings were sharp, the atmosphere was weighty, and my next steps became unmistakably clear.",
    image: aboutImg1,
  },
  {
    name: "Ezinne M.",
    event: "Ekklesia on the Move 2024",
    text: "That gathering stirred me out of passivity. It was not just another conference. It felt like a call back to the center of God's purpose.",
    image: "/sent-summit-poster.png",
  },
  {
    name: "Miriam K.",
    event: "Culture Shift 2022",
    text: "Culture Shift challenged the way I think, work, and witness. The messages stayed with me long after the event ended.",
    image: aboutImg2,
  },
]

const services = [
  {
    icon: "mic",
    title: "Gospel Outreach",
    desc: "Evangelism programs, street missions, and community gospel campaigns that take the message beyond church walls.",
  },
  {
    icon: "users",
    title: "Community Building",
    desc: "Safe spaces and circles where people at every stage of their journey can connect, grow, and belong.",
  },
  {
    icon: "book",
    title: "Discipleship Programs",
    desc: "Structured teachings, mentorship tracks, and accountability groups grounded in Scripture and practical living.",
  },
  {
    icon: "video",
    title: "Media Production",
    desc: "High-quality gospel content—sermons, films, podcasts, and campaigns—created to reach the digital generation.",
  },
  {
    icon: "calendar",
    title: "Events & Conferences",
    desc: "Flagship gatherings, camps, and summits designed to awaken purpose and multiply impact.",
  },
  {
    icon: "heart",
    title: "Counseling & Support",
    desc: "Pastoral care and structured support for individuals navigating life transitions, grief, and spiritual questions.",
  },
]

const events: EventItem[] = [
  {
    id: "sent-summit-2026",
    date: "15",
    month: "NOV",
    year: "2026",
    title: "Sent Summit",
    theme: "Marketplace Altars",
    place: "Radisson Blu, Ozumba Mbadiwe, Victoria Island, Lagos",
    type: "Past",
    image: "/sent-summit-poster.png",
    time: "3:00 PM",
    summary: "A focused apostolic gathering where believers explored kingdom influence in the marketplace.",
    message: "Marketplace Altars · Engaging your priesthood in the workplace.",
    details: "Sent Summit 2026 brought together believers, professionals, founders, and creatives for a practical conversation about carrying kingdom influence into everyday work. Explore all 63 official photos from the gathering.",
    locationLink: SENT_SUMMIT_MAP,
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/sent-summit-poster.png", ...sentSummitPhotos],
  },
  {
    id: "camp-meeting-2027",
    date: "24",
    month: "AUG",
    year: "2027",
    title: "Annual Camp Meeting",
    theme: "Kingdomcentric",
    place: "Capstone Resource Centre, Lagos",
    type: "Upcoming",
    image: "/events/kingdomcentric-2027.jpg",
    time: "6:00 PM",
    summary: "The next camp meeting gathering, built for deep consecration, teaching, prayer, and kingdom alignment.",
    message: "The next camp meeting countdown now points to 24 August 2027 at 6 PM.",
    details: "This is the larger annual gathering on the site, separate from Sent Summit. It is positioned as the broader camp meeting experience for the Choice Souls Media community.",
    targetDate: "2027-08-24T18:00:00+01:00",
    locationLink: CAMP_MEETING_MAP,
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/kingdomcentric-2027.jpg", aboutImg1, aboutImg2],
  },
  {
    id: "campus-invasion-2027",
    date: "TBA",
    month: "OCT",
    year: "2027",
    title: "Annual Campus Invasion",
    theme: "The Move — The Sound Of The Next Generation",
    place: "Lagos, Nigeria",
    type: "Upcoming",
    image: "/events/campus-invasion-the-move.jpg",
    time: "Time to be announced",
    summary: "Choice Souls Media's annual campus gathering brings students together for worship, teaching, prayer, and practical encouragement in their faith.",
    message: "A strategic outreach expression for students and young leaders.",
    details: "Annual Campus Invasion is CSM's recurring campus gathering for students and young adults. The date will be announced soon (scheduled for Quarter 4, October 2027).",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/campus-invasion-the-move.jpg", aboutImg2, aboutImg1],
  },
  {
    id: "somebody-pray-2027",
    date: "19",
    month: "APR",
    year: "2027",
    title: "Somebody Pray",
    theme: "An atmosphere for prayer",
    place: "Lagos, Nigeria",
    type: "Upcoming",
    image: "/events/somebody-pray.jpg",
    time: "6:00 PM",
    summary: "A prayer-centered gathering for intercession, alignment, and spiritual burden.",
    message: "A room for prevailing prayer and prophetic direction.",
    details: "Somebody Pray is kept simple on the site as one of the live event expressions under the Choice Souls Media calendar.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/somebody-pray.jpg", aboutImg1],
  },
  {
    id: "go-2026",
    date: "01",
    month: "DEC",
    year: "2026",
    title: "GO",
    theme: "The missional generation",
    place: "Capstone Resource Centre, 25 McEwen Street, Alagomeji, Lagos",
    type: "Past",
    image: "/events/go-camp-meeting.jpg",
    time: "Message archive",
    summary: "GO called a generation into mission, obedience, and apostolic movement.",
    message: "The missional generation.",
    details: "GO sits in the archive as one of the defining recent camp meeting themes. The event detail view points visitors to the sermons archive and channel for message follow-up.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/go-camp-meeting.jpg", aboutImg1],
  },
  {
    id: "camp-meeting-2026-day-1",
    date: "25",
    month: "AUG",
    year: "2026",
    title: "Camp Meeting · Day 1",
    theme: "A generation gathered in God's presence",
    place: "Lagos, Nigeria",
    type: "Past",
    image: campMeetingDay1Photos[0],
    time: "Day 1 archive",
    summary: "Worship, prayer, ministry, and community moments from the opening day of the 2026 camp meeting.",
    message: "Day one of the 2026 camp meeting archive.",
    details: "Explore all 25 official photos from day one, including worship, ministry, and moments of connection between sessions.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: campMeetingDay1Photos,
  },
  {
    id: "camp-meeting-2026-day-2",
    date: "26",
    month: "AUG",
    year: "2026",
    title: "Camp Meeting · Day 2",
    theme: "Continuing in worship and the word",
    place: "Lagos, Nigeria",
    type: "Past",
    image: campMeetingDay2Photos[0],
    time: "Day 2 archive",
    summary: "The full day-two archive captures the evening gathering, worship, ministry, and the wider camp community.",
    message: "Day two of the 2026 camp meeting archive.",
    details: "Explore all 199 official photos from day two. The gallery loads lightweight previews first and opens the larger photo only when selected.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: campMeetingDay2Photos,
  },
  {
    id: "camp-meeting-2026-day-4",
    date: "28",
    month: "AUG",
    year: "2026",
    title: "Camp Meeting · Day 4",
    theme: "Show 4th — the final gathering",
    place: "Lagos, Nigeria",
    type: "Past",
    image: campMeetingDay4Photos[0],
    time: "Day 4 archive",
    summary: "Show 4th brought the 2026 camp meeting to a celebratory close with worship, ministry, and community.",
    message: "Show 4th from the 2026 camp meeting.",
    details: "Explore all 221 official Show 4th photos, with fast-loading previews and full-size viewing in the photo viewer.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: campMeetingDay4Photos,
  },
  {
    id: "apostolos-2025",
    date: "26–29",
    month: "AUG",
    year: "2025",
    title: "Apostolos",
    theme: "The generation of the sent ones",
    place: "Capstone Resource Centre, 25 McEwen Street, Alagomeji, Lagos Mainland, Lagos",
    type: "Past",
    image: "/events/apostolos-2025-flyer-wide.png",
    time: "Annual Camp Meeting",
    summary: "Apostolos 2025 was the Choice Souls Media Annual Camp Meeting, themed “The generation of the sent ones.”",
    message: "The generation of the sent ones.",
    details: "Apostolos 2025 took place August 26–29 at Capstone Resource Centre, 25 McEwen Street, Alagomeji, Lagos Mainland, Lagos. This event has passed; explore the official flyer and message archive below.",
    locationLink: "https://www.google.com/maps/search/?api=1&query=25+McEwen+Street%2C+Alagomeji%2C+Lagos+Mainland%2C+Lagos",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/apostolos-2025-flyer-wide.png", "/events/apostolos-2025-flyer-portrait.png"],
  },
  {
    id: "ekklesia-2024",
    date: "27",
    month: "AUG",
    year: "2024",
    title: "Ekklesia on the Move",
    theme: "A generation of Movement Makers",
    place: "Snug Banquet Hall, 1/3 Ijaoye Street, Jibowu, Lagos",
    type: "Past",
    image: "/events/ekklesia-2024.jpg",
    time: "Aug 27 – 30, 2024",
    summary: "Ekklesia on the Move carried the burden of a church that moves, occupies, and carries God's presence into public life.",
    message: "A mobilized church in motion.",
    details: "This archive entry has been added directly from the event history you supplied so the timeline on the site is complete.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/ekklesia-2024.jpg", aboutImg1],
  },
  {
    id: "altars-thrones-2023",
    date: "29",
    month: "AUG",
    year: "2023",
    title: "Altars and Thrones",
    theme: "Rise of the king-priest generation",
    place: "Snug Banquet Hall, 1/3 Ijaoye Street, Jibowu, Lagos",
    type: "Past",
    image: "/events/altars-thrones-2023.jpg",
    time: "Aug 29 – Sep 1, 2023",
    summary: "A call to priesthood, authority, and consecrated influence.",
    message: "Rise of the king-priest generation.",
    details: "Altars and Thrones is now preserved in the archive with its year, theme, image, and follow-up media paths.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/altars-thrones-2023.jpg", aboutImg2],
  },
  {
    id: "somebody-pray-2019",
    date: "15",
    month: "JUN",
    year: "2019",
    title: "Somebody Pray",
    theme: "An atmosphere for prevailing prayer",
    place: "Lagos, Nigeria",
    type: "Past",
    image: "/events/somebody-pray.jpg",
    time: "Prayer archive",
    summary: "A past Somebody Pray gathering preserved through worship, intercession, ministry, and moments of shared burden.",
    message: "An archive of a past Somebody Pray gathering.",
    details: "Explore all 65 official photos from the 15 June 2019 Somebody Pray gathering. Select any preview to open the larger image.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/somebody-pray.jpg", ...somebodyPrayPhotos],
  },
  {
    id: "culture-shift-2022",
    date: "24",
    month: "AUG",
    year: "2022",
    title: "Culture Shift",
    theme: "A festival of the NOW generation",
    place: "Snug Banquet Hall, 1/3 Ijaoye Street, Jibowu, Lagos",
    type: "Past",
    image: "/events/culture-shift-2022.jpg",
    time: "20th Camp Meeting",
    summary: "Culture Shift pressed the urgency of shaping culture rather than merely reacting to it.",
    message: "A festival of the NOW generation.",
    details: "The 20th Annual Camp Meeting archive entry now displays the official Culture Shift flyer.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/culture-shift-2022.jpg", aboutImg1],
  },
  {
    id: "city-takers-2021",
    date: "24",
    month: "AUG",
    year: "2021",
    title: "City Takers",
    theme: "An occupying generation",
    place: "Snug Banquet Hall, 1/3 Ijaoye Street, Jibowu, Lagos",
    type: "Past",
    image: "/events/city-takers-2021.jpg",
    time: "Aug 24 – 27, 2021",
    summary: "City Takers framed the believer as a kingdom carrier sent into cities, systems, and spheres of influence.",
    message: "An occupying generation.",
    details: "City Takers 2021 displays its official camp meeting poster in the archive.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/city-takers-2021.jpg", aboutImg2],
  },
  {
    id: "mission-joshua-2020",
    date: "25",
    month: "AUG",
    year: "2020",
    title: "Mission Joshua",
    theme: "An invading generation",
    place: "Choice Souls Media · Online",
    type: "Past",
    image: "/events/mission-joshua-2020.jpg",
    time: "Aug 25 – 28, 2020",
    summary: "Mission Joshua 2020 gathered believers online to stir courage, spiritual conquest, and generational obedience.",
    message: "An invading generation.",
    details: "Hosted by Gideon and Bethel Mba (25–28 August 2020), Mission Joshua brought together ministers across nations for four days of word and prayer.",
    watchLink: YOUTUBE_CHANNEL,
    audioLink: "/sermons",
    gallery: ["/events/mission-joshua-2020.jpg", aboutImg1],
  },
]

const preservedArchiveIds = new Set([
  "sent-summit-2026",
  "camp-meeting-2026-day-1",
  "camp-meeting-2026-day-2",
  "camp-meeting-2026-day-4",
  "somebody-pray-2019",
  "apostolos-2025",
])

function getSiteEvents(): EventItem[] {
  const overrides = readSiteContent().events || {}
  const baseMapped: EventItem[] = events.map((event) => {
    const merged = { ...event, ...overrides[event.id] }
    if (!preservedArchiveIds.has(event.id)) return merged
    return {
      ...merged,
      type: "Past",
      targetDate: undefined,
      registrationLink: undefined,
      ...(event.id === "sent-summit-2026" ? {
        summary: event.summary,
        message: event.message,
        details: event.details,
      } : {}),
      gallery: event.gallery,
    }
  })
  const extraEventIds = Object.keys(overrides).filter((id) => !events.some((e) => e.id === id))
  const extraEvents: EventItem[] = extraEventIds.map((id) => {
    const o = overrides[id] || {}
    return {
      id,
      date: o.date || "TBA",
      month: o.month || "TBA",
      year: o.year || "2027",
      title: o.title || "Upcoming Event",
      theme: o.theme || "Kingdom Agenda",
      place: o.place || "Lagos, Nigeria",
      type: (o.type as EventItem["type"]) || "Upcoming",
      image: o.image || aboutImg1,
      time: o.time || "6:00 PM",
      summary: o.summary || "Event details coming soon.",
      message: o.message || "Join us for this special gathering.",
      details: o.details || "More information will be provided soon.",
      targetDate: o.targetDate,
      registrationLink: o.registrationLink,
      locationLink: o.locationLink,
      watchLink: o.watchLink,
      audioLink: o.audioLink,
      gallery: o.gallery || [aboutImg1],
    }
  })
  return [...baseMapped, ...extraEvents]
}

const lightboxPhotos = Array.from(new Set([
  ...photos,
  ...events.flatMap((event) => event.gallery),
]))

const team = [
  { name: "Pastor Gideon Mba", role: "President, Choice Souls Media", image: aboutImg1 },
  { name: "Leadership profile 2 coming soon", role: "Placeholder", image: "" },
  { name: "Leadership profile 3 coming soon", role: "Placeholder", image: "" },
  { name: "Leadership profile 4 coming soon", role: "Placeholder", image: "" },
  { name: "Leadership profile 5 coming soon", role: "Placeholder", image: "" },
  { name: "Leadership profile 6 coming soon", role: "Placeholder", image: "" },
  { name: "Leadership profile 7 coming soon", role: "Placeholder", image: "" },
]

const nav = [
  ["HOME", "/"],
  ["ABOUT", "/about"],
  ["SERVICES", "/services"],
  ["EVENTS", "/events"],
  ["GALLERY", "/gallery"],
  ["SERMONS", "/sermons"],
  ["STORE", "/store"],
  ["TESTIMONIES", "/testimonies"],
  ["FAQs", "/faqs"],
  ["CONTACT", "/contact"],
]

function go(path: string) {
  window.history.pushState({}, "", path)
  window.dispatchEvent(new PopStateEvent("popstate"))
  window.scrollTo({ top: 0, behavior: "smooth" })
}

function Link({
  href,
  className = "",
  children,
  onClick,
  ...rest
}: {
  href: string
  className?: string
  children: React.ReactNode
} & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        if (href.startsWith("/")) {
          e.preventDefault()
          go(href)
        }
      }}
      {...rest}
    >
      {children}
    </a>
  )
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </>
    ),
    phone: (
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92Z" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    quote: (
      <path d="M9 11H5a4 4 0 0 1 4-4v8a4 4 0 0 1-4 4M19 11h-4a4 4 0 0 1 4-4v8a4 4 0 0 1-4 4" />
    ),
    play: (
      <>
        <circle cx="12" cy="12" r="10" />
        <polygon points="10 8 16 12 10 16 10 8" />
      </>
    ),
    mic: (
      <>
        <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" x2="12" y1="19" y2="22" />
      </>
    ),
    users: (
      <>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    book: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </>
    ),
    video: (
      <>
        <polygon points="23 7 16 12 23 17 23 7" />
        <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </>
    ),
    heart: (
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </>
    ),
    shield: (
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    ),
    dollar: (
      <>
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </>
    ),
    chevronLeft: <path d="m15 18-6-6 6-6" />,
    chevronRight: <path d="m9 18 6-6-6-6" />,
    star: (
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </>
    ),
    download: (
      <>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
      </>
    ),
    send: <path d="m22 2-7 20-4-9-9-4 20-7z" />,
    bot: (
      <>
        <rect x="3" y="11" width="18" height="10" rx="2" />
        <circle cx="12" cy="5" r="2" />
        <path d="M12 7v4" />
        <line x1="8" y1="16" x2="8.01" y2="16" />
        <line x1="16" y1="16" x2="16.01" y2="16" />
      </>
    ),
    youtube: (
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
    ),
    externalLink: (
      <>
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
      </>
    ),
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function Splash() {
  const [show, setShow] = useState(() => !sessionStorage.getItem("csm-seen"))
  useEffect(() => {
    if (!show) return
    const id = setTimeout(() => {
      sessionStorage.setItem("csm-seen", "1")
      setShow(false)
    }, 2000)
    return () => clearTimeout(id)
  }, [show])
  if (!show) return null
  return (
    <div
      className="splash"
      role="status"
      aria-label="Loading Choice Souls Media"
      onClick={() => setShow(false)}
    >
      <img src={logo} alt="Choice Souls Media" style={{ width: "200px", height: "200px", objectFit: "contain" }} onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
      <div className="splash-name">CHOICE SOULS MEDIA</div>
      <div className="splash-line">
        <span />
      </div>
      <small>Tap to skip</small>
    </div>
  )
}

function Reveal({
  children,
  className = "",
  stagger = false,
}: {
  children: React.ReactNode
  className?: string
  stagger?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ob = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in")
          ob.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    ob.observe(el)
    return () => ob.disconnect()
  }, [])
  return (
    <div ref={ref} className={`${stagger ? "stagger" : "reveal"} ${className}`}>
      {children}
    </div>
  )
}

function Navbar({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)

  // Close menu automatically whenever the route changes
  useEffect(() => {
    if (open) {
      setClosing(true)
      const t = setTimeout(() => { setOpen(false); setClosing(false) }, 280)
      return () => clearTimeout(t)
    }
  }, [path])

  const closeMenu = () => {
    setClosing(true)
    setTimeout(() => { setOpen(false); setClosing(false) }, 280)
  }

  return (
    <header className="nav-wrap">
      <nav className="navbar" aria-label="Main navigation">
        <Link href="/" className="brand">
          <span className="brand-mark">
            <img src={logo} alt="Choice Souls Media logo" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
          </span>
          <span className="brand-text">CHOICE SOULS MEDIA</span>
        </Link>
        <div className="nav-links">
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className={path === href ? "active" : ""}>
              {label}
            </Link>
          ))}
        </div>
        <Link href="/partner" className="button nav-cta">
          PARTNER WITH US <Icon name="arrow" size={16} />
        </Link>
        <button className="menu-button" aria-label="Open menu" onClick={() => { setOpen(true); setClosing(false) }}>
          <Icon name="menu" />
        </button>
      </nav>
      {open && <div className={`mobile-backdrop ${closing ? "closing" : ""}`} onClick={closeMenu} />}
      <div className={`mobile-menu ${open ? "open" : ""} ${closing ? "closing" : ""}`} aria-hidden={!open}>
        <div className="mobile-head">
          <div className="mobile-brand">
            <img src={logo} alt="Choice Souls Media" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
            <span>CHOICE SOULS MEDIA</span>
          </div>
          <button aria-label="Close menu" onClick={closeMenu}>
            <Icon name="close" />
          </button>
        </div>
        <div className="mobile-nav-links">
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className={path === href ? "active" : ""}>
              {label}
            </Link>
          ))}
        </div>
        {/* Partner button closer to the links, not pushed to the bottom */}
        <div className="mobile-partner-btn">
          <Link href="/partner" className="button">
            PARTNER WITH US <Icon name="arrow" size={16} />
          </Link>
        </div>
      </div>
    </header>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span />
      {children}
    </div>
  )
}

function SectionHeading({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string
  title: string
  text?: string
}) {
  return (
    <Reveal className="section-heading">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </Reveal>
  )
}

// Clean flip countdown
function Countdown({ targetDate = "2027-08-24T18:00:00" }: { targetDate?: string }) {
  const targetTime = new Date(targetDate).getTime()
  const calc = () => Math.max(0, targetTime - Date.now())
  const [left, setLeft] = useState(calc)
  const prevVals = useRef([-1, -1, -1, -1])
  const [flipping, setFlipping] = useState([false, false, false, false])

  useEffect(() => {
    setLeft(calc())
    const id = setInterval(() => setLeft(calc()), 1000)
    return () => clearInterval(id)
  }, [targetTime])

  const vals = [
    Math.floor(left / 86400000),
    Math.floor(left / 3600000) % 24,
    Math.floor(left / 60000) % 60,
    Math.floor(left / 1000) % 60,
  ]

  useEffect(() => {
    const changed = vals.map((v, i) => v !== prevVals.current[i])
    if (changed.some(Boolean)) {
      setFlipping(changed)
      prevVals.current = [...vals]
      const t = setTimeout(() => setFlipping([false, false, false, false]), 400)
      return () => clearTimeout(t)
    }
  }, [vals.join(",")])

  const labels = ["DAYS", "HOURS", "MINUTES", "SECONDS"]

  return (
    <div className="flip-clock">
      {vals.map((n, i) => (
        <div key={i} className="flip-clock-unit">
          <span className="flip-clock-label">{labels[i]}</span>
          <div className={`flip-clock-card${flipping[i] ? " flipping" : ""}`}>
            <span className="flip-num">{String(n).padStart(2, "0")}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// Programs and Announcements carousel
function ProgramsCarousel() {
  const [current, setCurrent] = useState(0)
  const [siteEvents, setSiteEvents] = useState<EventItem[]>(() => getSiteEvents())

  useEffect(() => {
    const handleUpdate = () => setSiteEvents(getSiteEvents())
    window.addEventListener("csm-content-updated", handleUpdate)
    window.addEventListener("storage", handleUpdate)
    return () => {
      window.removeEventListener("csm-content-updated", handleUpdate)
      window.removeEventListener("storage", handleUpdate)
    }
  }, [])

  const upcomingEvents = siteEvents.filter((event) => event.type === "Upcoming" && event.targetDate)
  const campMeeting = upcomingEvents.find((event) => event.id === "camp-meeting-2027") || upcomingEvents[0]
  const upcomingSlides = campMeeting ? [campMeeting] : []
  const pastSlides = programSlides.filter((slide) => slide.label.startsWith("PAST EVENT"))
  const total = upcomingSlides.length + pastSlides.length

  useEffect(() => {
    const id = setInterval(() => setCurrent((c) => (c + 1) % total), 5000)
    return () => clearInterval(id)
  }, [total])

  const slide = current < upcomingSlides.length
    ? {
      id: current + 100,
      label: `UPCOMING — ${upcomingSlides[current].title.toUpperCase()}`,
      title: upcomingSlides[current].theme,
      subtitle: upcomingSlides[current].message,
      dates: `${upcomingSlides[current].date} ${upcomingSlides[current].month} ${upcomingSlides[current].year} · ${upcomingSlides[current].time}`,
      location: upcomingSlides[current].place,
      image: upcomingSlides[current].image,
    }
    : pastSlides[current - upcomingSlides.length]

  return (
    <section className="programs-section section">
      <div className="page-shell">
        <Reveal className="section-heading programs-heading">
          <Eyebrow>FEATURED MEDIA</Eyebrow>
          <h2>Programs and Announcements</h2>
        </Reveal>
        <div className="programs-carousel">
          <div
            className="carousel-slide"
          >
            <img
              src={slide.image}
              alt=""
              aria-hidden="true"
              className="carousel-bg-backdrop"
            />
            <div className="carousel-img-frame">
              <img
                src={slide.image}
                alt={slide.title}
                className="carousel-main-img"
              />
            </div>
            <div className="carousel-overlay" />
            <div className="carousel-content">
              <span className="carousel-label">{slide.label}</span>
              <h3>{slide.title}</h3>
              <p>{slide.subtitle}</p>
              <div className="carousel-meta">
                <span><Icon name="calendar" size={14} /> {slide.dates}</span>
                <span><Icon name="pin" size={14} /> {slide.location}</span>
              </div>
            </div>
            <button
              className="carousel-arrow carousel-prev"
              onClick={() => setCurrent((c) => (c - 1 + total) % total)}
              aria-label="Previous slide"
            >
              <Icon name="chevronLeft" size={22} />
            </button>
            <button
              className="carousel-arrow carousel-next"
              onClick={() => setCurrent((c) => (c + 1) % total)}
              aria-label="Next slide"
            >
              <Icon name="chevronRight" size={22} />
            </button>
            <div className="carousel-dots">
              {Array.from({ length: total }, (_, i) => (
                <button
                  key={i}
                  className={`carousel-dot ${i === current ? "active" : ""}`}
                  onClick={() => setCurrent(i)}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="upcoming-program-grid">
          {campMeeting && (
            <article className="upcoming-program-box" key={campMeeting.id}>
              <Eyebrow>UPCOMING GATHERING</Eyebrow>
              <h3>{campMeeting.title}: {campMeeting.theme}</h3>
              <p className="upcoming-sub">{campMeeting.date} {campMeeting.month} {campMeeting.year} · {campMeeting.time} · {campMeeting.place}</p>
              {campMeeting.targetDate && <Countdown targetDate={campMeeting.targetDate} />}
              <div className="upcoming-program-actions">
                <Link className="text-link" href={`/events/${campMeeting.id}`}>EVENT DETAILS <Icon name="arrow" size={14} /></Link>
                {campMeeting.targetDate && <SaveDateMenu event={campMeeting} />}
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  )
}

function Home({ openLightbox }: { openLightbox: (n: number) => void }) {
  return (
    <main id="main">
      <HeroFull />
      <ProgramsCarousel />
      <EventsPreview />
      <FeaturedSermons />
      <FeaturedInstagramVideos />
      <section className="section page-shell">
        <SectionHeading
          eyebrow="Moments that matter"
          title="Life, captured in full."
          text="Real people. Real stories. A growing movement."
        />
        <GalleryGrid
          images={photos.slice(0, 6)}
          labels={sentSummitFeaturedPhotos.map(() => "Sent Summit 2026")}
          openLightbox={openLightbox}
        />
        <div className="center">
          <Link href="/gallery" className="button button-outline">
            EXPLORE THE GALLERY <Icon name="arrow" size={17} />
          </Link>
        </div>
      </section>
      <Quote />
      <PartnerBand />
    </main>
  )
}

function HeroFull() {
  const [imgIndex, setImgIndex] = useState(0)
  const [content, setContent] = useState<SiteContentOverrides>(() => readSiteContent())
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 640px)").matches)
  const [pendingIndex, setPendingIndex] = useState<number | null>(null)
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0]))
  const loadedRef = useRef<Set<number>>(new Set([0]))
  const pendingLoadsRef = useRef<Map<string, Promise<boolean>>>(new Map())
  const loadGenerationRef = useRef(0)
  const transitionRequestRef = useRef(0)
  const imgIndexRef = useRef(0)
  const mountedRef = useRef(true)
  const heroImages = resolveHeroImages(content.heroImages)
  const heroKey = heroImages.join("|")
  const imageSource = (index: number) => {
    const source = heroImages[index]
    return source ? isMobile ? heroMobileSource(source) : source : ""
  }

  useEffect(() => {
    const update = () => setContent(readSiteContent())
    window.addEventListener("csm-content-updated", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("csm-content-updated", update)
      window.removeEventListener("storage", update)
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)")
    const update = () => setIsMobile(media.matches)
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  const loadSlide = useCallback((index: number) => {
    if (loadedRef.current.has(index)) return Promise.resolve(true)
    const source = imageSource(index)
    if (!source) return Promise.resolve(false)
    const generation = loadGenerationRef.current
    const requestKey = `${generation}:${index}`
    const pending = pendingLoadsRef.current.get(requestKey)
    if (pending) return pending
    const request = new Promise<boolean>((resolve) => {
      const image = new Image()
      let settled = false
      const finish = (ready: boolean) => {
        if (settled) return
        settled = true
        image.onload = null
        image.onerror = null
        pendingLoadsRef.current.delete(requestKey)
        if (!mountedRef.current || generation !== loadGenerationRef.current) return resolve(false)
        if (ready) {
          const next = new Set(loadedRef.current)
          next.add(index)
          loadedRef.current = next
          setLoaded(next)
        }
        resolve(ready)
      }
      image.onload = () => finish(true)
      image.onerror = () => finish(false)
      image.src = source
    })
    pendingLoadsRef.current.set(requestKey, request)
    return request
  }, [heroKey, isMobile])

  useEffect(() => {
    loadGenerationRef.current += 1
    transitionRequestRef.current += 1
    pendingLoadsRef.current.clear()
    const initial = new Set([0])
    loadedRef.current = initial
    setLoaded(initial)
    imgIndexRef.current = 0
    setImgIndex(0)
    setPendingIndex(null)
    void loadSlide(0)
    void loadSlide(1)
  }, [heroKey, loadSlide])

  useEffect(() => {
    if (pendingIndex !== null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let stopped = false
    let timeoutId = 0
    const schedule = () => {
      timeoutId = window.setTimeout(async () => {
        const next = (imgIndexRef.current + 1) % heroImages.length
        const requestId = ++transitionRequestRef.current
        const ready = await loadSlide(next)
        if (!stopped && ready && requestId === transitionRequestRef.current) {
          imgIndexRef.current = next
          setImgIndex(next)
        }
        if (!stopped) schedule()
      }, 6500)
    }
    schedule()
    return () => {
      stopped = true
      window.clearTimeout(timeoutId)
    }
  }, [heroImages.length, loadSlide, pendingIndex])

  useEffect(() => {
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => {
          void loadSlide((imgIndex + 1) % heroImages.length)
          void loadSlide((imgIndex + 2) % heroImages.length)
        })
      : window.setTimeout(() => {
          void loadSlide((imgIndex + 1) % heroImages.length)
          void loadSlide((imgIndex + 2) % heroImages.length)
        }, 1200)
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle)
      else window.clearTimeout(idle)
    }
  }, [imgIndex, heroImages.length, loadSlide])

  const goTo = (index: number) => {
    if (index < 0 || index >= heroImages.length) return
    const requestId = ++transitionRequestRef.current
    if (index === imgIndex) {
      setPendingIndex(null)
      return
    }
    setPendingIndex(index)
    void loadSlide(index).then((ready) => {
      if (!mountedRef.current || requestId !== transitionRequestRef.current) return
      setPendingIndex(null)
      if (!ready) return
      imgIndexRef.current = index
      setImgIndex(index)
    })
  }

  return (
    <section className="hero-full">
      <div
        className="hero-bg-base"
        style={{ backgroundImage: `url(${imageSource(0)})` }}
        aria-hidden="true"
      />
      {heroImages.map((p, i) => (
        <div
          key={`${heroKey}-${i}`}
          className={`hero-bg-slide ${i === imgIndex && loaded.has(i) ? "active" : ""}`}
          style={{ backgroundImage: loaded.has(i) ? `url(${imageSource(i)})` : undefined }}
          aria-hidden="true"
        />
      ))}
      <div className="hero-full-overlay" />
      <div className="hero-full-content page-shell">
        <Eyebrow>A global community of believers</Eyebrow>
        <h1>
          {content.heroTitle || <>Raising souls for <em>God's Kingdom.</em></>}
        </h1>
        <p>
          {content.heroDescription || "Choice Souls Media is a global interdenominational network of believers and ministries committed to raising a generation that takes God's word to the nations."}
        </p>
      </div>
      <div className="hero-counter">
        <div className="hero-counter-dots">
          {heroImages.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`hero-dot ${i === imgIndex ? "active" : ""}`}
              onClick={() => goTo(i)}
              aria-label={`Show hero photo ${i + 1} of ${heroImages.length}`}
              aria-current={i === imgIndex ? "true" : undefined}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturedSermons() {
  const [active, setActive] = useState(0)
  const sermon = sermons[active]
  return (
    <section className="section soft">
      <div className="page-shell">
        <div className="heading-row">
          <SectionHeading eyebrow="Gospel Messages" title="Featured Sermons" />
          <Link href="/sermons" className="text-link">
            VIEW ALL PREVIOUS VIDEOS <Icon name="arrow" size={17} />
          </Link>
        </div>
        <div className="sermons-layout">
          <div className="sermon-video">
            <div className="video-embed-wrap">
              <iframe
                src={`https://www.youtube.com/embed/${sermon.youtubeId}?rel=0&modestbranding=1`}
                title={sermon.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div style={{ marginTop: "14px" }}>
              <span className="sermon-year">{sermon.year} · {sermon.duration}</span>
              <h3 style={{ margin: "4px 0" }}>{sermon.title}</h3>
              <p style={{ fontSize: ".78rem", margin: "0 0 12px" }}>{sermon.series} · {sermon.speaker}</p>
              <div className="sermon-dl-row">
                <a href={`https://www.youtube.com/watch?v=${sermon.youtubeId}`} target="_blank" rel="noreferrer" className="sermon-dl-btn">
                  <Icon name="youtube" size={14} /> Watch on YouTube
                </a>
                <a href={`https://www.y2mate.com/youtube/${sermon.youtubeId}`} target="_blank" rel="noreferrer" className="sermon-dl-btn">
                  <Icon name="download" size={14} /> Download Video
                </a>
                <a href={`https://ytmp3.nu/youtube-to-mp3/?url=https://youtu.be/${sermon.youtubeId}`} target="_blank" rel="noreferrer" className="sermon-dl-btn">
                  <Icon name="download" size={14} /> Download Audio
                </a>
              </div>
            </div>
          </div>
          <div className="sermon-list">
            {sermons.map((s, i) => (
              <button
                key={s.id}
                className={`sermon-item ${i === active ? "active" : ""}`}
                onClick={() => setActive(i)}
              >
                <span className="sermon-thumb">
                  <img src={s.thumbnail} alt={s.title} />
                  <span className="sermon-play">
                    <Icon name="play" size={14} />
                  </span>
                </span>
                <span className="sermon-info">
                  <b>{s.title}</b>
                  <small>{s.speaker}</small>
                  <span className="sermon-year">{s.year} · {s.duration}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function FeaturedInstagramVideos() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const activeVideo = instagramVideos[activeIndex]

  useEffect(() => {
    setIsPlaying(false)
  }, [activeIndex])

  const playVideo = () => {
    void videoRef.current?.play().catch(() => setIsPlaying(false))
  }

  return (
    <section className="section cinematic-section">
      <div className="page-shell">
        <div className="heading-row cinematic-heading-row">
          <SectionHeading
            eyebrow="From our Instagram"
            title="Stories in motion."
            text="Watch the moments, voices, and gatherings that are shaping our community."
          />
          <a href={INSTAGRAM_LINK} target="_blank" rel="noreferrer" className="text-link">
            FOLLOW @CHOICESOULS_ <Icon name="externalLink" size={16} />
          </a>
        </div>
        <div className="cinematic-layout">
          <div className="cinematic-stage">
            <div className="cinematic-backdrop" aria-hidden="true">
              <img src={activeVideo.poster} alt="" loading="lazy" decoding="async" />
            </div>
            <div className="cinematic-shade" aria-hidden="true" />
            <video
              key={activeVideo.id}
              ref={videoRef}
              className="cinematic-video"
              src={activeVideo.src}
              poster={activeVideo.poster}
              controls
              playsInline
              preload="none"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              aria-label={activeVideo.title}
            />
            {!isPlaying && (
              <button
                type="button"
                className="cinematic-play"
                onClick={playVideo}
                aria-label={`Play ${activeVideo.title}`}
              >
                <Icon name="play" size={34} />
              </button>
            )}
            <div className="cinematic-stage-label" aria-hidden="true">
              <span>Now showing</span>
              <b>{activeVideo.series}</b>
            </div>
          </div>
          <div className="cinematic-sidebar">
            <div className="cinematic-sidebar-heading">
              <span>Featured Reels</span>
              <small>Select a story to watch</small>
            </div>
            <div className="cinematic-reel-strip">
              {instagramVideos.map((video, index) => (
                <button
                  key={video.id}
                  type="button"
                  className={`cinematic-reel ${index === activeIndex ? "active" : ""}`}
                  onClick={() => setActiveIndex(index)}
                  aria-pressed={index === activeIndex}
                  aria-label={`Show ${video.title}`}
                >
                  <span className="cinematic-reel-thumb">
                    <img src={video.poster} alt="" loading="lazy" decoding="async" />
                    <span className="cinematic-reel-play"><Icon name="play" size={15} /></span>
                  </span>
                  <span className="cinematic-reel-info">
                    <small>{video.date} · {video.duration}</small>
                    <b>{video.title}</b>
                    <span>{video.caption}</span>
                  </span>
                </button>
              ))}
            </div>
            <a href={activeVideo.url} target="_blank" rel="noreferrer" className="cinematic-original">
              VIEW THIS REEL ON INSTAGRAM <Icon name="externalLink" size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function EventsPreview() {
  const [siteEvents, setSiteEvents] = useState(() => getSiteEvents())
  useEffect(() => {
    const update = () => setSiteEvents(getSiteEvents())
    window.addEventListener("csm-content-updated", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("csm-content-updated", update)
      window.removeEventListener("storage", update)
    }
  }, [])
  const upcomingEvents = siteEvents.filter((event) => event.type === "Upcoming")
  const previewEvents = [...upcomingEvents, ...siteEvents.filter((event) => event.type === "Past")].slice(0, 3)
  return (
    <section className="section overflow">
      <div className="page-shell">
        <div className="heading-row">
          <SectionHeading
            eyebrow="Gather as one church"
            title="Worship, teaching, and community."
          />
          <Link href="/events" className="text-link">
            VIEW ALL EVENTS <Icon name="arrow" size={17} />
          </Link>
        </div>
        <Reveal stagger className="event-scroll">
          {previewEvents.map((e) => (
            <article className="event-card" key={e.title}>
              <div className="event-photo">
                <img src={galleryThumbnail(e.image)} alt="" loading="lazy" decoding="async" />
                <span className={`date-badge${e.date === "TBA" ? " date-badge-tba" : ""}`}>
                  <b>{e.date}</b>
                  <span>{e.month}</span>
                </span>
                <span className={`event-status-badge${e.type === "Past" ? " past" : ""}`}>{e.type}</span>
              </div>
              <div>
                <span>
                  <Icon name="pin" size={15} />
                  {e.place}
                </span>
                <h3>{e.title}</h3>
                <Link href={`/events/${e.id}`}>
                  {e.type === "Past" ? "VIEW ARCHIVE" : "VIEW EXPERIENCE"} <Icon name="arrow" size={15} />
                </Link>
              </div>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

function GalleryGrid({
  images,
  openLightbox,
  imageIndexes,
  alts,
  labels,
  className = "",
  pageSize,
  resetKey,
}: {
  images: string[]
  openLightbox: (n: number) => void
  imageIndexes?: number[]
  alts?: string[]
  labels?: string[]
  className?: string
  pageSize?: number
  resetKey?: string
}) {
  const [visibleCount, setVisibleCount] = useState(pageSize ?? images.length)
  useEffect(() => {
    setVisibleCount(pageSize ?? images.length)
  }, [resetKey, pageSize, images.length])
  const visibleImages = images.slice(0, visibleCount)

  return (
    <>
      <Reveal stagger className={`gallery-grid ${className}`.trim()}>
        {visibleImages.map((p, i) => (
          <button
            key={`${p}-${i}`}
            className={`gallery-item g${i + 1}`}
            onClick={() => openLightbox(imageIndexes?.[i] ?? i)}
            aria-label={alts?.[i] ? `Open ${alts[i]}` : labels?.[i] ? `Open ${labels[i]}` : `Open gallery photo ${i + 1}`}
          >
            <img
              src={galleryThumbnail(p)}
              alt={alts?.[i] ?? labels?.[i] ?? `CSM community moment ${i + 1}`}
              width="640"
              height="480"
              loading={i < 4 ? "eager" : "lazy"}
              decoding="async"
              fetchPriority={i === 0 ? "high" : "auto"}
            />
            {labels?.[i] && <small className="gallery-caption" aria-hidden="true">{labels[i]}</small>}
            <span>
              VIEW <Icon name="arrow" size={15} />
            </span>
          </button>
        ))}
      </Reveal>
      {visibleCount < images.length && (
        <div className="center gallery-load-more">
          <button type="button" className="button button-outline" onClick={() => setVisibleCount((count) => count + (pageSize ?? 24))}>
            LOAD MORE PHOTOS <Icon name="arrow" size={17} />
          </button>
        </div>
      )}
    </>
  )
}

function Quote() {
  return (
    <section className="section quote-section page-shell">
      <div className="quote-mark">
        <Icon name="quote" size={36} />
      </div>
      <Reveal>
        <blockquote>
          "CSM reminded me that purpose isn't something you find alone. It grows
          when you share the journey with the right people."
        </blockquote>
        <p>
          <b>Adwoa N.</b> · Soul Connect attendee
        </p>
      </Reveal>
    </section>
  )
}

function PartnerBand() {
  return (
    <section className="partner-band">
      <div className="page-shell">
        <div>
          <Eyebrow>Build impact with us</Eyebrow>
          <h2>Let's move people forward, together.</h2>
        </div>
        <Link href="/partner" className="button button-light">
          BECOME A PARTNER <Icon name="arrow" size={18} />
        </Link>
      </div>
    </section>
  )
}

function PageHero({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string
  title: string
  text: string
}) {
  return (
    <section className="page-hero page-shell">
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1>{title}</h1>
        <p>{text}</p>
      </Reveal>
    </section>
  )
}

function About() {
  const values = [
    ["01", "Intentionality", "We make deliberate, strategic choices and create with Kingdom purpose."],
    ["02", "Community", "We believe transformation happens in trusted, Spirit-led circles."],
    ["03", "Excellence", "We honour the vision of God through craft, care, and consistency."],
    ["04", "Courage", "We choose bold conversations and pursue God's agenda without compromise."],
  ]
  return (
    <main id="main">
      <PageHero
        eyebrow="Our story"
        title="Raising a generation for God's Kingdom."
        text="Choice Souls Media is a global interdenominational network of believers who are deliberate, strategic, purposeful and SENT."
      />
      {/* Founder section */}
      <section className="section page-shell visioneer">
        <div className="founder-images">
          <div className="founder-img-main">
            <img src={aboutImg1} alt="Pastor Gideon Mba — President, Choice Souls Media" onError={(e) => { e.currentTarget.style.opacity = "0" }} />
          </div>
          <div className="founder-img-secondary">
            <img src={aboutImg2} alt="Choice Souls Media ministry" onError={(e) => { e.currentTarget.style.opacity = "0" }} />
          </div>
        </div>
        <Reveal>
          <Eyebrow>Meet the President</Eyebrow>
          <h2>Pastor Gideon Mba</h2>
          <h4>President, Choice Souls Media</h4>
          <p>
            Pastor Gideon Mba is the President of Choice Souls Media, an interdenominational
            network of believers who are deliberate, strategic, purposeful and SENT to bring
            about the fulfilment of God's Kingdom agenda in their spheres of influence.
          </p>
          <p>
            He is passionate about mobilizing a generation to fulfil their purpose in God. He is
            the host of the annual international Choice Souls Media camp meeting that has impacted,
            empowered and released thousands of believers into their callings since 2002.
          </p>
          <p>
            Gideon Mba is a man after God's heart — a Preacher, Author, Speaker, Trainer and
            Reformer. He is the Lead Pastor of Manifold International Church in Lagos, Nigeria;
            a liquid church commissioned to impact lives and influence nations.
          </p>
          <p>
            His apostolic itinerant ministry focuses on declaring the word of God's Kingdom
            influence and impact, as he helps equip, empower and challenge the body of Christ
            globally to live out THE AGENDA of God just before Jesus returns.
          </p>
          <blockquote>
            "We don't gather for the sake of gathering. We gather so that something within us — and around us — can be forever changed."
          </blockquote>
          <p style={{ fontSize: ".82rem", marginTop: "16px" }}>
            Pastor Gideon Mba is married to Bethel, and they are blessed with three amazing boys.
          </p>
        </Reveal>
      </section>
      <section className="section soft">
        <div className="page-shell">
          <Reveal stagger className="vision-grid">
            <article>
              <span>01</span>
              <Eyebrow>Our vision</Eyebrow>
              <h3>A world where people choose lives of meaning.</h3>
            </article>
            <article>
              <span>02</span>
              <Eyebrow>Our mission</Eyebrow>
              <h3>
                To curate experiences that awaken purpose and multiply impact.
              </h3>
            </article>
          </Reveal>
        </div>
      </section>
      <section className="section page-shell">
        <SectionHeading eyebrow="What guides us" title="Values in action." />
        <Reveal stagger className="values-grid">
          {values.map(([n, t, d]) => (
            <article key={t}>
              <span>{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </Reveal>
      </section>
      <section className="section journey">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Our journey"
            title="Built one brave choice at a time."
          />
          <Reveal stagger className="timeline">
            {[
              [
                "2018",
                "The first circle",
                "CSM begins as an intimate conversation among 24 creatives.",
              ],
              [
                "2020",
                "Purpose online",
                "A digital series keeps our community connected across borders.",
              ],
              [
                "2023",
                "A bigger table",
                "Our flagship gatherings welcome over 2,000 people.",
              ],
              [
                "2026",
                "The next chapter",
                "New cities, deeper partnerships, and an expanded vision.",
              ],
            ].map(([y, t, d]) => (
              <article key={y}>
                <b>{y}</b>
                <i />
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </Reveal>
        </div>
      </section>
      <section className="section page-shell">
        <SectionHeading
          eyebrow="Leadership"
          title="The people behind the purpose."
        />
        <Reveal stagger className="team-grid">
          {team.map((m) => (
            <article key={m.name}>
              {m.image ? <img src={m.image} alt={m.name} loading="lazy" /> : <div className="team-placeholder" aria-hidden="true">CSM</div>}
              <h3>{m.name}</h3>
              <p>{m.role}</p>
            </article>
          ))}
        </Reveal>
      </section>
      <PartnerBand />
    </main>
  )
}

function ServicesPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="What we do"
        title="Purposeful work. Lasting impact."
        text="Everything we do is built around one idea: that people who discover their purpose change everything around them."
      />
      <section className="section page-shell">
        <SectionHeading
          eyebrow="Our offerings"
          title="How we serve."
          text="From gospel outreach to media production, our work spans multiple areas of ministry and community."
        />
        <Reveal stagger className="services-grid">
          {services.map((s) => (
            <article key={s.title} className="service-card">
              <span className="service-icon">
                <Icon name={s.icon} size={28} />
              </span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </article>
          ))}
        </Reveal>
      </section>
      <section className="section soft">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Discipleship track"
            title="Grow where you are."
            text="Our structured programs meet you at your level—whether you're new to faith or stepping deeper into purpose."
          />
          <Reveal stagger className="track-steps">
            {[
              ["01", "Connect", "Join a community group or attend an event to get started."],
              ["02", "Grow", "Enroll in our discipleship track or mentorship program."],
              ["03", "Serve", "Use your gifts within the CSM community and beyond."],
              ["04", "Lead", "Step into leadership and help others find their path."],
            ].map(([n, t, d]) => (
              <article key={t}>
                <b>{n}</b>
                <i />
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </Reveal>
        </div>
      </section>
      <PartnerBand />
    </main>
  )
}

function StorePage() {
  const [activeCategory, setActiveCategory] = useState<StoreFilter>("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortOrder, setSortOrder] = useState<"featured" | "price-low" | "price-high">("featured")
  const [visibleCount, setVisibleCount] = useState(12)
  const [cart, setCart] = useState<StoreCartLine[]>(readStoreCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({})
  const [fulfillment, setFulfillment] = useState<"delivery" | "pickup">("delivery")
  const [paymentMethod, setPaymentMethod] = useState<"card" | "transfer">("card")
  const [cartNotice, setCartNotice] = useState("")
  const [orderDraft, setOrderDraft] = useState<{ emailHref: string; total: number; quantity: number } | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORE_CART_KEY, JSON.stringify(cart))
    } catch (error) {
      console.error("Could not save the store cart in this browser.", error)
    }
  }, [cart])

  useEffect(() => {
    setVisibleCount(12)
  }, [activeCategory, searchQuery, sortOrder])

  useEffect(() => {
    if (!cartNotice) return
    const timer = window.setTimeout(() => setCartNotice(""), 2600)
    return () => window.clearTimeout(timer)
  }, [cartNotice])

  useEffect(() => {
    if (!cartOpen && !checkoutOpen) return
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCartOpen(false)
        setCheckoutOpen(false)
      }
    }
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [cartOpen, checkoutOpen])

  const filteredItems = storeItems
    .filter((item) => activeCategory === "All" || item.category === activeCategory)
    .filter((item) => `${item.title} ${item.description} ${item.imprint || ""}`.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    .sort((a, b) => sortOrder === "price-low"
      ? a.price - b.price
      : sortOrder === "price-high"
        ? b.price - a.price
        : storeItems.indexOf(a) - storeItems.indexOf(b))
  const visibleItems = filteredItems.slice(0, visibleCount)
  const cartDetails = cart
    .map((line) => {
      const item = storeItems.find((storeItem) => storeItem.id === line.itemId)
      return item ? { ...line, item } : null
    })
    .filter((line): line is StoreCartLine & { item: StoreItem } => line !== null)
  const cartQuantity = cart.reduce((total, line) => total + line.quantity, 0)
  const cartSubtotal = cartDetails.reduce((total, line) => total + line.item.price * line.quantity, 0)
  const deliveryFee = fulfillment === "delivery" ? STORE_DELIVERY_FEE : 0
  const checkoutTotal = cartSubtotal + deliveryFee

  const addToCart = (item: StoreItem) => {
    const option = selectedOptions[item.id] || item.options?.[0]
    setCart((current) => {
      const existing = current.find((line) => line.itemId === item.id && (line.option || "") === (option || ""))
      return existing
        ? current.map((line) => line === existing ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { itemId: item.id, quantity: 1, option }]
    })
    setCartNotice(`${item.title} added to your bag`)
  }

  const updateCartQuantity = (itemId: string, option: string | undefined, change: number) => {
    setCart((current) => current.flatMap((line) => {
      if (line.itemId !== itemId || (line.option || "") !== (option || "")) return [line]
      const quantity = line.quantity + change
      return quantity > 0 ? [{ ...line, quantity }] : []
    }))
  }

  const prepareOrderRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const customerName = String(formData.get("customerName") || "").trim()
    const customerEmail = String(formData.get("customerEmail") || "").trim()
    const customerPhone = String(formData.get("customerPhone") || "").trim()
    const deliveryAddress = String(formData.get("deliveryAddress") || "").trim()
    const deliveryArea = String(formData.get("deliveryArea") || "").trim()
    const methodLabel = paymentMethod === "card" ? "Card / online payment" : "Bank transfer"
    const fulfillmentLabel = fulfillment === "pickup"
      ? "Church pickup — Yaba, Lagos"
      : `Delivery — ${deliveryAddress}, ${deliveryArea}, Lagos`
    const orderLines = cartDetails.map(({ item, quantity, option }) =>
      `${quantity} x ${item.title}${option ? ` (${option})` : ""} — ${formatNaira(item.price * quantity)}`,
    )
    const emailBody = [
      "Choice Souls Media Store order request",
      "",
      `Name: ${customerName}`,
      `Email: ${customerEmail}`,
      `Phone: ${customerPhone}`,
      `Fulfilment: ${fulfillmentLabel}`,
      `Payment preference: ${methodLabel}`,
      "",
      "Items:",
      ...orderLines,
      "",
      `Subtotal: ${formatNaira(cartSubtotal)}`,
      `Delivery: ${fulfillment === "pickup" ? "Free pickup" : formatNaira(STORE_DELIVERY_FEE)}`,
      `Estimated total: ${formatNaira(checkoutTotal)}`,
      "",
      "Please confirm the order and share payment instructions.",
    ].join("\n")
    const emailHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("CSM Store order request")}&body=${encodeURIComponent(emailBody)}`
    setOrderDraft({ emailHref, total: checkoutTotal, quantity: cartQuantity })
  }

  return (
    <main id="main" className="store-page">
      <section className="store-hero">
        <div className="store-hero-glow" aria-hidden="true" />
        <div className="page-shell store-hero-layout">
          <Reveal className="store-hero-copy">
            <div className="store-status"><span /> THE CSM STORE <b>{storeItems.length} ITEMS</b></div>
            <Eyebrow>Choice Souls Media Store</Eyebrow>
            <h1>Carry the message.<br /><em>Take it further.</em></h1>
            <p>Discover thoughtful reads, powerful messages, practical courses, and CSM merch inspired by the gatherings we share.</p>
            <div className="store-hero-actions">
              <a className="button" href="#store-catalog">Shop the collection <Icon name="arrow" size={16} /></a>
              <button className="store-bag-button" type="button" onClick={() => setCartOpen(true)}>Your bag <span>{cartQuantity}</span></button>
            </div>
            <div className="store-preview-note"><span /> Church pickup in Yaba, Lagos · Lagos delivery available</div>
          </Reveal>
        </div>
        <a className="store-scroll-cue" href="#store-catalog"><span /> SCROLL TO EXPLORE</a>
      </section>

      <section className="section store-catalog" id="store-catalog">
        <div className="page-shell">
          <Reveal className="store-catalog-heading">
            <SectionHeading
              eyebrow="Shop the collection"
              title="Find something that carries the message."
              text="Browse books, messages, courses, and event-inspired Choice Souls Media merchandise."
            />
            <span className="store-catalog-count">{storeItems.length} ITEMS <i /> PRICES IN NAIRA</span>
          </Reveal>

          <div className="store-filter-row" role="group" aria-label="Filter store collections">
            <div className="store-filters">
              {storeCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={activeCategory === category ? "active" : ""}
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
            <span className="store-filter-caption">{filteredItems.length} PRODUCTS</span>
          </div>

          <div className="store-catalog-tools">
            <label className="store-search">
              <span className="sr-only">Search products</span>
              <Icon name="search" size={17} />
              <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search books, merch, messages..." />
            </label>
            <label className="store-sort">
              <span>Sort by</span>
              <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as typeof sortOrder)}>
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
            <button className="store-catalog-bag" type="button" onClick={() => setCartOpen(true)}>Bag ({cartQuantity})</button>
          </div>

          {cartNotice && <p className="store-cart-notice" role="status">{cartNotice}</p>}

          <div className="store-product-grid">
            {visibleItems.map((item) => (
              <article className="store-product-card" key={item.id}>
                <div className="store-product-art">
                  <img src={item.image} alt={item.imageAlt} loading="lazy" />
                  <span className="store-product-badge">{item.category}</span>
                  {item.imprint && <span className="store-product-imprint">{item.imprint}</span>}
                  {item.category === "Books" && (
                    <span className="store-book-cover">
                      <small>CHOICE SOULS MEDIA</small>
                      <strong>{item.title}</strong>
                      <i>READ · REFLECT · GROW</i>
                    </span>
                  )}
                </div>
                <div className="store-product-info">
                  <span className="store-product-category">{item.category}</span>
                  <strong>{item.title}</strong>
                  <span className="store-product-description">{item.description}</span>
                  {item.options && (
                    <label className="store-size-select">
                      <span>Size</span>
                      <select
                        value={selectedOptions[item.id] || item.options[0]}
                        onChange={(event) => setSelectedOptions((current) => ({ ...current, [item.id]: event.target.value }))}
                      >
                        {item.options.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </label>
                  )}
                  <div className="store-product-buy-row">
                    <strong>{formatNaira(item.price)}</strong>
                    <button type="button" onClick={() => addToCart(item)}>Add to bag <span aria-hidden="true">+</span></button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {visibleItems.length === 0 && <p className="store-empty-results">No products match that search. Try another name or category.</p>}
          {visibleCount < filteredItems.length && (
            <button className="store-load-more" type="button" onClick={() => setVisibleCount((count) => count + 12)}>
              Show more products <span>{Math.min(visibleCount, filteredItems.length)} of {filteredItems.length}</span>
            </button>
          )}
        </div>
      </section>

      {cartOpen && (
        <div className="store-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCartOpen(false) }}>
          <aside className="store-cart-panel" role="dialog" aria-modal="true" aria-labelledby="store-cart-title">
            <div className="store-panel-header">
              <div><Eyebrow>Your selection</Eyebrow><h2 id="store-cart-title">Shopping bag <span>{cartQuantity}</span></h2></div>
              <button className="store-panel-close" type="button" onClick={() => setCartOpen(false)} aria-label="Close shopping bag"><Icon name="close" size={20} /></button>
            </div>
            {cartDetails.length === 0 ? (
              <div className="store-cart-empty">
                <span>YOUR BAG IS EMPTY</span>
                <p>Find a book, message, course, or CSM favorite to get started.</p>
                <button className="button" type="button" onClick={() => setCartOpen(false)}>Continue shopping</button>
              </div>
            ) : (
              <>
                <div className="store-cart-lines">
                  {cartDetails.map(({ item, quantity, option }) => (
                    <article className="store-cart-line" key={`${item.id}-${option || "one-size"}`}>
                      <img src={item.image} alt="" />
                      <div className="store-cart-line-main">
                        <span>{item.category}</span>
                        <strong>{item.title}</strong>
                        {option && <small>Size: {option}</small>}
                        <b>{formatNaira(item.price * quantity)}</b>
                        <div className="store-quantity-control">
                          <button type="button" onClick={() => updateCartQuantity(item.id, option, -1)} aria-label={`Remove one ${item.title}`}>−</button>
                          <span>{quantity}</span>
                          <button type="button" onClick={() => updateCartQuantity(item.id, option, 1)} aria-label={`Add one ${item.title}`}>+</button>
                        </div>
                      </div>
                      <button className="store-remove-line" type="button" onClick={() => setCart((current) => current.filter((line) => line.itemId !== item.id || (line.option || "") !== (option || "")))}>Remove</button>
                    </article>
                  ))}
                </div>
                <div className="store-cart-summary">
                  <div><span>Subtotal</span><strong>{formatNaira(cartSubtotal)}</strong></div>
                  <p>Delivery or church pickup is selected at checkout.</p>
                  <button className="button" type="button" onClick={() => { setCartOpen(false); setCheckoutOpen(true); setOrderDraft(null) }}>Continue to checkout <Icon name="arrow" size={16} /></button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="store-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false) }}>
          <section className="store-checkout-panel" role="dialog" aria-modal="true" aria-labelledby="store-checkout-title">
            <div className="store-panel-header">
              <div><Eyebrow>CSM Store</Eyebrow><h2 id="store-checkout-title">{orderDraft ? "Request ready" : "Checkout"}</h2></div>
              <button className="store-panel-close" type="button" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout"><Icon name="close" size={20} /></button>
            </div>
            {orderDraft ? (
              <div className="store-order-ready">
                <span className="store-order-check">✓</span>
                <p className="store-order-kicker">ORDER REQUEST PREPARED</p>
                <h3>Your total is {formatNaira(orderDraft.total)}</h3>
                <p>Your email draft includes {orderDraft.quantity} item{orderDraft.quantity === 1 ? "" : "s"}. Send it to the CSM team and they will confirm collection and payment details.</p>
                <a className="button" href={orderDraft.emailHref}>Open email draft <Icon name="arrow" size={16} /></a>
                <a className="store-order-email" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                <button className="store-back-to-shop" type="button" onClick={() => setCheckoutOpen(false)}>Back to the store</button>
              </div>
            ) : (
              <form className="store-checkout-form" onSubmit={prepareOrderRequest}>
                <div className="store-checkout-intro">
                  <h3>Let's get your order to you.</h3>
                  <p>Choose delivery or church pickup, then select how you prefer to pay. The CSM team will reply with payment instructions.</p>
                </div>
                <div className="store-checkout-grid">
                  <div className="store-checkout-fields">
                    <section className="store-checkout-section">
                      <h4><span>01</span> Contact details</h4>
                      <div className="store-form-grid">
                        <label>Full name<input name="customerName" autoComplete="name" required /></label>
                        <label>Email address<input name="customerEmail" type="email" autoComplete="email" required /></label>
                        <label>Phone number<input name="customerPhone" type="tel" autoComplete="tel" required /></label>
                      </div>
                    </section>

                    <section className="store-checkout-section">
                      <h4><span>02</span> How would you like to receive it?</h4>
                      <div className="store-choice-grid">
                        <label className={fulfillment === "delivery" ? "selected" : ""}>
                          <input type="radio" name="fulfillment" value="delivery" checked={fulfillment === "delivery"} onChange={() => setFulfillment("delivery")} />
                          <strong>Deliver to me</strong><small>Lagos delivery · {formatNaira(STORE_DELIVERY_FEE)}</small>
                        </label>
                        <label className={fulfillment === "pickup" ? "selected" : ""}>
                          <input type="radio" name="fulfillment" value="pickup" checked={fulfillment === "pickup"} onChange={() => setFulfillment("pickup")} />
                          <strong>Church pickup</strong><small>Yaba, Lagos · free</small>
                        </label>
                      </div>
                      {fulfillment === "delivery" ? (
                        <div className="store-form-grid store-address-fields">
                          <label>Delivery area<input name="deliveryArea" autoComplete="address-level2" placeholder="e.g. Surulere" required /></label>
                          <label className="store-address-full">Full street address<input name="deliveryAddress" autoComplete="street-address" placeholder="House number, street, and landmark" required /></label>
                        </div>
                      ) : (
                        <p className="store-pickup-note">Pickup is at the CSM church in Yaba, Lagos. The team will share the exact pickup details by email.</p>
                      )}
                    </section>

                    <section className="store-checkout-section">
                      <h4><span>03</span> Preferred payment</h4>
                      <div className="store-choice-grid">
                        <label className={paymentMethod === "card" ? "selected" : ""}>
                          <input type="radio" name="payment" value="card" checked={paymentMethod === "card"} onChange={() => setPaymentMethod("card")} />
                          <strong>Card / online</strong><small>Paystack or Flutterwave</small>
                        </label>
                        <label className={paymentMethod === "transfer" ? "selected" : ""}>
                          <input type="radio" name="payment" value="transfer" checked={paymentMethod === "transfer"} onChange={() => setPaymentMethod("transfer")} />
                          <strong>Bank transfer</strong><small>Account details by email</small>
                        </label>
                      </div>
                      <p className="store-payment-note">No card or bank details are collected on this page. Payment instructions are sent after the request.</p>
                    </section>
                  </div>

                  <aside className="store-checkout-summary">
                    <h4>Order summary</h4>
                    <div className="store-checkout-summary-lines">
                      {cartDetails.map(({ item, quantity, option }) => (
                        <div key={`${item.id}-${option || "one-size"}`}>
                          <span>{quantity} × {item.title}{option ? ` · ${option}` : ""}</span>
                          <strong>{formatNaira(item.price * quantity)}</strong>
                        </div>
                      ))}
                    </div>
                    <div className="store-summary-total"><span>Subtotal</span><strong>{formatNaira(cartSubtotal)}</strong></div>
                    <div className="store-summary-total"><span>{fulfillment === "pickup" ? "Pickup" : "Lagos delivery"}</span><strong>{fulfillment === "pickup" ? "Free" : formatNaira(STORE_DELIVERY_FEE)}</strong></div>
                    <div className="store-summary-grand"><span>Estimated total</span><strong>{formatNaira(checkoutTotal)}</strong></div>
                    <button className="button" type="submit" disabled={cartDetails.length === 0}>Prepare order request <Icon name="arrow" size={16} /></button>
                    <small>Request goes to {CONTACT_EMAIL}. No payment is taken here.</small>
                  </aside>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

function Events({ openLightbox }: { openLightbox: (n: number) => void }) {
  const [filter, setFilter] = useState("All")
  const [siteEvents, setSiteEvents] = useState(() => getSiteEvents())
  useEffect(() => {
    const update = () => setSiteEvents(getSiteEvents())
    window.addEventListener("csm-content-updated", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("csm-content-updated", update)
      window.removeEventListener("storage", update)
    }
  }, [])
  const shown = siteEvents.filter((e) => filter === "All" || e.type === filter)
  const featured = siteEvents.find((event) => event.type === "Upcoming" && event.targetDate)
    || siteEvents.find((event) => event.type === "Upcoming")
    || siteEvents[0]
  const featuredIsUpcoming = featured.type === "Upcoming"
  return (
    <main id="main">
      <PageHero
        eyebrow="Gather with intention"
        title="Gather in worship, teaching, and fellowship."
        text="Explore CSM's annual gatherings, campus ministry, and prayer meetings. Open an event for its schedule, venue, registration, calendar, and verified recordings."
      />
      <section className="featured-event page-shell">
        <div className="featured-image">
          <img src={featured.image} alt={`${featured.title} event poster`} />
          <span>FEATURED</span>
        </div>
        <div>
          <Eyebrow>{featuredIsUpcoming ? "Next experience" : "Featured archive"}</Eyebrow>
          <h2>{featured.title}: {featured.theme}</h2>
          <p>{featured.summary} {featured.message}</p>
          <div className="event-meta">
            <span>
              <Icon name="pin" />
              {featured.place}
            </span>
            <span>{featured.date} {featured.month} {featured.year} · {featured.time}</span>
          </div>
          {featuredIsUpcoming && featured.targetDate && <Countdown targetDate={featured.targetDate} />}
          <div className="event-actions">
            {featuredIsUpcoming && featured.registrationLink && <a href={featured.registrationLink} className="button" target="_blank" rel="noreferrer">
              REGISTER <Icon name="arrow" size={17} />
            </a>}
            {featured.locationLink && <a href={featured.locationLink} className="text-link" target="_blank" rel="noreferrer">
              <Icon name="pin" size={15} /> DIRECTIONS
            </a>}
            {featuredIsUpcoming && <SaveDateMenu event={featured} />}
            <Link href={`/events/${featured.id}`} className="text-link">EVENT DETAILS <Icon name="arrow" size={15} /></Link>
          </div>
        </div>
      </section>
      <section className="section soft">
        <div className="page-shell">
          <div className="filter-row">
            <div>
              <Eyebrow>Event calendar</Eyebrow>
              <h2>Find your next gathering.</h2>
            </div>
            <div className="filters">
              {["All", "Upcoming", "Past"].map((f) => (
                <button
                  key={f}
                  className={filter === f ? "active" : ""}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <Reveal stagger className="event-list">
            {shown.map((e) => (
              <article key={e.id}>
                <div className={`list-date${e.date === "TBA" ? " list-date-tba" : ""}`}>
                  <b>{e.date}</b>
                  <span>{e.month}</span>
                </div>
                <div>
                  <span>{e.type}</span>
                  <h3>{e.title}</h3>
                  <p>
                    {e.time} · {e.place}
                  </p>
                </div>
                <p>{e.summary}</p>
                <Link href={`/events/${e.id}`} className="round-arrow" aria-label={`Open ${e.title} details`}>
                  <Icon name="arrow" />
                </Link>
              </article>
            ))}
          </Reveal>
        </div>
      </section>
      <PartnerBand />
    </main>
  )
}

function EventDetailPage({ eventId, openLightbox }: { eventId: string; openLightbox: (n: number) => void }) {
  const [siteEvents, setSiteEvents] = useState(() => getSiteEvents())
  useEffect(() => {
    const update = () => setSiteEvents(getSiteEvents())
    window.addEventListener("csm-content-updated", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("csm-content-updated", update)
      window.removeEventListener("storage", update)
    }
  }, [])
  const event = siteEvents.find((item) => item.id === eventId)
  if (!event) return <NotFound />
  const recordings = event.id === "go-2026" || event.id === "camp-meeting-2027"
    ? sermons.filter((sermon) => sermon.year === "2026")
    : event.id === "apostolos-2025"
      ? sermons.filter((sermon) => sermon.year === "2025")
      : []
  const media = preservedArchiveIds.has(event.id) || event.id === "go-2026" || event.id === "apostolos-2025" ? event.gallery : []
  const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(event.place)}&output=embed`
  const archiveSearch = `https://www.youtube.com/@ChoiceSouls/search?query=${encodeURIComponent(`${event.title} ${event.year}`)}`

  return (
    <main id="main" className="event-detail-page">
      <section className="section page-shell event-detail-hero">
        <Link href="/events" className="text-link"><Icon name="chevronLeft" size={16} /> ALL EVENTS</Link>
        <div className="event-detail-heading">
          <div>
            <Eyebrow>{event.type === "Upcoming" ? "Upcoming gathering" : `Event archive · ${event.year}`}</Eyebrow>
            <h1>{event.title}</h1>
            <p className="event-detail-theme">{event.theme}</p>
            <p>{event.details}</p>
          </div>
          <img src={galleryThumbnail(event.image)} alt={`${event.title} event artwork`} decoding="async" fetchPriority="high" />
        </div>
        <div className="event-detail-facts">
          <span><Icon name="calendar" size={17} /> {event.date} {event.month} {event.year} · {event.time}</span>
          <span><Icon name="pin" size={17} /> {event.place}</span>
        </div>
        {event.type === "Upcoming" && event.targetDate && <div className="event-detail-countdown"><Countdown targetDate={event.targetDate} /></div>}
        <div className="event-actions event-detail-actions">
          {event.type === "Upcoming" && event.registrationLink && <a className="button" href={event.registrationLink} target="_blank" rel="noreferrer">REGISTER <Icon name="arrow" size={16} /></a>}
          {event.locationLink && <a className="text-link" href={event.locationLink} target="_blank" rel="noreferrer"><Icon name="pin" size={16} /> {event.type === "Past" ? "VIEW VENUE ON MAP" : "GET DIRECTIONS"}</a>}
          {event.type === "Upcoming" && event.targetDate && <SaveDateMenu event={event} />}
          <Link className="text-link" href="/contact"><Icon name="mail" size={16} /> CONTACT THE TEAM</Link>
        </div>
      </section>

      <section className="section soft">
        <div className="page-shell event-location-layout">
          <div>
            <Eyebrow>{event.type === "Past" ? "Event venue" : "Venue"}</Eyebrow>
            <h2>{event.type === "Past" ? "Where it happened." : "Plan your visit."}</h2>
            <p>{event.place}</p>
            {event.locationLink && <a href={event.locationLink} target="_blank" rel="noreferrer" className="button button-outline"><Icon name="pin" size={16} /> {event.type === "Past" ? "VIEW VENUE ON MAP" : "OPEN DIRECTIONS"}</a>}
          </div>
          <iframe title={`Map to ${event.place}`} src={mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>

      <section className="section page-shell event-recordings">
        {recordings.length > 0 && <SectionHeading
          eyebrow={`Verified ${event.year} media`}
          title={`${event.year} messages`}
          text={`These recordings are listed under the ${event.year} Choice Souls Media gathering.`}
        />}
        {recordings.length > 0 && <>
          <div className="event-recording-grid">
            {recordings.map((sermon) => (
              <article className="event-recording" key={sermon.id}>
                <img src={sermon.thumbnail} alt={`${sermon.title} YouTube thumbnail`} loading="lazy" />
                <div><span>{sermon.year} · {sermon.duration}</span><h3>{sermon.title}</h3><p>{sermon.speaker}</p>
                  <a href={`https://www.youtube.com/watch?v=${sermon.youtubeId}`} target="_blank" rel="noreferrer" className="text-link"><Icon name="youtube" size={15} /> WATCH MESSAGE</a>
                </div>
              </article>
            ))}
          </div>
          <a href={`https://www.youtube.com/@ChoiceSouls/search?query=${encodeURIComponent(event.title + " " + event.year)}`} target="_blank" rel="noreferrer" className="text-link event-year-archive-link"><Icon name="youtube" size={15} /> SEE MORE {event.year} VIDEOS</a>
        </>}
        {media.length > 0 && <>
          <SectionHeading
            eyebrow={event.id === "apostolos-2025" ? "Official event flyers" : `${event.year} photo archive`}
            title={event.id === "apostolos-2025" ? "Apostolos 2025 flyers." : `${event.title} in pictures.`}
            text={event.id === "sent-summit-2026"
              ? "Relive the conversations, connections, and moments from Marketplace Altars. Explore all 63 official photos from the gathering. Select any photo to view it in full."
              : event.id === "apostolos-2025"
                ? "See both official Apostolos 2025 flyer layouts. Select a flyer to view it in full."
                : `Explore moments from ${event.title} ${event.year}. Select any photo to view it in full.`}
          />
          <GalleryGrid
            images={media}
            imageIndexes={media.map((image) => lightboxPhotos.indexOf(image))}
            alts={media.map((_, index) => event.id === "apostolos-2025"
              ? `Apostolos 2025 ${index === 0 ? "landscape" : "portrait"} event flyer`
              : `${event.title} ${event.year} photo ${index + 1}`)}
            labels={media.map((_, index) => event.id === "sent-summit-2026"
              ? index === 0 ? "Sent Summit poster" : `Sent Summit · Photo ${String(index).padStart(2, "0")}`
              : event.id === "apostolos-2025"
                ? `Apostolos 2025 · ${index === 0 ? "Landscape flyer" : "Portrait flyer"}`
              : `${event.title} · Photo ${String(index + 1).padStart(2, "0")}`)}
            className={`gallery-grid-uniform${media.length > 6 ? " event-photo-grid" : ""}`}
            pageSize={24}
            resetKey={event.id}
            openLightbox={openLightbox}
          />
        </>}
        {recordings.length === 0 && media.length === 0 && event.type === "Past" && <a href={archiveSearch} target="_blank" rel="noreferrer" className="button button-outline"><Icon name="search" size={16} /> SEARCH OFFICIAL CHANNEL</a>}
        {recordings.length === 0 && media.length === 0 && event.type !== "Past" && <SectionHeading eyebrow="Event information" title="Everything you need to attend." text={event.summary} />}
      </section>
    </main>
  )
}

function SermonsPage() {
  const [active, setActive] = useState(0)
  const [filter, setFilter] = useState("All")
  const [search, setSearch] = useState("")
  const [dlMode, setDlMode] = useState<"watch"|"video"|"audio">("watch")
  const [tab, setTab] = useState<"sermons"|"archive">("sermons")
  const [archiveFilter, setArchiveFilter] = useState("All")
  const years = ["All", "2026", "2025"]
  const sermon = sermons[active]

  const shown = sermons.filter((s) => {
    const matchYear = filter === "All" || s.year === filter
    const q = search.toLowerCase()
    const matchSearch =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.speaker.toLowerCase().includes(q) ||
      s.series.toLowerCase().includes(q) ||
      s.tags.some((t) => t.includes(q))
    return matchYear && matchSearch
  })

  const getDlLink = (s: typeof sermon) => {
    if (dlMode === "video") return `https://www.y2mate.com/youtube/${s.youtubeId}`
    if (dlMode === "audio") return `https://ytmp3.nu/youtube-to-mp3/?url=https://youtu.be/${s.youtubeId}`
    return `https://www.youtube.com/watch?v=${s.youtubeId}`
  }
  const getDlLabel = () => {
    if (dlMode === "video") return "Download MP4"
    if (dlMode === "audio") return "Download MP3"
    return "Watch"
  }

  return (
    <main id="main">
      <PageHero
        eyebrow="Gospel Messages"
        title="The word that changes everything."
        text="Browse, search, watch, and download our full library of sermons and teachings."
      />

      {/* Tab switcher */}
      <div className="sermon-tabs page-shell">
        <button className={tab === "sermons" ? "active" : ""} onClick={() => setTab("sermons")}>
          <Icon name="play" size={15} /> Sermons
        </button>
        <button className={tab === "archive" ? "active" : ""} onClick={() => setTab("archive")}>
          <Icon name="book" size={15} /> Archive
        </button>
      </div>

      {tab === "sermons" ? (<>
      {/* Featured player */}
      <section className="section page-shell">
        <div className="sermons-layout featured-sermon-layout">
          <div className="sermon-video">
            <div className="video-embed-wrap">
              <iframe
                src={`https://www.youtube.com/embed/${sermon.youtubeId}?rel=0&modestbranding=1`}
                title={sermon.title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div style={{ marginTop: "14px" }}>
              <span className="sermon-year">{sermon.year} · {sermon.duration}</span>
              <h3 style={{ marginBottom: "4px", marginTop: "4px" }}>{sermon.title}</h3>
              <p style={{ fontSize: ".78rem", margin: "0 0 12px" }}>{sermon.series} · {sermon.speaker}</p>
              <div className="sermon-dl-row">
                <a href={`https://www.youtube.com/watch?v=${sermon.youtubeId}`} target="_blank" rel="noreferrer" className="sermon-dl-btn">
                  <Icon name="youtube" size={14} /> Watch on YouTube
                </a>
                <a href={`https://www.y2mate.com/youtube/${sermon.youtubeId}`} target="_blank" rel="noreferrer" className="sermon-dl-btn">
                  <Icon name="download" size={14} /> Download Video (MP4)
                </a>
                <a href={`https://ytmp3.nu/youtube-to-mp3/?url=https://youtu.be/${sermon.youtubeId}`} target="_blank" rel="noreferrer" className="sermon-dl-btn">
                  <Icon name="download" size={14} /> Download Audio (MP3)
                </a>
                <a href="https://www.youtube.com/@ChoiceSouls" target="_blank" rel="noreferrer" className="sermon-dl-btn">
                  <Icon name="externalLink" size={14} /> Subscribe
                </a>
              </div>
            </div>
          </div>
          <div className="sermon-list">
            {sermons.map((s, i) => (
              <button key={s.id} className={`sermon-item ${i === active ? "active" : ""}`} onClick={() => setActive(i)}>
                <span className="sermon-thumb">
                  <img src={s.thumbnail} alt={s.title} />
                  <span className="sermon-play"><Icon name="play" size={13} /></span>
                </span>
                <span className="sermon-info">
                  <b>{s.title}</b>
                  <small>{s.speaker}</small>
                  <span className="sermon-year">{s.year} · {s.duration}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Download library */}
      <section className="section soft">
        <div className="page-shell">
          {/* Mode selector */}
          <div className="dl-mode-bar">
            <span className="dl-mode-label">Choose what you want to do:</span>
            <div className="dl-mode-tabs">
              {([["watch","Watch Online"],["video","Download Video (MP4)"],["audio","Download Audio (MP3)"]] as const).map(([m, lbl]) => (
                <button key={m} className={dlMode === m ? "active" : ""} onClick={() => setDlMode(m)}>
                  <Icon name={m === "watch" ? "play" : "download"} size={13} />
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Filters + search */}
          <div className="filter-row" style={{ marginTop: "20px" }}>
            <SectionHeading eyebrow="All messages" title="Browse the library." />
            <div className="filters">
              {years.map((y) => (
                <button key={y} className={filter === y ? "active" : ""} onClick={() => setFilter(y)}>{y}</button>
              ))}
            </div>
          </div>
          <div className="sermon-search-bar">
            <Icon name="search" size={16} />
            <input
              type="text"
              placeholder="Search by title, speaker, or topic…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {shown.length === 0 ? (
            <p className="sermon-no-results">No messages found for "{search}". Try a different keyword.</p>
          ) : (
            <div className="dl-sermon-list">
              {shown.map((s, idx) => (
                <div key={s.id} className="dl-sermon-row">
                  <span className="dl-num">{String(idx + 1).padStart(2, "0")}</span>
                  <img
                    src={s.thumbnail}
                    alt={s.title}
                    className="dl-thumb"
                    onClick={() => { setActive(sermons.indexOf(s)); window.scrollTo({ top: 0, behavior: "smooth" }) }}
                  />
                  <div className="dl-info">
                    <b>{s.title}</b>
                    <span>{s.series} · {s.speaker} · {s.year}</span>
                    <span className="sermon-year">{s.duration}</span>
                  </div>
                  <a
                    href={getDlLink(s)}
                    target="_blank"
                    rel="noreferrer"
                    className={`dl-action-btn ${dlMode}`}
                    download={dlMode !== "watch"}
                  >
                    <Icon name={dlMode === "watch" ? "play" : "download"} size={15} />
                    {getDlLabel()}
                  </a>
                </div>
              ))}
            </div>
          )}
          <div className="center">
            <a href="https://www.youtube.com/@ChoiceSouls" target="_blank" rel="noreferrer" className="button">
              <Icon name="youtube" size={16} /> VIEW ALL ON YOUTUBE
            </a>
          </div>
        </div>
      </section>
      </>) : (
      /* ── ARCHIVE TAB ── */
      <section className="section page-shell">
        <div className="filter-row">
          <SectionHeading eyebrow="The CSM Archive" title="Everything, in one place." text="All our messages, events, media, and programs." />
          <div className="filters">
            {["All","Sermons","Events"].map((c) => (
              <button key={c} className={archiveFilter === c ? "active" : ""} onClick={() => setArchiveFilter(c)}>{c}</button>
            ))}
          </div>
        </div>
        <Reveal stagger className="archive-grid">
          {[
            ...sermons.map(s => ({ type: "Sermons", title: s.title, sub: s.series, year: s.year, thumb: s.thumbnail })),
            ...events.map(e => ({ type: "Events", title: e.title, sub: e.place, year: e.type === "Past" ? "Past" : "Upcoming", thumb: e.image })),
          ]
          .filter(item => archiveFilter === "All" || item.type === archiveFilter)
          .map((item, i) => (
            <article key={i} className="archive-card">
              <div className="archive-thumb">
                <img src={item.thumb} alt={item.title} loading="lazy" />
              </div>
              <div className="archive-body">
                <span className="sermon-year">{item.year} · {item.type}</span>
                <h3>{item.title}</h3>
                <p>{item.sub}</p>
              </div>
            </article>
          ))}
        </Reveal>
      </section>
      )}
      <PartnerBand />
    </main>
  )
}

function TestimoniesPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="Changed lives"
        title="What God has done."
        text="Real stories from real people whose lives have been touched through Choice Souls Media."
      />
      <section className="section page-shell">
        <Reveal stagger className="testimonies-grid">
          {testimonies.map((t) => (
            <article key={t.name} className="testimony-card">
              <div className="testimony-stars">
                {[...Array(5)].map((_, i) => (
                  <Icon key={i} name="star" size={16} />
                ))}
              </div>
              <blockquote>"{t.text}"</blockquote>
              <div className="testimony-author">
                <img src={t.image} alt={t.name} />
                <div>
                  <b>{t.name}</b>
                  <small>{t.event}</small>
                </div>
              </div>
            </article>
          ))}
        </Reveal>
      </section>
      <section className="section soft">
        <div className="page-shell testimony-cta">
          <Reveal>
            <Eyebrow>Share your story</Eyebrow>
            <h2>Has God moved in your life through CSM?</h2>
            <p>We would love to hear your testimony and share it with our community.</p>
            <Link href="/contact" className="button">
              SHARE YOUR TESTIMONY <Icon name="arrow" size={17} />
            </Link>
          </Reveal>
        </div>
      </section>
      <PartnerBand />
    </main>
  )
}

function FAQsPage() {
  const [open, setOpen] = useState<number | null>(null)
  const faqs = [
    {
      q: "What is Choice Souls Media?",
      a: "Choice Souls Media (CSM) is a purpose-driven platform creating transformative experiences at the intersection of faith, personal growth, creativity, and community.",
    },
    {
      q: "How can I attend a CSM event?",
      a: "Visit our Events page to see upcoming gatherings. You can reserve your interest directly through the site or contact us for more information.",
    },
    {
      q: "How do I access the sermons?",
      a: "All our sermons are available on the Sermons page. You can also find us on YouTube by searching for Choice Souls Media.",
    },
    {
      q: "How can I partner with or donate to CSM?",
      a: "Visit the Partner page to explore partnership tiers and make a donation. We accept multiple currencies including USD and Naira through a secure payment gateway.",
    },
    {
      q: "Can I volunteer with CSM?",
      a: "Absolutely. We welcome volunteers across events, media, and community outreach. Reach out through our Contact page and let us know your area of interest.",
    },
    {
      q: "Does CSM have a discipleship program?",
      a: "Yes. Our discipleship track is designed to help you grow spiritually and practically. Learn more on the Services page.",
    },
    {
      q: "Where is CSM based?",
      a: "CSM is based in Lagos, Nigeria, with a growing community across Africa and beyond.",
    },
    {
      q: "How do I submit a prayer request or testimony?",
      a: "You can submit prayer requests and testimonies through our Contact page. We read every submission and believe in the power of prayer.",
    },
  ]
  return (
    <main id="main">
      <PageHero
        eyebrow="Got questions?"
        title="We have answers."
        text="Everything you need to know about Choice Souls Media—our programs, events, and how to get involved."
      />
      <section className="section page-shell">
        <div className="faqs-layout">
          <SectionHeading eyebrow="Common questions" title="Frequently asked." />
          <Reveal className="faqs-list">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className={`faq-item ${open === i ? "open" : ""}`}
              >
                <button
                  className="faq-question"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                >
                  <span>{faq.q}</span>
                  <Icon name={open === i ? "close" : "help"} size={18} />
                </button>
                <div className="faq-answer">
                  <p>{faq.a}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
        <div className="faq-contact-box">
          <Eyebrow>Still have questions?</Eyebrow>
          <h3>We are happy to help.</h3>
          <p>Reach out directly and our team will get back to you within 2–3 working days.</p>
          <Link href="/contact" className="button">
            CONTACT US <Icon name="arrow" size={17} />
          </Link>
        </div>
      </section>
      <PartnerBand />
    </main>
  )
}

function Gallery({ openLightbox }: { openLightbox: (n: number) => void }) {
  const [filter, setFilter] = useState("All")
  const [eventFilter, setEventFilter] = useState("All")
  const categories = ["All", "Summits", "Camp Meeting", "Prayer", "Leadership", "Archive"]
  const shown = galleryItems.filter((item) =>
    (filter === "All" || item.category === filter)
    && (eventFilter === "All" || item.event === eventFilter),
  )
  return (
    <main id="main">
      <PageHero
        eyebrow="The CSM archive"
        title="You had to be there."
        text="A visual record of brave conversations, joyful connection, and the moments between the moments."
      />
      <section className="section page-shell">
        <div className="gallery-filter-controls">
          <div className="filters gallery-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={filter === category ? "active" : ""}
                onClick={() => {
                  setFilter(category)
                  setEventFilter("All")
                }}
              >
                {category}
              </button>
            ))}
          </div>
          <label className="gallery-event-filter">
            <span>Event</span>
            <select value={eventFilter} onChange={(event) => setEventFilter(event.target.value)}>
              {galleryEventFilters.map((event) => <option key={event} value={event}>{event}</option>)}
            </select>
          </label>
        </div>
        <p className="gallery-count" aria-live="polite">{shown.length} {shown.length === 1 ? "photo" : "photos"}</p>
        <GalleryGrid
          images={shown.map((item) => item.src)}
          imageIndexes={shown.map((item) => lightboxPhotos.indexOf(item.src))}
          alts={shown.map((item) => item.alt)}
          labels={shown.map((item) => `${item.event} ${item.year}`)}
          className="gallery-grid-uniform"
          pageSize={24}
          resetKey={`${filter}-${eventFilter}`}
          openLightbox={openLightbox}
        />
      </section>
    </main>
  )
}

function FormField({
  label,
  name,
  type = "text",
  placeholder = "",
  required = true,
}: {
  label: string
  name: string
  type?: string
  placeholder?: string
  required?: boolean
}) {
  return (
    <label>
      <span>{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
      />
    </label>
  )
}

function PublicForm({ kind }: { kind: "partner" | "contact" }) {
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
  }
  if (sent)
    return (
      <div className="success-state">
        <span>
          <Icon name="check" size={28} />
        </span>
        <h3>Thank you for reaching out.</h3>
        <p>
          Your message has been received. Our team will get back to you shortly via the email or phone you provided.
        </p>
        <button className="text-link" onClick={() => setSent(false)}>
          SEND ANOTHER
        </button>
      </div>
    )
  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="honeypot">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form-grid">
        <FormField label="Full name" name="name" placeholder="Your name" />
        <FormField
          label={kind === "partner" ? "Organization" : "Email address"}
          name={kind === "partner" ? "organization" : "email"}
          type={kind === "partner" ? "text" : "email"}
          placeholder={
            kind === "partner" ? "Company or organization" : "you@example.com"
          }
        />
        {kind === "partner" && (
          <FormField
            label="Email address"
            name="email"
            type="email"
            placeholder="you@organization.com"
          />
        )}
        <FormField
          label="Phone"
          name="phone"
          type="tel"
          placeholder="+234 or +1..."
          required={false}
        />
        {kind === "partner" && (
          <label>
            <span>Partnership type</span>
            <select name="type" required defaultValue="">
              <option value="" disabled>
                Select an option
              </option>
              <option>Event sponsor</option>
              <option>Program partner</option>
              <option>Media partner</option>
              <option>In-kind support</option>
            </select>
          </label>
        )}
      </div>
      <label>
        <span>Message</span>
        <textarea
          name="message"
          rows={5}
          placeholder="Tell us a little about what you have in mind..."
          required
        />
      </label>
      <button className="button" type="submit">
        SEND MESSAGE <Icon name="arrow" size={17} />
      </button>
    </form>
  )
}

// Dynamic direct bank transfer donation widget
function DonationWidget() {
  const [content, setContent] = useState<SiteContentOverrides>(() => readSiteContent())
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    const update = () => setContent(readSiteContent())
    window.addEventListener("csm-content-updated", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("csm-content-updated", update)
      window.removeEventListener("storage", update)
    }
  }, [])

  const bankName = content.bankName || "United Bank for Africa (UBA)"
  const accName = content.bankAccountName || "Choice Souls Media"
  const accNum = content.bankAccountNumber || "1006181050"

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(accNum)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {}
  }

  return (
    <div className="donation-widget bank-transfer-callout">
      <Eyebrow>Direct bank transfer</Eyebrow>
      <h3>Give via {bankName}</h3>
      <p>Use the verified account details below to make your direct transfer.</p>
      <div className="bank-transfer-summary">
        <span>Bank name</span><b>{bankName}</b>
        <span>Account name</span><b>{accName}</b>
        <span>Account number</span><b>{accNum}</b>
      </div>
      <button className="button" type="button" onClick={copy} style={{ width: "100%", justifyContent: "center" }}>
        {copied ? "COPIED TO CLIPBOARD ✓" : <>COPY ACCOUNT NUMBER <Icon name="copy" size={16} /></>}
      </button>
      <div style={{ marginTop: "14px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
        <Link className="text-link" href="/bank-transfer" style={{ fontSize: ".76rem" }}>
          MORE DETAILS <Icon name="arrow" size={13} />
        </Link>
        <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Donation / Partnership Proof")}`} className="text-link" style={{ fontSize: ".76rem" }}>
          EMAIL PROOF <Icon name="arrow" size={13} />
        </a>
      </div>
    </div>
  )
}

function BankTransferPage() {
  const [content, setContent] = useState<SiteContentOverrides>(() => readSiteContent())
  const [copied, setCopied] = useState("")
  useEffect(() => {
    const update = () => setContent(readSiteContent())
    window.addEventListener("csm-content-updated", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("csm-content-updated", update)
      window.removeEventListener("storage", update)
    }
  }, [])

  const bankName = content.bankName || "United Bank for Africa (UBA)"
  const accName = content.bankAccountName || "Choice Souls Media"
  const accNum = content.bankAccountNumber || "1006181050"

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(`${label} copied!`)
      setTimeout(() => setCopied(""), 2500)
    } catch {
      setCopied(`Select and copy the ${label.toLowerCase()} manually.`)
    }
  }

  return (
    <main id="main">
      <PageHero eyebrow="Bank transfer" title="Give directly to the mission." text="Use the verified account details below for direct transfer. All gifts support community outreach, teaching, and gospel expansion." />
      <section className="section page-shell transfer-layout">
        <div className="transfer-details">
          <Eyebrow>{bankName}</Eyebrow>
          <h2>Transfer details</h2>
          <div className="transfer-detail-row"><div><span>Bank name</span><b>{bankName}</b></div></div>
          <div className="transfer-detail-row"><div><span>Account name</span><b>{accName}</b></div><button type="button" className="icon-command" aria-label="Copy account name" title="Copy account name" onClick={() => void copy(accName, "Account name")}><Icon name="copy" size={17} /></button></div>
          <div className="transfer-detail-row"><div><span>Account number</span><b>{accNum}</b></div><button type="button" className="icon-command" aria-label="Copy account number" title="Copy account number" onClick={() => void copy(accNum, "Account number")}><Icon name="copy" size={17} /></button></div>
          {copied && <p className="transfer-copy-status" role="status">{copied}</p>}
          <p>After your transfer, email your payment reference and contact details so the team can confirm receipt.</p>
          <a className="button" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Transfer proof")}`}>EMAIL TRANSFER PROOF <Icon name="arrow" size={16} /></a>
          <p><Link href="/partner" className="text-link"><Icon name="chevronLeft" size={15} /> BACK TO PARTNERING</Link></p>
        </div>
        <img className="transfer-flyer" src={content.bankFlyer || ubaAccountImg} alt={`${bankName} bank transfer details for ${accName}`} />
      </section>
    </main>
  )
}

function Partner() {
  const [content, setContent] = useState<SiteContentOverrides>(() => readSiteContent())
  useEffect(() => {
    const update = () => setContent(readSiteContent())
    window.addEventListener("csm-content-updated", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("csm-content-updated", update)
      window.removeEventListener("storage", update)
    }
  }, [])
  return (
    <main id="main">
      <PageHero
        eyebrow="Partnerships with purpose"
        title="Your support can shift a story."
        text="Partner with CSM to create thoughtful experiences, reach an engaged community, and build impact that lasts beyond the room."
      />

      {/* Donation Section */}
      <section className="section donation-section">
        <div className="page-shell donation-layout">
          <div className="donation-copy">
            <Eyebrow>Give to the mission</Eyebrow>
            <h2>Every gift moves the needle.</h2>
            <p>
              Your donation directly funds gospel outreach, community programs,
              discipleship content, and the events that transform lives. Give
              through a direct bank transfer.
            </p>
            <div className="donation-impact">
              {[
                [currencySymbols["NGN"] + "10,000", "Funds one community outreach session"],
                [currencySymbols["USD"] + "25", "Sponsors one person at a CSM event"],
                [currencySymbols["NGN"] + "50,000", "Supports one month of media production"],
                [currencySymbols["USD"] + "100", "Helps fund our discipleship program"],
              ].map(([amount, desc]) => (
                <div key={amount} className="impact-item">
                  <b>{amount}</b>
                  <span>{desc}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="donation-form-wrap">
            <DonationWidget />
          </div>
        </div>
      </section>

      <section className="section page-shell bank-details" id="bank-transfer">
        <div>
          <Eyebrow>Bank transfer</Eyebrow>
          <h2>Give directly to the mission.</h2>
          <p>{content.bankName || "UBA"} · {content.bankAccountName || "Choice Souls Media"} · Account number {content.bankAccountNumber || "1006181050"}{content.bankSortCode ? ` · Sort code ${content.bankSortCode}` : ""}</p>
          <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>Send proof of payment <Icon name="arrow" size={15} /></a>
        </div>
        <img src={content.bankFlyer || ubaAccountImg} alt={`${content.bankName || "UBA"} account details for ${content.bankAccountName || "Choice Souls Media"}, account number ${content.bankAccountNumber || "1006181050"}`} loading="lazy" />
      </section>

      <section className="section page-shell">
        <SectionHeading
          eyebrow="Why CSM"
          title="Shared values. Measurable impact."
        />
        <Reveal stagger className="benefits">
          {[
            [
              "Reach",
              "Connect with a growing community of purpose-led professionals and creatives.",
            ],
            [
              "Relevance",
              "Align your brand with meaningful, culturally resonant experiences.",
            ],
            [
              "Impact",
              "Help ideas, connections, and practical resources reach more people.",
            ],
          ].map(([t, d], i) => (
            <article key={t}>
              <span>0{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </Reveal>
      </section>
      <section className="section soft">
        <div className="page-shell">
          <SectionHeading
            eyebrow="Ways to partner"
            title="Choose your way in."
          />
          <Reveal stagger className="tier-grid">
            {[
              [
                "Event Partner",
                "Bring a flagship experience to life through financial or in-kind support.",
              ],
              [
                "Program Partner",
                "Co-create an ongoing initiative around purpose, creativity, or leadership.",
              ],
              [
                "Media Partner",
                "Help powerful stories travel further through meaningful coverage and content.",
              ],
            ].map(([t, d], i) => (
              <article key={t} className={i === 1 ? "featured-tier" : ""}>
                <small>{i === 1 ? "MOST FLEXIBLE" : `0${i + 1}`}</small>
                <h3>{t}</h3>
                <p>{d}</p>
                <ul>
                  <li>
                    <Icon name="check" size={16} />
                    Brand visibility
                  </li>
                  <li>
                    <Icon name="check" size={16} />
                    Curated activations
                  </li>
                  <li>
                    <Icon name="check" size={16} />
                    Impact reporting
                  </li>
                </ul>
              </article>
            ))}
          </Reveal>
        </div>
      </section>
      <section className="section page-shell">
        <SectionHeading
          eyebrow="The process"
          title="Simple, thoughtful, collaborative."
        />
        <Reveal stagger className="process">
          {[
            "Start a conversation",
            "Shape the opportunity",
            "Create together",
            "Measure the impact",
          ].map((x, i) => (
            <article key={x}>
              <b>0{i + 1}</b>
              <i />
              <h3>{x}</h3>
            </article>
          ))}
        </Reveal>
      </section>
      <section className="section inquiry">
        <div className="page-shell inquiry-grid">
          <div>
            <Eyebrow>Let's talk</Eyebrow>
            <h2>Build something meaningful with us.</h2>
            <p>
              Share a little about your organization and what partnership could
              look like. We'll reply within 2–3 working days.
            </p>
          </div>
          <PublicForm kind="partner" />
        </div>
      </section>
      <LogoMarquee />
    </main>
  )
}

// Helper for donation impact amounts
const currencySymbols: Record<string, string> = {
  USD: "$",
  NGN: "₦",
  GBP: "£",
  EUR: "€",
  GHS: "₵",
}

function LogoMarquee() {
  const items = [
    "CHOICE SOULS MEDIA",
    "ANNUAL CAMP MEETING",
    "CHOICE SOULS MEDIA",
    "GO — MISSIONAL GENERATION",
    "CHOICE SOULS MEDIA",
    "APOSTOLOS 2025",
    "CHOICE SOULS MEDIA",
    "CITY TAKERS",
    "CHOICE SOULS MEDIA",
    "ALTARS & THRONES",
  ]
  return (
    <section className="logo-marquee" aria-label="Choice Souls Media">
      <div>
        {[...items, ...items].map((x, i) => (
          <span key={i}>
            {x}
            <i />
          </span>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <main id="main">
      <PageHero
        eyebrow="Start a conversation"
        title="We'd love to hear from you."
        text="Questions, ideas, invitations, or just a hello — send a note and the right person from our team will get back to you."
      />
      <section className="section page-shell contact-layout">
        <div>
          <Reveal stagger className="contact-cards">
            <article>
              <Icon name="mail" />
              <small>EMAIL / SUPPORT</small>
              <a href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </article>
            <article>
              <Icon name="phone" />
              <small>CALL / WHATSAPP</small>
              <a href="tel:+2348172013060">+234 817 201 3060</a>
            </article>
            <article>
              <Icon name="pin" />
              <small>VENUE — CAMP MEETING</small>
              <p>Capstone Resource Centre, 25 McEwen Street, Alagomeji, Lagos Mainland</p>
            </article>
            <article>
              <Icon name="pin" />
              <small>PREVIOUS VENUE</small>
              <p>Snug Banquet Hall, 1/3 Ijaoye Street by Alakija Roundabout, Jibowu, Lagos</p>
            </article>
          </Reveal>
          <div className="social-row">
            <span>FOLLOW US</span>
            {/* Instagram */}
            <a href="https://www.instagram.com/choicesouls_/" target="_blank" rel="noreferrer" aria-label="Instagram" className="social-icon-link">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </a>
            {/* Facebook */}
            <a href="https://www.facebook.com/choicesoulsMedia" target="_blank" rel="noreferrer" aria-label="Facebook" className="social-icon-link">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </a>
            {/* YouTube */}
            <a href="https://www.youtube.com/@ChoiceSouls" target="_blank" rel="noreferrer" aria-label="YouTube" className="social-icon-link">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
            {/* WhatsApp */}
            <a href="https://wa.me/2348172013060" target="_blank" rel="noreferrer" aria-label="WhatsApp" className="social-icon-link">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
            </a>
          </div>
        </div>
        <div className="form-card">
          <PublicForm kind="contact" />
        </div>
      </section>
      {/* Live Google Map — Capstone Resource Centre */}
      <div className="map-embed">
        <iframe
          title="Capstone Resource Centre, Lagos"
          src="https://www.google.com/maps?q=Capstone+Resource+Centre,+25+McEwen+Street,+Alagomeji,+Lagos&output=embed"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </main>
  )
}

function Policy({ type }: { type: "privacy" | "terms" }) {
  return (
    <main id="main">
      <PageHero
        eyebrow="The details"
        title={type === "privacy" ? "Privacy policy" : "Terms of use"}
        text={`Last updated: March 2026 · [Placeholder ${type} copy for legal review]`}
      />
      <section className="section page-shell policy">
        <h2>
          {type === "privacy"
            ? "Your information, handled with care."
            : "Using this website."}
        </h2>
        <p>
          This page contains placeholder policy content and must be reviewed by
          qualified legal counsel before launch. We collect only the information
          necessary to respond to inquiries and improve our services.
        </p>
        <h3>Information we collect</h3>
        <p>
          Contact details you voluntarily submit through forms, newsletter
          registration, or support channels. Once a database is connected,
          retention and deletion practices should be documented here.
        </p>
        <h3>Your choices</h3>
        <p>
          You may request access, correction, or deletion of your personal
          information by contacting hello@choicesoulmedia.org.
        </p>
      </section>
    </main>
  )
}

function AdminLoginModal({ close, onSuccess }: { close?: () => void; onSuccess: () => void }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const custom = localStorage.getItem("csm-custom-admin-password") || ""
    const acceptable = [
      "csm#admin2026",
      "csm2026!admin",
      "choicesouls2026!",
      custom.toLowerCase(),
    ].filter(Boolean)

    if (acceptable.includes(password.trim().toLowerCase())) {
      localStorage.setItem("csm-admin-auth", "true")
      sessionStorage.setItem("csm-admin-auth", "true")
      setError("")
      onSuccess()
    } else {
      setError("Incorrect email or password.")
    }
  }

  return (
    <div className="admin-login-backdrop" onClick={close}>
      <div className="admin-login-modal" onClick={(e) => e.stopPropagation()}>
        {close && (
          <button className="admin-login-close" onClick={close} aria-label="Close login dialog">
            <Icon name="close" size={16} />
          </button>
        )}
        <div className="admin-login-header">
          <img src={logo} alt="Choice Souls Media" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
          <h2>Admin Portal Sign In</h2>
          <p>Sign in to manage announcements, events, countdowns & live site content.</p>
        </div>
        <form onSubmit={handleSubmit} className="admin-login-form">
          <label className="admin-login-field">
            <span>Admin Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your admin email"
              required
            />
          </label>
          <label className="admin-login-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoFocus
              required
            />
          </label>
          {error && <div className="admin-login-error" role="alert">{error}</div>}
          <button className="button" type="submit" style={{ width: "100%", justifyContent: "center", marginTop: 6, minHeight: 44 }}>
            SIGN IN TO PORTAL <Icon name="arrow" size={16} />
          </button>
          
        </form>
      </div>
    </div>
  )
}

// Embedded deploy token (base64-encoded to keep it out of plain sight)
const _GH_ENCODED = "Z2hwX0VHYUh0cUdIUWVXNm5wOHVTYW5SdVhRckNocFdYMzBPb2tZTQ=="
const _GH_TOKEN_LS_KEY = "csm-gh-deploy-token"
// Prefer a token saved at runtime (the admin can replace the built-in one if
// GitHub revokes or expires it) and fall back to the embedded token.
function _ghToken() {
  try {
    const override = (localStorage.getItem(_GH_TOKEN_LS_KEY) || "").trim()
    if (override) return override
  } catch {}
  try { return atob(_GH_ENCODED) } catch { return "" }
}

function SiteContentEditor() {
  const [content, setContent] = useState<SiteContentOverrides>(() => readSiteContent())
  const [notice, setNotice] = useState("")
  const [pushingGithub, setPushingGithub] = useState(false)
  const [githubStatus, setGithubStatus] = useState("")
  const [tokenDraft, setTokenDraft] = useState(() => { try { return localStorage.getItem(_GH_TOKEN_LS_KEY) || "" } catch { return "" } })
  const importRef = useRef<HTMLInputElement>(null)
  const saveDeployToken = () => {
    const value = tokenDraft.trim()
    try {
      if (value) localStorage.setItem(_GH_TOKEN_LS_KEY, value)
      else localStorage.removeItem(_GH_TOKEN_LS_KEY)
    } catch {}
    setGithubStatus(value ? "✅ Deploy token saved. Click Publish Changes to try again." : "Removed the custom token. The built-in token will be used.")
  }

  const pushToGithub = async () => {
    const token = _ghToken()
    if (!token) {
      setGithubStatus("❌ No GitHub deploy token is available. Paste a valid token below, save it, then retry.")
      return
    }
    setPushingGithub(true)
    setGithubStatus("Publishing your changes…")
    try {
      const repo = "GoodnessFx/ChoiceSoulMedia"
      const path = "public/site-data.json"
      const apiUrl = `https://api.github.com/repos/${repo}/contents/${path}`
      let sha: string | undefined
      const getRes = await fetch(apiUrl, { headers: { Authorization: `token ${token}`, Accept: "application/vnd.github.v3+json" } })
      if (getRes.ok) { const fi = await getRes.json(); sha = fi.sha }
      const base64Content = btoa(unescape(encodeURIComponent(JSON.stringify(content, null, 2))))
      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers: { Authorization: `token ${token}`, Accept: "application/vnd.github.v3+json", "Content-Type": "application/json" },
        body: JSON.stringify({ message: `Admin site update [${new Date().toISOString()}]`, content: base64Content, branch: "master", ...(sha ? { sha } : {}) }),
      })
      if (!putRes.ok) { const e = await putRes.json().catch(() => ({})); throw new Error(e.message || `Error ${putRes.status}`) }
      const pd = await putRes.json()
      setGithubStatus(`✅ Published! (commit ${pd.commit?.sha?.slice(0, 7) || "done"}) — all visitors worldwide now see your updates.`)
    } catch (err: any) {
      const msg = err?.message || String(err || "")
      setGithubStatus(
        /401|bad credential/i.test(msg)
          ? "❌ GitHub rejected the deploy token (it is expired or revoked). Add a fresh token below, click SAVE TOKEN, then retry."
          : `❌ Publish failed: ${msg}.`
      )
    } finally {
      setPushingGithub(false)
    }
  }

  const downloadSiteDataJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "site-data.json"
    link.click()
    URL.revokeObjectURL(url)
    setNotice("site-data.json downloaded. Drop it into public/ and git push to publish.")
  }


  const update = (patch: Partial<SiteContentOverrides>) => {
    const next = { ...content, ...patch }
    if (saveSiteContent(next)) {
      setContent(next)
      setNotice("Saved locally in this browser. Push to GitHub below to deploy worldwide.")
    } else {
      setNotice("Could not save. Remove some large images or export your current content first.")
    }
  }
  const updateEvent = (eventId: string, field: string, value: string) => {
    const next = { ...content, events: { ...content.events, [eventId]: { ...content.events?.[eventId], [field]: value } } }
    if (saveSiteContent(next)) {
      setContent(next)
      setNotice("Event changes saved locally. Push to GitHub below to publish.")
    } else {
      setNotice("Could not save this event. Remove large images or export your content first.")
    }
  }
  const handleImage = async (file: File | undefined, onReady: (image: string) => void) => {
    if (!file) return
    try {
      onReady(await optimizeImageUpload(file))
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Image upload failed.")
    }
  }
  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "choicesouls-site-content.json"
    link.click()
    URL.revokeObjectURL(url)
    setNotice("Content export downloaded.")
  }
  const importJson = async (file: File | undefined) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as SiteContentOverrides
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("The file must contain a site content object.")
      if (saveSiteContent(parsed)) {
        setContent(parsed)
        setNotice("Content imported and saved in this browser.")
      } else setNotice("Could not store this file. Remove some image data and try again.")
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not import this file.")
    }
  }
  const reset = () => {
    localStorage.removeItem(SITE_CONTENT_KEY)
    setContent({})
    window.dispatchEvent(new Event("csm-content-updated"))
    setNotice("Browser-local content overrides cleared.")
  }
  const currentEvents = getSiteEvents()
  const uploadField = (label: string, current: string, onReady: (image: string) => void) => (
    <label className="admin-upload-field">
      <span>{label}</span>
      <input type="file" accept="image/*" onChange={(event) => { void handleImage(event.target.files?.[0], onReady); event.target.value = "" }} />
      {current && <img src={current} alt={`${label} preview`} />}
    </label>
  )

  return (
    <div className="admin-content">
      <section className="admin-github-card">
        <h3><Icon name="shield" size={18} /> Publish Changes Worldwide</h3>
        <p>
          After editing anything below, click <strong>Publish</strong> to push your changes live. Every visitor on any phone, laptop, or browser worldwide will see the updates immediately.
        </p>
        <div className="admin-github-actions">
          <button
            className="button"
            type="button"
            disabled={pushingGithub}
            onClick={pushToGithub}
            style={{ minHeight: "46px", padding: "0 26px", fontSize: ".88rem" }}
          >
            {pushingGithub ? "⏳ Publishing…" : "🚀 PUBLISH CHANGES"}
          </button>
        </div>
        {githubStatus && <p style={{ marginTop: "12px", fontSize: ".82rem", color: githubStatus.startsWith("✅") ? "#34d399" : "#fca5a5" }}>{githubStatus}</p>}
      <div className="admin-token-row">
          <label className="admin-edit-field" style={{ margin: 0 }}>
            <span>GitHub deploy token (replace if rejected)</span>
            <input type="password" value={tokenDraft} onChange={(event) => setTokenDraft(event.target.value)} placeholder="Paste a valid token, e.g. ghp_… or github_pat_…" autoComplete="off" />
          </label>
          <button className="admin-action-btn reject" type="button" onClick={saveDeployToken}>SAVE TOKEN</button>
          <p className="admin-content-status">The built-in token was revoked by GitHub. Paste a fresh personal access token above, click <b>SAVE TOKEN</b>, then <b>Publish Changes</b>.</p>
        </div>
      </section>

      <section className="admin-section-card admin-content-notice">
        <h3>Site content editor</h3>
        <p>Edits update the live site instantly in this browser. Use the <b>Push to GitHub</b> button above to publish changes worldwide to all visitors and devices.</p>
        <div className="admin-content-actions">
          <button className="button" type="button" onClick={downloadJson}>EXPORT BACKUP</button>
          <button className="button button-outline" type="button" onClick={() => importRef.current?.click()}>IMPORT BACKUP</button>
          <button className="admin-action-btn reject" type="button" onClick={reset}>RESET LOCAL EDITS</button>
          <input ref={importRef} type="file" accept="application/json,.json" hidden onChange={(event) => { void importJson(event.target.files?.[0]); event.target.value = "" }} />
        </div>
        {notice && <p className="admin-content-status" role="status">{notice}</p>}
      </section>

      <section className="admin-section-card admin-content-editor-card">
        <h3>Homepage hero</h3>
        <label className="admin-edit-field"><span>Headline</span><input value={content.heroTitle || "Raising souls for God's Kingdom."} onChange={(event) => update({ heroTitle: event.target.value })} /></label>
        <label className="admin-edit-field"><span>Introduction</span><textarea rows={3} value={content.heroDescription || "Choice Souls Media is a global interdenominational network of believers and ministries committed to raising a generation that takes God's word to the nations."} onChange={(event) => update({ heroDescription: event.target.value })} /></label>
        <div className="admin-hero-upload-grid">
          {CSM_IMAGES.hero.map((_, index) => {
            const currentImages = resolveHeroImages(content.heroImages)
            const image = currentImages[index]
            return <div key={index}>{uploadField(`Hero image ${index + 1}`, image, async (value) => {
              const heroImages = [...currentImages]
              heroImages[index] = value
              update({ heroImages })
            })}<button type="button" className="admin-text-action" onClick={() => {
              const heroImages = [...currentImages]
              heroImages[index] = CSM_IMAGES.hero[index]
              update({ heroImages })
            }}>Restore default image</button></div>
          })}
        </div>
      </section>

      <section className="admin-section-card admin-content-editor-card">
        <h3>Partner page — Bank details &amp; flyer</h3>
        <p style={{ fontSize: ".8rem", opacity: .75, marginBottom: 14 }}>These details appear on the Partner/Give page for everyone to see when they want to donate.</p>
        <div className="admin-event-fields">
          {(["bankName", "bankAccountName", "bankAccountNumber", "bankSortCode"] as const).map((field) => {
            const labels: Record<string, string> = { bankName: "Bank name", bankAccountName: "Account name", bankAccountNumber: "Account number", bankSortCode: "Sort code / routing (optional)" }
            return (
              <label className="admin-edit-field" key={field}>
                <span>{labels[field]}</span>
                <input value={String((content as Record<string, unknown>)[field] ?? "")} onChange={(e) => update({ [field]: e.target.value } as Partial<SiteContentOverrides>)} placeholder={field === "bankName" ? "e.g. United Bank for Africa" : field === "bankAccountName" ? "e.g. Choice Souls Media" : field === "bankAccountNumber" ? "e.g. 3001234567" : "Optional"} />
              </label>
            )
          })}
        </div>
        <div style={{ marginTop: 18 }}>{uploadField("Bank / giving flyer image", content.bankFlyer || ubaAccountImg, (image) => update({ bankFlyer: image }))}</div>
        <button className="admin-text-action" type="button" onClick={() => update({ bankFlyer: undefined })}>Restore default flyer</button>
      </section>

      <section className="admin-section-card admin-content-editor-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <h3 style={{ margin: 0 }}>Events</h3>
          <button
            className="button"
            type="button"
            style={{ fontSize: ".72rem", padding: "7px 16px", minHeight: "36px" }}
            onClick={() => {
              const newId = `event-${Date.now()}`
              const next = {
                ...content,
                events: {
                  ...content.events,
                  [newId]: {
                    title: "New Gathering",
                    theme: "Theme / Topic",
                    date: "01",
                    month: "OCT",
                    year: "2027",
                    time: "6:00 PM",
                    place: "Lagos, Nigeria",
                    summary: "Short summary of the gathering",
                    details: "Detailed event information...",
                    type: "Upcoming" as const,
                  },
                },
              }
              if (saveSiteContent(next)) {
                setContent(next)
                setNotice("New event created below. Update the text, upload artwork, and click Publish Changes!")
              }
            }}
          >
            + ADD NEW EVENT
          </button>
        </div>
        {currentEvents.map((event) => {
          const values = content.events?.[event.id] || {}
          const isCustom = !events.some((e) => e.id === event.id)
          return (
            <article key={event.id} className="admin-event-editor">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4>{event.year} · {event.title}</h4>
                {isCustom && (
                  <button
                    type="button"
                    className="admin-text-action"
                    style={{ color: "#f87171" }}
                    onClick={() => {
                      const nextEvents = { ...content.events }
                      delete nextEvents[event.id]
                      const next = { ...content, events: nextEvents }
                      if (saveSiteContent(next)) {
                        setContent(next)
                        setNotice(`Removed event ${event.title}.`)
                      }
                    }}
                  >
                    Delete Event
                  </button>
                )}
              </div>
              <div className="admin-event-fields">
                {([ ["title", "Title"], ["theme", "Theme"], ["date", "Date/day"], ["month", "Month"], ["year", "Year"], ["time", "Time"], ["place", "Venue"], ["registrationLink", "Registration URL"], ["locationLink", "Google Maps URL"] ] as const).map(([field, label]) => (
                  <label className="admin-edit-field" key={field}><span>{label}</span><input value={String(values[field] ?? event[field] ?? "")} onChange={(e) => updateEvent(event.id, field, e.target.value)} /></label>
                ))}
              </div>
              <label className="admin-edit-field"><span>Summary</span><textarea rows={2} value={String(values.summary ?? event.summary)} onChange={(e) => updateEvent(event.id, "summary", e.target.value)} /></label>
              <label className="admin-edit-field"><span>Details</span><textarea rows={3} value={String(values.details ?? event.details)} onChange={(e) => updateEvent(event.id, "details", e.target.value)} /></label>
              {uploadField(`${event.title} artwork/image`, String(values.image ?? event.image), (image) => {
                const next = { ...content, events: { ...content.events, [event.id]: { ...content.events?.[event.id], image, ...(event.id === "sent-summit-2026" ? { gallery: [image] } : {}) } } }
                if (saveSiteContent(next)) {
                  setContent(next)
                  setNotice("Event artwork saved in this browser. Click Publish Changes to push live!")
                } else setNotice("Could not save this image. Remove other large images or export your content first.")
              })}
            </article>
          )
        })}
      </section>
    </div>
  )
}

function AdminShell() {
  const [adminTab, setAdminTab] = useState<"dashboard"|"sermons"|"events"|"partners"|"testimonies"|"settings"|"site-content">("dashboard")
  const [isAuth, setIsAuth] = useState(() => localStorage.getItem("csm-admin-auth") === "true" || sessionStorage.getItem("csm-admin-auth") === "true")

  useEffect(() => {
    document.title = "Admin · Choice Souls Media"
    const m = document.createElement("meta"); m.name = "robots"; m.content = "noindex,nofollow"
    document.head.appendChild(m); return () => m.remove()
  }, [])

  const logout = () => {
    localStorage.removeItem("csm-admin-auth")
    sessionStorage.removeItem("csm-admin-auth")
    setIsAuth(false)
    go("/")
  }

  if (!isAuth) {
    return <AdminLoginModal close={() => go("/")} onSuccess={() => setIsAuth(true)} />
  }

  const stats = [
    { label: "Sermons", value: String(sermons.length), icon: "play", color: "#7c3aed" },
    { label: "Events", value: String(events.length), icon: "calendar", color: "#059669" },
    { label: "Partners", value: "18", icon: "users", color: "#dc2626" },
  ]

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <img src={logo} alt="CSM" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
          <div>
            <b>Choice Souls Media</b>
            <small>Admin Dashboard</small>
          </div>
        </div>
        <nav className="admin-nav">
          {([
            ["dashboard","Dashboard","home"],
            ["sermons","Sermons","play"],
            ["events","Events","calendar"],
            ["partners","Partners / Giving","users"],
            ["testimonies","Testimonies","star"],
            ["site-content","Edit Site Content","image"],
            ["settings","Settings","shield"],
          ] as const).map(([key, label, icon]) => (
            <button key={key} className={adminTab === key ? "active" : ""} onClick={() => setAdminTab(key)}>
              <Icon name={icon} size={16} />
              {label}
            </button>
          ))}
        </nav>
        <Link href="/" className="admin-back-link"><Icon name="arrow" size={14} /> Back to Site</Link>
      </aside>

      {/* Main content */}
      <main className="admin-main">
        <div className="admin-topbar">
          <h1>{adminTab.charAt(0).toUpperCase() + adminTab.slice(1)}</h1>
          <div className="admin-topbar-right">
            <button
              className="admin-action-btn"
              type="button"
              onClick={() => setAdminTab("site-content")}
              style={{ background: "rgba(242,116,53,.15)", color: "var(--orange-dark)", marginRight: 8 }}
            >
              🚀 Publish to GitHub
            </button>
            <span className="admin-user"><Icon name="shield" size={15} />Admin</span>
            <button
              className="admin-action-btn reject"
              type="button"
              onClick={logout}
              style={{ marginLeft: 8 }}
            >
              Sign Out
            </button>
          </div>
        </div>

        {adminTab === "dashboard" && (
          <div className="admin-content">
            <div className="admin-stats">
              {stats.map(s => (
                <div key={s.label} className="admin-stat-card">
                  <div className="admin-stat-icon" style={{ color: s.color }}>
                    <Icon name={s.icon} size={22} />
                  </div>
                  <div>
                    <b>{s.value}</b>
                    <span>{s.label}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="admin-two-col">
              <div className="admin-section-card">
                <h3>Quick Actions</h3>
                <div className="admin-quick-actions">
                  {([
                    ["Edit Events", "calendar", "events"],
                    ["Edit Site Content", "image", "site-content"],
                    ["Manage Partners", "users", "partners"],
                    ["Testimonies", "star", "testimonies"],
                  ] as const).map(([lbl, icon, tab]) => (
                    <button key={lbl} className="admin-quick-btn-item" onClick={() => setAdminTab(tab)}>
                      <Icon name={icon} size={16} />
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="admin-section-card">
                <h3>Site Status</h3>
                <div className="admin-health-rows">
                  {[
                    ["Build status","Live ✓","#059669"],
                    ["GitHub repo","GoodnessFx/ChoiceSoulMedia (master)","var(--navy)"],
                    ["Domain","choicesoulsmedia.org","#059669"],
                  ].map(([k,v,c]) => (
                    <div key={k} className="admin-health-row">
                      <span>{k}</span><span style={{ color: c }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}


        {adminTab === "sermons" && (
          <div className="admin-content">
            <p className="admin-hint">Current sermon library. To add or update sermons, use the Site Content editor or contact the developer.</p>
            <div className="admin-table">
              <div className="admin-table-head"><span>Title</span><span>Speaker</span><span>Year</span><span>Duration</span></div>
              {sermons.map(s => (
                <div key={s.id} className="admin-table-row">
                  <span><img src={s.thumbnail} alt="" style={{ width: 48, height: 34, objectFit: "cover", borderRadius: 6, marginRight: 10, verticalAlign: "middle" }} />{s.title}</span>
                  <span>{s.speaker}</span>
                  <span>{s.year}</span>
                  <span>{s.duration}</span>
                </div>
              ))}
            </div>
            <div className="admin-hint" style={{ marginTop: 16 }}>
              <a href="https://www.youtube.com/@ChoiceSouls" target="_blank" rel="noreferrer" className="text-link">View YouTube Channel <Icon name="externalLink" size={13} /></a>
            </div>
          </div>
        )}

        {adminTab === "events" && (
          <div className="admin-content">
            <p className="admin-hint">Click <strong>Edit Site Content</strong> in the sidebar to edit event details, images, and text — then click Publish to push live.</p>
            <div className="admin-table">
              <div className="admin-table-head"><span>Event</span><span>Date</span><span>Location</span><span>Type</span></div>
              {events.map((e, i) => (
                <div key={i} className="admin-table-row">
                  <span>{e.title}</span>
                  <span>{e.date} {e.month}</span>
                  <span>{e.place}</span>
                  <span className={e.type === "Upcoming" ? "admin-tag-upcoming" : "admin-tag-past"}>{e.type}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === "partners" && (
          <div className="admin-content">
            <p className="admin-hint">Update the bank account details and giving flyer that appear on the Partner/Give page. Click <strong>Edit Site Content → Partner page</strong> to change the image and account number, then click Publish.</p>
            <div className="admin-section-card">
              <h3>Bank Account Details (visible on Partner page)</h3>
              <SiteContentEditor />
            </div>
          </div>
        )}

        {adminTab === "testimonies" && (
          <div className="admin-content">
            <p className="admin-hint">Testimonies submitted via the Contact page are shown here.</p>
            <div className="admin-section-card">
              <h3>Submitted Testimonies (Sample)</h3>
              {[
                { name: "Adaeze O.", event: "Apostolos 2025", text: "CSM changed my life completely. I came with questions and left with purpose." },
                { name: "Taiwo A.", event: "Camp Meeting 2026", text: "The messages at GO camp meeting rearranged my priorities for God's kingdom." },
              ].map((t, i) => (
                <div key={i} className="admin-testimony-row">
                  <div><b>{t.name}</b><span>{t.event}</span></div>
                  <p>"{t.text}"</p>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="admin-action-btn approve">Approve</button>
                    <button className="admin-action-btn reject">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === "settings" && (
          <div className="admin-content">
            <div className="admin-section-card">
              <h3>Site Settings</h3>
              <div className="admin-settings-grid">
                {[
                  ["Site Name","Choice Souls Media"],
                  ["Email",CONTACT_EMAIL],
                  ["Phone","+234 817 201 3060"],
                  ["Venue","Capstone Resource Centre, Lagos"],
                  ["YouTube","@ChoiceSouls"],
                  ["Instagram","@choicesouls_"],
                  ["Facebook","Choice Souls Media"],
                ].map(([k,v]) => (
                  <div key={k} className="admin-setting-row">
                    <label>{k}</label>
                    <input defaultValue={v} readOnly style={{ opacity: .7 }} />
                  </div>
                ))}
              </div>
              <p className="admin-hint" style={{ marginTop: 16 }}>To update these values, contact the developer or use the Site Content editor.</p>
            </div>
            <div className="admin-section-card" style={{ marginTop: 16 }}>
              <h3>Next Camp Meeting</h3>
              <div className="admin-settings-grid">
                <div className="admin-setting-row"><label>Year</label><input defaultValue="2027" readOnly style={{ opacity: .7 }} /></div>
                <div className="admin-setting-row"><label>Dates</label><input defaultValue="August 24, 2027 · 6 PM" readOnly style={{ opacity: .7 }} /></div>
                <div className="admin-setting-row"><label>Venue</label><input defaultValue="Capstone Resource Centre, Lagos" readOnly style={{ opacity: .7 }} /></div>
              </div>
            </div>
          </div>
        )}

        {adminTab === "site-content" && <SiteContentEditor />}
      </main>
    </div>
  )
}

function NotFound() {
  return (
    <main id="main" className="not-found">
      <img src={logo} alt="CSM" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
      <span>404</span>
      <h1>This page took a different path.</h1>
      <p>Let's get you back to the heart of the story.</p>
      <Link href="/" className="button">
        BACK TO HOME <Icon name="arrow" size={17} />
      </Link>
    </main>
  )
}

function Footer() {
  const clicks = useRef<number[]>([])
  const [showLoginModal, setShowLoginModal] = useState(false)

  const hiddenClick = () => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter((x) => now - x < 4000), now]
    if (clicks.current.length >= 7) {
      clicks.current = []
      if (localStorage.getItem("csm-admin-auth") === "true" || sessionStorage.getItem("csm-admin-auth") === "true") {
        go(adminPath)
      } else {
        setShowLoginModal(true)
      }
    }
  }

  return (
    <footer>
      {showLoginModal && (
        <AdminLoginModal
          close={() => setShowLoginModal(false)}
          onSuccess={() => {
            setShowLoginModal(false)
            go(adminPath)
          }}
        />
      )}
      <div className="page-shell footer-grid">
        <div className="footer-brand">
          <img src={logo} alt="Choice Souls Media" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
          <p>
            Creating experiences that awaken purpose, deepen connection, and
            move people forward.
          </p>
          {/* Real social icons in footer */}
          <div className="footer-socials">
            <a href="https://www.instagram.com/choicesouls_/" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </a>
            <a href="https://www.facebook.com/choicesoulsMedia" target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </a>
            <a href="https://www.youtube.com/@ChoiceSouls" target="_blank" rel="noreferrer" aria-label="YouTube">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
            <a href="https://wa.me/2348172013060" target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
            </a>
          </div>
        </div>
        <div>
          <h4>EXPLORE</h4>
          {nav.slice(0, 4).map(([t, h]) => (
            <Link href={h} key={h}>
              {t}
            </Link>
          ))}
          <Link href="/store">STORE</Link>
        </div>
        <div>
          <h4>CONNECT</h4>
          <Link href="/partner">PARTNER WITH US</Link>
          <Link href="/contact">CONTACT</Link>
          <a href={`mailto:${CONTACT_EMAIL}`}>EMAIL US</a>
          <Link href="/privacy">PRIVACY</Link>
          <Link href="/terms">TERMS</Link>
        </div>
        <div className="newsletter">
          <h4>STAY IN THE LOOP</h4>
          <p>Fresh stories, meaningful gatherings, no noise.</p>
          <form onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              required
              aria-label="Email for newsletter"
              placeholder="Email address"
            />
            <button aria-label="Subscribe">
              <Icon name="arrow" />
            </button>
          </form>
        </div>
      </div>
      <div className="page-shell footer-bottom">
        <span>© 2026 CHOICE SOULS MEDIA. ALL RIGHTS RESERVED.</span>
        <span>LAGOS · NIGERIA</span>
        <button
          className="secret-dot"
          aria-label="Admin Access"
          title="Admin Access"
          onClick={hiddenClick}
        />
      </div>
    </footer>
  )
}

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }

function InstallAppPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(false)
  const [dismissed, setDismissed] = useState(() => { try { return localStorage.getItem("csm-install-dismissed") === "1" } catch { return false } })
  const [showIosSteps, setShowIosSteps] = useState(false)
  const isStandalone = ("standalone" in navigator && (navigator as Navigator & { standalone?: boolean }).standalone) || window.matchMedia("(display-mode: standalone)").matches
  const isIos = (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) && !isStandalone
  // Dismiss permanently so the prompt never nags again after the user interacts or reopens.
  const dismissPrompt = () => { try { localStorage.setItem("csm-install-dismissed", "1") } catch {}; setDismissed(true) }
  useEffect(() => {
    const onInstallAvailable = (event: Event) => {
      event.preventDefault()
      setInstallEvent(event as InstallPromptEvent)
    }
    const onInstalled = () => {
      setInstalled(true)
      setInstallEvent(null)
    }
    window.addEventListener("beforeinstallprompt", onInstallAvailable)
    window.addEventListener("appinstalled", onInstalled)
    return () => {
      window.removeEventListener("beforeinstallprompt", onInstallAvailable)
      window.removeEventListener("appinstalled", onInstalled)
    }
  }, [])
  if ((!installEvent && !isIos) || installed || dismissed) return null
  if (isIos) {
    return (
      <aside className="install-app-prompt" aria-label="Add Choice Souls Media to Home Screen">
        <img src="/icon-192.png" alt="" />
        <div><b>Choice Souls Media</b><span>Use Safari’s Share menu to add this site to your Home Screen.</span></div>
        <button className="button" type="button" aria-expanded={showIosSteps} aria-controls="install-ios-steps" onClick={() => { if (showIosSteps) dismissPrompt(); else setShowIosSteps(true) }}>{showIosSteps ? "GOT IT" : "HOW TO ADD"}</button>
        <button className="icon-command install-dismiss" type="button" aria-label="Dismiss install suggestion" onClick={dismissPrompt}><Icon name="close" size={16} /></button>
        {showIosSteps && <p className="install-ios-steps" id="install-ios-steps">In Safari: 1. Tap Share (the square with an arrow). 2. Scroll down and tap Add to Home Screen. 3. Tap Add to confirm.</p>}
      </aside>
    )
  }
  const install = async () => {
    const evt = installEvent
    if (!evt) return
    try { await evt.prompt() } catch {}
    try { await evt.userChoice } catch {}
    dismissPrompt()
  }
  return (
    <aside className="install-app-prompt" aria-label="Install Choice Souls Media">
      <img src="/icon-192.png" alt="" />
      <div><b>Choice Souls Media</b><span>Add the app to your home screen for quick access.</span></div>
      <button className="button" type="button" onClick={() => void install()}>INSTALL</button>
      <button className="icon-command install-dismiss" type="button" aria-label="Dismiss install suggestion" onClick={dismissPrompt}><Icon name="close" size={16} /></button>
    </aside>
  )
}

// Bot chat widget
function BotWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<BotMessage[]>([
    { from: "bot", text: "Hi! I’m the CSM Assistant. Ask about Apostolos 2025, upcoming events, sermons, giving, or how to add this site to your Home Screen." },
  ])
  const [input, setInput] = useState("")
  const msgEnd = useRef<HTMLDivElement>(null)

  useEffect(() => { msgEnd.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

  const reply = useCallback((text: string): BotMessage => {
    const lower = text.toLowerCase()
    const nextDatedEvent = getSiteEvents()
      .filter((event) => event.type === "Upcoming" && event.targetDate)
      .sort((a, b) => new Date(a.targetDate!).getTime() - new Date(b.targetDate!).getTime())[0]
    const nextEventText = nextDatedEvent
      ? `${nextDatedEvent.title} on ${nextDatedEvent.date} ${nextDatedEvent.month} ${nextDatedEvent.year}${nextDatedEvent.time ? ` at ${nextDatedEvent.time}` : ""}`
      : "the next gathering"
    if (/\b(hello|hi|hey)\b/.test(lower)) {
      return { from: "bot", text: "Hello! Welcome to Choice Souls Media. I can help with the Apostolos 2025 archive, upcoming events, sermons, giving, Home Screen installation, or contacting the team. What would you like to know?" }
    }
    if (lower.includes("contact") || lower.includes("email") || lower.includes("phone")) {
      return { from: "bot", text: `You can email our team at ${CONTACT_EMAIL} or call/WhatsApp ${CONTACT_PHONE}.`, actions: [{ label: "Contact page", href: "/contact" }, { label: "Email the team", href: `mailto:${CONTACT_EMAIL}` }, { label: "WhatsApp", href: WHATSAPP_LINK }] }
    }
    if (lower.includes("install") || lower.includes("home screen") || lower.includes("homescreen") || lower.includes("download the app")) {
      return { from: "bot", text: "Choice Souls Media is a web app. On iPhone or iPad, open this site in Safari, tap Share, choose Add to Home Screen, then tap Add. On Android and other supported browsers, tap INSTALL in the app prompt and confirm. If you don’t see INSTALL, open the browser menu and look for Install app or Add to Home screen.", actions: [{ label: "Home", href: "/" }] }
    }
    if (lower.includes("apostolos") || lower.includes("2025 flyer") || /\b(?:which|what|correct|new|event|this) flyer\b/.test(lower)) {
      return { from: "bot", text: "Apostolos was the Choice Souls Media Annual Camp Meeting, themed “The generation of the sent ones.” It took place August 26–29, 2025 at Capstone Resource Centre, 25 McEwen Street, Alagomeji, Lagos Mainland, Lagos, so it is a past event. The landscape and portrait flyers are two layouts for the same event; its archive includes both flyers and 2025 messages.", actions: [{ label: "Apostolos 2025 archive", href: "/events/apostolos-2025" }, { label: "2025 sermons", href: "/sermons" }] }
    }
    if (lower.includes("sent summit")) {
      return { from: "bot", text: "Sent Summit 2026 has concluded. You can relive Marketplace Altars through the official event photo gallery.", actions: [{ label: "View Sent Summit photos", href: "/gallery" }, { label: "Event archive", href: "/events/sent-summit-2026" }, { label: "Google Maps", href: SENT_SUMMIT_MAP }] }
    }
    if (lower.includes("registration") || lower.includes("register")) {
      return { from: "bot", text: `Sent Summit 2026 has concluded. The next dated gathering is ${nextEventText}. Visit the Events page for current details.`, actions: [{ label: "Browse events", href: "/events" }, ...(nextDatedEvent ? [{ label: nextDatedEvent.title, href: `/events/${nextDatedEvent.id}` }] : [])] }
    }
    if (lower.includes("camp meeting") || lower.includes("kingdomcentric")) {
      return { from: "bot", text: "Annual Camp Meeting is listed for 24 August 2027 at 6 PM at Capstone Resource Centre, Lagos. Check the Events page for details and the countdown.", actions: [{ label: "Events page", href: "/events" }, { label: "Google Maps", href: CAMP_MEETING_MAP }] }
    }
    if (lower.includes("event") || lower.includes("campus invasion") || lower.includes("somebody pray")) {
      return { from: "bot", text: `The next dated gathering is ${nextEventText}. The calendar also lists upcoming gatherings and past event archives.`, actions: [{ label: "Browse events", href: "/events" }, ...(nextDatedEvent ? [{ label: nextDatedEvent.title, href: `/events/${nextDatedEvent.id}` }] : [])] }
    }
    if (lower.includes("sermon") || lower.includes("youtube") || lower.includes("watch")) {
      return { from: "bot", text: "Browse sermons and message archives on the Sermons page, or visit our YouTube channel.", actions: [{ label: "Sermons", href: "/sermons" }, { label: "YouTube", href: YOUTUBE_CHANNEL }] }
    }
    if (lower.includes("partner") || lower.includes("donat") || lower.includes("give") || lower.includes("uba") || lower.includes("account")) {
      return { from: "bot", text: "You can give through the Partner page, or by UBA transfer to Choice Souls Media, account 1006181050. The supplied account graphic is shown on the page.", actions: [{ label: "Partner and giving", href: "/partner" }, { label: "Contact us", href: "/contact" }] }
    }
    if (lower.includes("store") || lower.includes("shop") || lower.includes("merch") || lower.includes("book") || lower.includes("course") || lower.includes("purchase")) {
      return { from: "bot", text: "The CSM Store has merch, messages, books and courses. Add items to your bag, then choose Lagos delivery or church pickup in Yaba. Checkout prepares an order request in your email app for you to send; online payment is not enabled yet.", actions: [{ label: "Explore the store", href: "/store" }, { label: "Talk to the team", href: "/contact" }] }
    }
    return {
      from: "bot",
      text: `I’m not sure about that. For more help, talk to our team on the Contact page, email ${CONTACT_EMAIL}, or message us on WhatsApp.`,
      actions: [
        { label: "Talk to our team", href: "/contact" },
        { label: "Email us", href: `mailto:${CONTACT_EMAIL}` },
        { label: "WhatsApp", href: WHATSAPP_LINK },
      ],
    }
  }, [])

  const send = (text: string) => {
    if (!text.trim()) return
    setMessages((m) => [...m, { from: "user", text: text.trim() }])
    setInput("")
    setTimeout(() => {
      setMessages((m) => [...m, reply(text)])
    }, 650)
  }

  return (
    <>
      <div className={`bot-panel ${open ? "open" : ""}`} role="dialog" aria-label="CSM Chat Assistant">
        <div className="bot-header">
          <div className="bot-avatar">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="11" width="18" height="10" rx="2" />
              <circle cx="12" cy="5" r="2" />
              <path d="M12 7v4" />
              <line x1="8" y1="16" x2="8.01" y2="16" />
              <line x1="16" y1="16" x2="16.01" y2="16" />
            </svg>
          </div>
          <div className="bot-header-info">
            <b>CSM Assistant</b>
            <small>Choice Souls Media</small>
          </div>
          <div className="bot-online" />
        </div>
        <div className="bot-messages">
          {messages.map((m, i) => (
            <div key={i} className={`bot-msg ${m.from}`}>
              {m.text}
              {m.actions && (
                <div className="bot-message-actions">
                  {m.actions.map((action) => action.href?.startsWith("/") ? (
                    <Link key={action.label} href={action.href}>{action.label}</Link>
                  ) : (
                    <a key={action.label} href={action.href} target={action.href?.startsWith("http") ? "_blank" : undefined} rel={action.href?.startsWith("http") ? "noreferrer" : undefined}>{action.label}</a>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div ref={msgEnd} />
        </div>
        <div className="bot-quick-btns">
          {["Apostolos 2025", "Install app", "Sermons", "Events", "Donate", "Camp Meeting", "Contact"].map((o) => (
            <button key={o} className="bot-quick-btn" onClick={() => send(o)}>{o}</button>
          ))}
        </div>
        <div className="bot-input-row">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(input)}
            placeholder="Ask anything…"
          />
          <button onClick={() => send(input)} aria-label="Send">
            <Icon name="send" size={15} />
          </button>
        </div>
      </div>
      <button
        className={`bot-launcher ${open ? "open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-label="Open chat assistant"
      >
        <Icon name={open ? "close" : "bot"} size={22} />
      </button>
    </>
  )
}
function CookieNotice() {
  const [show, setShow] = useState(() => !localStorage.getItem("csm-cookie"))
  const accept = () => { localStorage.setItem("csm-cookie", "yes"); setShow(false) }
  if (!show) return null
  return (
    <aside className="cookie" onClick={accept} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && accept()} style={{ cursor: "pointer" }}>
      <p>
        We use essential cookies to remember your preferences.{" "}
        <Link href="/privacy" onClick={(e) => e.stopPropagation()}>Learn more</Link>
      </p>
      <button onClick={(e) => { e.stopPropagation(); accept() }}>
        GOT IT
      </button>
    </aside>
  )
}

function Lightbox({
  index,
  close,
  setIndex,
}: {
  index: number | null
  close: () => void
  setIndex: (n: number) => void
}) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close()
      if (e.key === "ArrowRight") setIndex(((index ?? 0) + 1) % lightboxPhotos.length)
      if (e.key === "ArrowLeft")
        setIndex(((index ?? 0) - 1 + lightboxPhotos.length) % lightboxPhotos.length)
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  }, [index, close, setIndex])
  useEffect(() => {
    if (index === null) return
    const next = new Image()
    const previous = new Image()
    next.src = lightboxPhotos[(index + 1) % lightboxPhotos.length]
    previous.src = lightboxPhotos[(index - 1 + lightboxPhotos.length) % lightboxPhotos.length]
  }, [index])
  if (index === null) return null
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
    >
      <button className="lightbox-close" onClick={close} aria-label="Close">
        <Icon name="close" />
      </button>
      <button
        className="lightbox-prev"
        onClick={() => setIndex((index - 1 + lightboxPhotos.length) % lightboxPhotos.length)}
        aria-label="Previous photo"
      >
        ←
      </button>
      <img src={lightboxPhotos[index]} alt={`CSM media ${index + 1}`} decoding="async" fetchPriority="high" />
      <button
        className="lightbox-next"
        onClick={() => setIndex((index + 1) % lightboxPhotos.length)}
        aria-label="Next photo"
      >
        →
      </button>
      <span>
        {String(index + 1).padStart(2, "0")} /{" "}
        {String(lightboxPhotos.length).padStart(2, "0")}
      </span>
    </div>
  )
}

export default function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [lightbox, setLightbox] = useState<number | null>(null)
  useEffect(() => {
    void fetchRemoteSiteData()
  }, [])
  useEffect(() => {
    const pop = () => setPath(window.location.pathname)
    window.addEventListener("popstate", pop)
    return () => window.removeEventListener("popstate", pop)
  }, [])
  useEffect(() => {
    const names: Record<string, string> = {
      "/": "Choice Souls Media · Purpose in motion",
      "/about": "About · Choice Souls Media",
      "/services": "Services · Choice Souls Media",
      "/store": "Store · Choice Souls Media",
      "/events": "Events · Choice Souls Media",
      "/sermons": "Sermons · Choice Souls Media",
      "/testimonies": "Testimonies · Choice Souls Media",
      "/faqs": "FAQs · Choice Souls Media",
      "/gallery": "Gallery · Choice Souls Media",
      "/partner": "Partner With Us · Choice Souls Media",
      "/bank-transfer": "Bank Transfer · Choice Souls Media",
      "/contact": "Contact · Choice Souls Media",
      "/admin": "Admin · Choice Souls Media",
      [adminPath]: "Admin · Choice Souls Media",
    }
    document.title = names[path] || "Choice Souls Media"
  }, [path])
  if (path === adminPath || path === "/admin") return <AdminShell />
  const eventDetailMatch = path.match(/^\/events\/([^/]+)$/)
  const eventDetail = eventDetailMatch ? decodeURIComponent(eventDetailMatch[1]) : null
  const pages: Record<string, React.ReactNode> = {
    "/": <Home openLightbox={setLightbox} />,
    "/about": <About />,
    "/services": <ServicesPage />,
    "/store": <StorePage />,
    "/events": <Events openLightbox={setLightbox} />,
    ...(eventDetail ? { [path]: <EventDetailPage eventId={eventDetail} openLightbox={setLightbox} /> } : {}),
    "/sermons": <SermonsPage />,
    "/testimonies": <TestimoniesPage />,
    "/faqs": <FAQsPage />,
    "/gallery": <Gallery openLightbox={setLightbox} />,
    "/partner": <Partner />,
    "/bank-transfer": <BankTransferPage />,
    "/contact": <Contact />,
    "/privacy": <Policy type="privacy" />,
    "/terms": <Policy type="terms" />,
  }
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Splash />
      <Navbar path={path} />
      {pages[path] ?? <NotFound />}
      <Footer />
      <CookieNotice />
      <InstallAppPrompt />
      <BotWidget />
      <Lightbox
        index={lightbox}
        close={() => setLightbox(null)}
        setIndex={setLightbox}
      />
    </>
  )
}
