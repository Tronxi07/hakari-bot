import makeWASocket, {
  useMultiFileAuthState,
  fetchLatestBaileysVersion
} from "@whiskeysockets/baileys"
import pino from "pino"
import qrcode from "qrcode-terminal"

const logger = pino({ level: "silent" })

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState("session")
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    auth: state,
    version,
    logger
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", (u) => {
    if (u.qr) {
      console.log("Escanea el QR:")
      qrcode.generate(u.qr, { small: true })
    }
    if (u.connection === "open") {
      console.log("🤖 Hakari conectado")
    }
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const m = messages[0]
    if (!m?.message?.conversation) return

    const text = m.message.conversation
    if (text === "!ping") {
      await sock.sendMessage(m.key.remoteJid, { text: "Pong!" })
    }
  })
}

start()
