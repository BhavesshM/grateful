import { contextBridge } from 'electron'

// The single IPC boundary. Phase 3 populates this object with typed methods
// backed by ipcRenderer.invoke → ipcMain.handle handlers in src/main/ipc.ts.
const api = {} as const

contextBridge.exposeInMainWorld('api', api)

export type Api = typeof api
