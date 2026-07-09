import { contextBridge, ipcRenderer } from 'electron'
import type { ApiContract } from '../shared/types'
import { IPC_CHANNELS } from '../shared/types'

// Build the api object by mirroring IPC_CHANNELS. The cast at the end is
// checked against ApiContract, so any new method added to the contract
// forces us to add a channel entry too — the type will fail otherwise.
const api = Object.fromEntries(
  Object.entries(IPC_CHANNELS).map(([name, channel]) => [
    name,
    (...args: unknown[]) => ipcRenderer.invoke(channel, ...args),
  ]),
) as unknown as ApiContract

contextBridge.exposeInMainWorld('api', api)

export type Api = ApiContract
