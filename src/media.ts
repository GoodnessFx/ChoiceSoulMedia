const mediaPhotos = (path: string, count: number) =>
  Array.from({ length: count }, (_, index) => `${path}/${String(index + 1).padStart(3, "0")}.webp`)

export const campMeetingDay1Photos = mediaPhotos("/media/camp-meeting-2026/day-1", 25)
export const campMeetingDay2Photos = mediaPhotos("/media/camp-meeting-2026/day-2", 199)
export const campMeetingDay4Photos = mediaPhotos("/media/camp-meeting-2026/day-4", 221)
export const somebodyPrayPhotos = mediaPhotos("/media/somebody-pray-2022", 65)
