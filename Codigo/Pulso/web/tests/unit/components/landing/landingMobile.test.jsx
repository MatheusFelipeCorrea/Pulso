import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { ThemeProvider } from '@/components/ThemeProvider.jsx'
import { LandingMobile } from '@/components/features/landing/LandingSections.jsx'
import { getAppDownloads } from '@/components/features/landing/landingData.js'

function renderMobile(downloads) {
  return render(
    <ThemeProvider>
      <MemoryRouter>
        <LandingMobile downloads={downloads} />
      </MemoryRouter>
    </ThemeProvider>
  )
}

describe('download do app na homepage (PULSO-TASK-220 / PRD-05)', () => {
  it('sem APK publicado não há botão de download nem link para IPA', () => {
    expect(getAppDownloads({})).toEqual([])

    renderMobile([])

    expect(screen.queryByRole('link', { name: /Baixar para/i })).not.toBeInTheDocument()
    expect(screen.getByText(/app Android está a caminho/i)).toBeInTheDocument()
    expect(document.querySelector('a[href$=".ipa"]')).toBeNull()
    expect(screen.queryByText(/iOS/)).not.toBeInTheDocument()
  })

  it('com APK publicado mostra só o botão Android', () => {
    const downloads = getAppDownloads({
      VITE_ANDROID_APK_URL: '/downloads/pulso-android.apk',
      VITE_ANDROID_APK_VERSION: '1.2.0',
    })

    renderMobile(downloads)

    const links = screen.getAllByRole('link', { name: /Baixar para/i })
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAttribute('href', '/downloads/pulso-android.apk')
    expect(links[0]).toHaveAttribute('download', 'pulso-android.apk')
    expect(screen.getByText('Arquivo .apk · versão 1.2.0')).toBeInTheDocument()
    expect(document.querySelector('a[href$=".ipa"]')).toBeNull()
  })

  it('ignora URL de APK com esquema inválido', () => {
    expect(getAppDownloads({ VITE_ANDROID_APK_URL: 'javascript:alert(1)' })).toEqual([])
    expect(getAppDownloads({ VITE_ANDROID_APK_URL: '//evil.com/app.apk' })).toEqual([])
    expect(getAppDownloads({ VITE_ANDROID_APK_URL: 'https://cdn.exemplo.com/pulso.apk' })).toHaveLength(1)
  })
})
