import { app, BrowserWindow, shell } from 'electron'
import { join } from 'node:path'
import { registerIpcHandlers } from './ipc'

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

// Native-module smoke check: proves better-sqlite3 rebuilt for this Electron ABI.
// If this throws, Phase 2 would fail obscurely — surface it now.
async function smokeCheckNativeModules(): Promise<void> {
  if (app.isPackaged) return
  const { default: Database } = await import('better-sqlite3')
  new Database(':memory:').close()
}

void app.whenReady().then(async () => {
  await smokeCheckNativeModules()
  registerIpcHandlers()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
