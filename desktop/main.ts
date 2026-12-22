import { app, BrowserWindow, dialog, Menu, session, shell } from 'electron'
import { networkInterfaces } from 'node:os'
import { join } from 'node:path'
import { loadPack } from '../src/server/content.ts'
import { startDesktopServer } from '../src/server/desktop.ts'

let server: Awaited<ReturnType<typeof startDesktopServer>> | undefined
let window: BrowserWindow | undefined
let stopping = false
let restarting = false
let selectedAddress: string | undefined
let pack: ReturnType<typeof loadPack>

async function restartVillage() {
  restarting = true
  window?.destroy()
  await server?.close()
  await openVillage()
  restarting = false
}

async function choosePack() {
  const selection = await dialog.showOpenDialog({
    title: 'Choose a family quest pack', properties: ['openFile'],
    filters: [{ name: 'Quest pack', extensions: ['json'] }],
  })
  if (selection.canceled) return
  let candidate
  try {
    candidate = loadPack(selection.filePaths[0], app.getAppPath())
  } catch {
    await dialog.showMessageBox({ message: 'Cannot load this quest pack.', detail: 'Choose a valid version 1 JSON pack outside the app (64 KiB maximum). The current game is unchanged.' })
    return
  }
  const answer = await dialog.showMessageBox({
    message: 'Start the family quest on this network?',
    detail: 'Anyone on this network can see the story. Use trusted Wi-Fi only. All seats and progress will clear. Scan the new QR. Quit to forget the pack.',
    buttons: ['Cancel', 'Load and restart'], defaultId: 0, cancelId: 0,
  })
  if (answer.response !== 1) return
  pack = candidate
  await restartVillage()
}

async function openVillage() {
  server = await startDesktopServer(join(app.getAppPath(), 'dist'), selectedAddress, pack)
  const origin = server.origin
  window = new BrowserWindow({
    title: 'Sleigh the Prompt', width: 1600, height: 900, backgroundColor: '#102335',
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true },
  })
  window.webContents.setWindowOpenHandler(({ url }) => {
    const target = new URL(url)
    if (target.origin === origin && target.pathname === '/third-party-notices.txt')
      return { action: 'allow', overrideBrowserWindowOptions: { webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true } } }
    if (target.protocol === 'https:' && target.hostname === 'github.com' &&
        (target.pathname === '/todd-brunia' || target.pathname === '/todd-brunia/sleigh-the-prompt' || target.pathname.startsWith('/todd-brunia/sleigh-the-prompt/'))) {
      void shell.openExternal(target.href)
    }
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', (event, url) => {
    if (new URL(url).origin !== origin) event.preventDefault()
  })
  window.webContents.on('render-process-gone', () => {
    void dialog.showMessageBox({ message: 'The village display stopped.', detail: 'Choose Reload village in the Game menu. If it happens again, restart the app or try Light graphics.' })
  })
  await window.loadURL(origin)
  const addresses = Object.values(networkInterfaces()).flatMap(entries => entries ?? [])
    .filter(entry => entry.family === 'IPv4' && !entry.internal)
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(process.platform === 'darwin' ? [{ label: app.name, submenu: [{ role: 'quit' as const }] }] : []),
    { label: 'Game', submenu: [
      { label: 'Load family quest…', click: () => { void choosePack().catch(fail) } },
      { label: 'Fullscreen on / off', accelerator: 'F11', click: () => window?.setFullScreen(!window.isFullScreen()) },
      { label: 'Reload village', click: () => window?.reload() },
      { label: 'Light graphics', click: () => { void window?.loadURL(origin + '/?light') } },
      { label: 'Phone connection help', click: () => { void dialog.showMessageBox({
        message: 'Join the village on your home Wi-Fi',
        detail: `${server?.phones || 'No private network detected. Connect to Wi-Fi and restart.'}\n\nKeep phones and computer on the same trusted network. Allow incoming connections for Sleigh the Prompt on private networks in your firewall settings. Guest Wi-Fi often blocks phones from reaching the computer. Disconnect VPNs or choose the Wi-Fi address in Network address. Changing networks requires restarting the village. Restarting clears the round.`,
      }) } },
      { label: 'Network address (restarts village)', submenu: addresses.map(entry => ({
        label: entry.address, type: 'radio' as const, checked: selectedAddress === entry.address,
        click: () => { void (async () => {
          const answer = await dialog.showMessageBox({ message: 'Restart the village with this address?', detail: 'The current round and seats will be cleared. Phones must scan the new QR.', buttons: ['Cancel', 'Restart'], defaultId: 0, cancelId: 0 })
          if (answer.response !== 1) return
          selectedAddress = entry.address
          await restartVillage()
        })().catch(fail) },
      })) },
      { role: 'quit' },
    ] },
    { label: 'Edit', submenu: [{ role: 'copy' }, { role: 'paste' }] },
  ]))
}
function fail(error: unknown) {
  dialog.showErrorBox('The village could not start', `${error instanceof Error ? error.message : 'Unknown error'}\nClose the app and try again. Check firewall permissions and available disk space. No development tools are needed.`)
  app.quit()
}
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => { window?.show(); window?.focus() })
  app.on('window-all-closed', () => { if (!restarting && BrowserWindow.getAllWindows().length === 0) app.quit() })
  app.on('before-quit', event => {
    if (!server || stopping) return
    event.preventDefault()
    stopping = true
    const timeout = setTimeout(() => app.exit(), 3000)
    void server.close().finally(() => { clearTimeout(timeout); app.exit() })
  })
  void app.whenReady().then(async () => {
    session.defaultSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false))
    session.defaultSession.setPermissionCheckHandler(() => false)
    session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
      const url = new URL(details.url)
      callback({ cancel: !(['127.0.0.1', 'localhost'].includes(url.hostname) || ['devtools:', 'data:', 'blob:'].includes(url.protocol)) })
    })
    await openVillage()
  }).catch(fail)
}
