import './globals.css'

export const metadata = {
  title: 'VoiceAI - ElevenLabs TTS Dashboard',
  description: 'Professional Text-to-Speech Dashboard using ElevenLabs API',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
