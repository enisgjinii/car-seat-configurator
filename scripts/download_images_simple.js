const fs = require("fs")
const https = require("https")
const path = require("path")
const os = require("os")

const DOWNLOADS_DIR = path.join(os.homedir(), "Downloads", "otomid-images")
const JSON_OUTPUT = path.join(os.homedir(), "Downloads", "otomid-data.json")

if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true })
}

console.log("Downloading to:", DOWNLOADS_DIR)

const knownImages = [
  "https://otomid.com/upload/koltuk-kapak-resim-gz1iq-keee9-rwf5m-kopgv-g9bze.png",
  "https://otomid.com/upload/koltuk-kapak-resim-qv3i7-1dhej-7qi5z-1mtg4-q7dzo.png",
  "https://otomid.com/upload/koltuk-kapak-resim-nip2n-s02qw-qk3od-r9dwl-nywf5.png",
  "https://otomid.com/upload/koltuk-kapak-resim-dnb5k-i5p0y-nprs9-hew2h-dwli1.png",
  "https://otomid.com/upload/koltuk-kapak-resim-pd242-uyfwe-xfgrs-t4r1w-orchj.png",
  "https://otomid.com/upload/koltuk-kapak-resim-uk1it-q2fd4-2mg5i-zbpfr-tqbya.png",
]

async function downloadImage(url, filepath) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        if (res.statusCode === 200) {
          res
            .pipe(fs.createWriteStream(filepath))
            .on("error", reject)
            .once("close", () => resolve(filepath))
        } else {
          res.resume()
          reject(new Error(`Request Failed With a Status Code: ${res.statusCode}`))
        }
      })
      .on("error", reject)
  })
}

;(async () => {
  const data = { Mesme: { "BISHT KAMOSHI / DIZAJN LONDON": [] } }
  for (let i = 0; i < knownImages.length; i++) {
    const url = knownImages[i]
    const filename = path.basename(new URL(url).pathname)
    const filepath = path.join(DOWNLOADS_DIR, filename)

    try {
      console.log(`Downloading ${filename}...`)
      await downloadImage(url, filepath)
      data["Mesme"]["BISHT KAMOSHI / DIZAJN LONDON"].push({
        name: `Material ${i + 1}`,
        code: `TT ${300 + i}`,
        originalUrl: url,
        localPath: `/otomid-images/${filename}`,
      })
    } catch (e) {
      console.error("Failed to download", filename, e)
    }
  }

  fs.writeFileSync(JSON_OUTPUT, JSON.stringify(data, null, 2))
  console.log("Done. Saved to", JSON_OUTPUT)
})()
