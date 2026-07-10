import { app, BrowserWindow, dialog, shell } from 'electron'
import { join } from 'node:path'
import { getDbPath, initDb } from './db/client'
import { countPrompts, seedIfEmpty } from './db/seed'
import { registerIpcHandlers } from './ipc'
import { initReminders } from './services/reminder'

// sandbox: false is required because the electron-vite CJS preload uses `require`.
// contextIsolation: true + nodeIntegration: false still fully isolate the renderer.
// Revisit sandbox in Phase 10 when we tune for release.
function createWindow(): void {
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 900,
    minHeight: 620,
    show: false,
    backgroundColor: '#16151a',
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  win.on('ready-to-show', () => win.show())

  win.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    void win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.setName('Grateful')

if (process.platform === 'darwin') {
  app.setAboutPanelOptions({
    applicationName: 'Grateful',
    applicationVersion: app.getVersion(),
    copyright: 'MIT License',
    website: 'https://github.com/',
  })
}

void app.whenReady().then(() => {
  try {
    initDb()
    seedIfEmpty()
  } catch (err) {
    const message = err instanceof Error ? err.stack ?? err.message : String(err)
    dialog.showErrorBox(
      'Grateful failed to start',
      `The local database could not be opened.\n\n${message}`,
    )
    app.quit()
    return
  }

  if (!app.isPackaged) {
    console.log(`[db] ready at ${getDbPath()} — prompts=${countPrompts()}`)
  }

  registerIpcHandlers()
  void initReminders()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
