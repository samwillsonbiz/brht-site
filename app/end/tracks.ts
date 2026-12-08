// Catalogue snapshot from the user-provided Sanryd playlist, 8 Dec 2026.
// Keep both versions of The Long Way Home; they are distinct Suno songs.
// Add or refresh entries here when the source playlist changes.
export const sourcePlaylist = "https://suno.com/s/WLP9xybvyKK5a8ps";
export const tracks = [
  {
    "title": "Not Too Late",
    "genre": "Progressive house",
    "duration": "3:51",
    "id": "9453ea81-9009-4be9-8992-e4102cfd8495"
  },
  {
    "title": "Skyline Dreamer (Remastered)",
    "genre": "EDM",
    "duration": "2:18",
    "id": "d6040303-c260-40e9-a47d-16aa33b6d657"
  },
  {
    "title": "Call On Me",
    "genre": "Bass house",
    "duration": "2:56",
    "id": "74612af1-3900-4551-9f89-7ed1286bbc31"
  },
  {
    "title": "The Wrong Time",
    "genre": "Melodic house",
    "duration": "3:57",
    "id": "f6bbf60f-8dcb-43e8-801d-65012346b847"
  },
  {
    "title": "Boss A",
    "genre": "Electro house",
    "duration": "2:52",
    "id": "a3616084-6871-4994-9b5c-478d9cf2d79c"
  },
  {
    "title": "Don't Go Just Yet",
    "genre": "Melodic house",
    "duration": "4:28",
    "id": "d0e93da2-5cf9-473a-94a4-87bbd14b0565"
  },
  {
    "title": "Where the Blacktop Ends",
    "genre": "Progressive house",
    "duration": "5:05",
    "id": "1d2532d2-2f14-4b17-80b5-f07e8947a515"
  },
  {
    "title": "Still Choosing You",
    "genre": "Bass house",
    "duration": "3:37",
    "id": "c7e264db-95ba-4cee-bcd9-21962bc5f6e7"
  },
  {
    "title": "Stay a Little While",
    "genre": "Chill house",
    "duration": "3:26",
    "id": "42ff3633-ddd1-4382-9b2c-0ae796b37063"
  },
  {
    "title": "Mayor of Noise 1",
    "genre": "Electro house",
    "duration": "3:35",
    "id": "cca4c107-b2a8-4d35-83d7-a6bb28ca217f"
  },
  {
    "title": "Say Less Mean More",
    "genre": "Dubstep",
    "duration": "3:57",
    "id": "9314e3c7-3f94-4bf9-b259-96556e9096c8"
  },
  {
    "title": "Good Days Get Me Too",
    "genre": "Pop",
    "duration": "2:08",
    "id": "ba4ff93d-947b-471e-92a2-365d02f38a67"
  },
  {
    "title": "You Look Better On Read",
    "genre": "Club house",
    "duration": "2:48",
    "id": "f8a46e1c-4f2e-446a-8451-c4221957bae9"
  },
  {
    "title": "The Long Way Home",
    "genre": "Indie pop",
    "duration": "3:26",
    "id": "522552ea-e427-413c-ab08-862f5082c263"
  },
  {
    "title": "The Long Way Home",
    "genre": "Indie pop",
    "duration": "3:17",
    "id": "89240d97-be0b-404a-ab12-9ba5a3e80f02"
  },
  {
    "title": "Nothing's Wrong",
    "genre": "Indie pop",
    "duration": "4:22",
    "id": "24318e0d-e603-4f85-9923-29542d7566d0"
  },
  {
    "title": "Somebody's Kid Too",
    "genre": "Indie pop",
    "duration": "3:19",
    "id": "9d2367bc-5060-40bd-b0e3-25f42b1d57ca"
  },
  {
    "title": "All of the Years",
    "genre": "Indie pop",
    "duration": "3:39",
    "id": "456e2455-af63-4fe3-8be5-7c1cacc08860"
  }
] as const;
export type EndTrack = (typeof tracks)[number];
export const totalSeconds = 3781;
