import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type {
  LinkCommandEvent,
  LinkNotice,
  LinkStatus,
  PlaylistImportResult,
  PopupTabInfo,
  PopupTabRect,
  StartupStatus,
  VlanStatus,
} from './types';
import type { SearchHit } from './search-rules';

type DownloadState = 'progressing' | 'paused' | 'completed' | 'cancelled' | 'interrupted';

interface DownloadRecord {
  id: string;
  filename: string;
  url: string;
  savePath: string;
  receivedBytes: number;
  totalBytes: number;
  state: DownloadState;
  startedAt: number;
  updatedAt: number;
}

interface DownloadResult {
  ok: boolean;
  message: string;
  records: DownloadRecord[];
}

interface DownloadLocation {
  path: string;
  torrentPath: string;
  isDefault: boolean;
}

interface DownloadLocationResult {
  ok: boolean;
  message: string;
  location: DownloadLocation | null;
}

interface DefaultBrowserStatus {
  supported: boolean;
  isDefault: boolean;
  canRegister: boolean;
  detail?: string;
}

type TorrentState = 'metadata' | 'downloading' | 'paused' | 'seeding' | 'error';
type TorrentSource = 'magnet' | 'file';
type MediaPermission = 'microphone' | 'camera';
type ToastTone = 'info' | 'success' | 'warning' | 'danger';

interface TorrentFileRecord {
  name: string;
  path: string;
  length: number;
  downloaded: number;
  progress: number;
}

interface TorrentRecord {
  id: string;
  name: string;
  infoHash: string;
  magnetURI: string;
  source: TorrentSource;
  savePath: string;
  state: TorrentState;
  length: number;
  downloaded: number;
  uploaded: number;
  downloadSpeed: number;
  uploadSpeed: number;
  ratio: number;
  progress: number;
  timeRemaining: number;
  peers: number;
  seeders: number;
  leechers: number;
  protocols: string[];
  trackers: string[];
  files: TorrentFileRecord[];
  createdAt: number;
  updatedAt: number;
  error?: string;
}

interface TorrentResult {
  ok: boolean;
  message: string;
  records: TorrentRecord[];
  record?: TorrentRecord;
}

type UpdatePhase =
  | 'idle'
  | 'checking'
  | 'available'
  | 'current'
  | 'downloading'
  | 'ready'
  | 'installing'
  | 'error';

type UpdateMode = 'installed' | 'portable' | 'source';

type UpdateErrorCode =
  | 'offline'
  | 'timeout'
  | 'rate-limited'
  | 'no-release'
  | 'invalid-release'
  | 'no-asset'
  | 'download-failed'
  | 'checksum-missing'
  | 'checksum-failed'
  | 'too-large'
  | 'unsupported'
  | 'unknown';

interface UpdateStatus {
  phase: UpdatePhase;
  currentVersion: string;
  latestVersion?: string;
  releaseName?: string;
  notes?: string;
  pageUrl?: string;
  assetName?: string;
  assetSize?: number;
  receivedBytes: number;
  progress: number;
  mode: UpdateMode;
  canInstall: boolean;
  canReveal: boolean;
  checkedAt: number | null;
  error?: UpdateErrorCode;
}

interface PermissionPrompt {
  id: string;
  origin: string;
  host: string;
  devices: MediaPermission[];
}

/**
 * The only bridge between the sandboxed renderer and the main process. No
 * filesystem, no shell, no arbitrary IPC: a fixed list of typed operations.
 * Extension paths and filter-list URLs never cross this bridge.
 */
const api = {
  platform: process.platform,
  loadState: (): Promise<unknown> => ipcRenderer.invoke('kryvex:state:load'),
  saveState: (state: unknown): Promise<boolean> => ipcRenderer.invoke('kryvex:state:save', state),
  // The local index, in main: services, history, bookmarks and downloads. The
  // only argument is the query; no path, URL or source can be chosen here.
  searchQuery: (query: string): Promise<SearchHit[]> =>
    ipcRenderer.invoke('kryvex:search:query', query),
  openExternal: (url: string): Promise<boolean> => ipcRenderer.invoke('kryvex:open-external', url),
  rssFetch: (url: string): Promise<unknown> => ipcRenderer.invoke('kryvex:rss:fetch', url),
  shieldStatus: (): Promise<unknown> => ipcRenderer.invoke('kryvex:shield:status'),
  shieldSetEnabled: (enabled: boolean): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:shield:enabled', enabled),
  shieldUpdate: (): Promise<unknown> => ipcRenderer.invoke('kryvex:shield:update'),
  shieldSetOption: (option: string, enabled: boolean): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:shield:option', option, enabled),
  shieldSetCustom: (patch: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:shield:custom', patch),
  shieldImportFilters: (): Promise<unknown> => ipcRenderer.invoke('kryvex:shield:import-filters'),
  shieldExportFilters: (): Promise<unknown> => ipcRenderer.invoke('kryvex:shield:export-filters'),
  extensionsList: (): Promise<unknown> => ipcRenderer.invoke('kryvex:extensions:list'),
  extensionsInstall: (): Promise<unknown> => ipcRenderer.invoke('kryvex:extensions:install'),
  extensionsInstallFolder: (): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:extensions:install-folder'),
  extensionsInstallWebStore: (extensionId: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:extensions:webstore', extensionId),
  extensionsSetEnabled: (key: string, enabled: boolean): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:extensions:enabled', key, enabled),
  extensionsRemove: (key: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:extensions:remove', key),
  userscriptsList: (): Promise<unknown> => ipcRenderer.invoke('kryvex:userscripts:list'),
  userscriptsInstallFile: (): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:userscripts:install-file'),
  userscriptsInstallText: (source: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:userscripts:install-text', source),
  userscriptsInstallUrl: (url: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:userscripts:install-url', url),
  userscriptsSetEnabled: (key: string, enabled: boolean): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:userscripts:enabled', key, enabled),
  userscriptsRemove: (key: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:userscripts:remove', key),
  downloadsList: (): Promise<DownloadRecord[]> => ipcRenderer.invoke('kryvex:downloads:list'),
  downloadsLocation: (): Promise<DownloadLocation | null> =>
    ipcRenderer.invoke('kryvex:downloads:location'),
  downloadsChooseLocation: (): Promise<DownloadLocationResult> =>
    ipcRenderer.invoke('kryvex:downloads:choose-location'),
  downloadsResetLocation: (): Promise<DownloadLocationResult> =>
    ipcRenderer.invoke('kryvex:downloads:reset-location'),
  downloadsPause: (id: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:downloads:pause', id),
  downloadsCancel: (id: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:downloads:cancel', id),
  downloadsShow: (id: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:downloads:show', id),
  downloadsOpen: (id: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:downloads:open', id),
  downloadsRemove: (id: string, deleteFile: boolean): Promise<DownloadResult> =>
    ipcRenderer.invoke('kryvex:downloads:remove', id, deleteFile),
  downloadsClear: (): Promise<DownloadRecord[]> => ipcRenderer.invoke('kryvex:downloads:clear'),
  onDownloadsChanged: (listener: (records: DownloadRecord[]) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, records: DownloadRecord[]) => listener(records);
    ipcRenderer.on('kryvex:downloads:changed', wrapped);
    return () => ipcRenderer.removeListener('kryvex:downloads:changed', wrapped);
  },
  torrentsList: (): Promise<TorrentRecord[]> => ipcRenderer.invoke('kryvex:torrents:list'),
  torrentsAddMagnet: (magnet: string): Promise<TorrentResult> =>
    ipcRenderer.invoke('kryvex:torrents:add-magnet', magnet),
  torrentsAddFile: (): Promise<TorrentResult> => ipcRenderer.invoke('kryvex:torrents:add-file'),
  torrentsPause: (id: string): Promise<TorrentResult> =>
    ipcRenderer.invoke('kryvex:torrents:pause', id),
  torrentsResume: (id: string): Promise<TorrentResult> =>
    ipcRenderer.invoke('kryvex:torrents:resume', id),
  torrentsShow: (id: string): Promise<boolean> => ipcRenderer.invoke('kryvex:torrents:show', id),
  torrentsRemove: (id: string, deleteData: boolean): Promise<TorrentResult> =>
    ipcRenderer.invoke('kryvex:torrents:remove', id, deleteData),
  onTorrentsChanged: (listener: (records: TorrentRecord[]) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, records: TorrentRecord[]) => listener(records);
    ipcRenderer.on('kryvex:torrents:changed', wrapped);
    return () => ipcRenderer.removeListener('kryvex:torrents:changed', wrapped);
  },
  onTorrentsNotice: (
    listener: (notice: { message: string; tone: ToastTone }) => void,
  ): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, notice: { message: string; tone: ToastTone }) =>
      listener(notice);
    ipcRenderer.on('kryvex:torrents:notice', wrapped);
    return () => ipcRenderer.removeListener('kryvex:torrents:notice', wrapped);
  },
  onOpenMagnet: (listener: (magnet: string) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, magnet: string) => listener(magnet);
    ipcRenderer.on('kryvex:browser:magnet', wrapped);
    return () => ipcRenderer.removeListener('kryvex:browser:magnet', wrapped);
  },
  onPermissionRequest: (listener: (request: PermissionPrompt) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, request: PermissionPrompt) => listener(request);
    ipcRenderer.on('kryvex:permissions:request', wrapped);
    return () => ipcRenderer.removeListener('kryvex:permissions:request', wrapped);
  },
  respondPermission: (id: string, allow: boolean): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:permissions:respond', id, allow),
  defaultBrowserStatus: (): Promise<DefaultBrowserStatus> =>
    ipcRenderer.invoke('kryvex:browser:default-status'),
  defaultBrowserSet: (): Promise<DefaultBrowserStatus> =>
    ipcRenderer.invoke('kryvex:browser:default-set'),
  openDefaultApps: (): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:browser:default-settings'),
  startupStatus: (): Promise<StartupStatus> => ipcRenderer.invoke('kryvex:startup:status'),
  startupSet: (enabled: boolean): Promise<StartupStatus> =>
    ipcRenderer.invoke('kryvex:startup:set', enabled),
  takeBrowserUrls: (): Promise<string[]> => ipcRenderer.invoke('kryvex:browser:pending-urls'),
  browserClearTab: (partition: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:browser:clear-tab', partition),
  popupsList: (): Promise<PopupTabInfo[]> => ipcRenderer.invoke('kryvex:popups:list'),
  popupsCanvas: (rect: PopupTabRect | null): void =>
    ipcRenderer.send('kryvex:popups:canvas', rect),
  popupsShow: (id: string): Promise<boolean> => ipcRenderer.invoke('kryvex:popups:show', id),
  popupsHide: (id: string): Promise<boolean> => ipcRenderer.invoke('kryvex:popups:hide', id),
  popupsHideAll: (): Promise<boolean> => ipcRenderer.invoke('kryvex:popups:hide-all'),
  popupsClose: (id: string): Promise<boolean> => ipcRenderer.invoke('kryvex:popups:close', id),
  popupsAction: (id: string, action: 'back' | 'forward' | 'reload' | 'stop'): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:popups:action', id, action),
  onPopupOpened: (listener: (popup: PopupTabInfo) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, popup: PopupTabInfo) => listener(popup);
    ipcRenderer.on('kryvex:popups:opened', wrapped);
    return () => ipcRenderer.removeListener('kryvex:popups:opened', wrapped);
  },
  onPopupChanged: (listener: (popup: PopupTabInfo) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, popup: PopupTabInfo) => listener(popup);
    ipcRenderer.on('kryvex:popups:changed', wrapped);
    return () => ipcRenderer.removeListener('kryvex:popups:changed', wrapped);
  },
  onPopupClosed: (listener: (event: { id: string }) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, event: { id: string }) => listener(event);
    ipcRenderer.on('kryvex:popups:closed', wrapped);
    return () => ipcRenderer.removeListener('kryvex:popups:closed', wrapped);
  },
  serviceClearSession: (partition: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:services:clear-session', partition),
  serviceStop: (partition: string): Promise<number> =>
    ipcRenderer.invoke('kryvex:services:stop', partition),
  serviceSetNotifications: (enabled: boolean): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:services:notifications', enabled),
  serviceSetPolicy: (
    partition: string,
    policy: { notifications: boolean; muted: boolean },
  ): Promise<boolean> => ipcRenderer.invoke('kryvex:services:policy', partition, policy),
  // Which module is in front, so a browser Back can be sent to that page's own
  // history instead of to the application's route.
  serviceActive: (partition: string): void => {
    ipcRenderer.send('kryvex:services:active', partition);
  },
  serviceHistory: (step: 'back' | 'forward'): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:services:history', step),
  // Pause-while-hidden is applied by the media owner as a real pause, so the
  // shell only reports that a view is hidden, never mutes or pauses it itself.
  serviceHidden: (partition: string, hidden: boolean): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:services:hidden', partition, hidden),
  weatherLookup: (city: string, unit: 'c' | 'f'): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:weather:lookup', city, unit),
  weatherAt: (latitude: number, longitude: number, unit: 'c' | 'f'): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:weather:at', latitude, longitude, unit),
  /** The country and network a site is served from, cached per host. */
  serverOrigin: (url: string, refresh = false): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:origin:server', url, refresh),
  playlistResolve: (url: string): Promise<PlaylistImportResult> =>
    ipcRenderer.invoke('kryvex:playlist:resolve', url),
  playerEmbedUrl: (videoId: string, autoplay: boolean): Promise<string | null> =>
    ipcRenderer.invoke('kryvex:player:embed-url', videoId, autoplay),
  // Whisper servers do not have to send CORS headers, and a file:// shell has a
  // null origin, so the upload runs in the main process instead.
  lexiumTranscribe: (request: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:lexium:transcribe', request),
  lexiumProbe: (request: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:lexium:probe', request),
  // The local Whisper server Lexium can install: the id of a reviewed model is
  // the only argument, and the status comes back with the address to use.
  speechStatus: (): Promise<unknown> => ipcRenderer.invoke('kryvex:speech:status'),
  speechInstall: (model: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:speech:install', model),
  speechStart: (model: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:speech:start', model),
  speechStop: (): Promise<unknown> => ipcRenderer.invoke('kryvex:speech:stop'),
  speechRemove: (model: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:speech:remove', model),
  speechCancel: (): Promise<boolean> => ipcRenderer.invoke('kryvex:speech:cancel'),
  speechAutostart: (enabled: boolean): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:speech:autostart', enabled),
  onSpeechProgress: (listener: (event: unknown) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, payload: unknown) => listener(payload);
    ipcRenderer.on('kryvex:speech:progress', wrapped);
    return () => ipcRenderer.removeListener('kryvex:speech:progress', wrapped);
  },
  // The second emulator engine: install, status, the verified bytes, removal.
  // No URL, host or path is accepted, so the shell cannot choose what is
  // fetched — only whether the pinned release is present.
  flycastStatus: (): Promise<unknown> => ipcRenderer.invoke('kryvex:flycast:status'),
  flycastInstall: (): Promise<unknown> => ipcRenderer.invoke('kryvex:flycast:install'),
  flycastCore: (): Promise<unknown> => ipcRenderer.invoke('kryvex:flycast:core'),
  flycastRemove: (): Promise<unknown> => ipcRenderer.invoke('kryvex:flycast:remove'),
  flycastCancel: (): Promise<boolean> => ipcRenderer.invoke('kryvex:flycast:cancel'),
  onFlycastProgress: (listener: (event: unknown) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, payload: unknown) => listener(payload);
    ipcRenderer.on('kryvex:flycast:progress', wrapped);
    return () => ipcRenderer.removeListener('kryvex:flycast:progress', wrapped);
  },
  // Real netplay: the RetroArch the user installed. No path is accepted from
  // the shell — a dialog opens in the main process — and the address is parsed
  // there before it becomes an argument.
  retroarchStatus: (): Promise<unknown> => ipcRenderer.invoke('kryvex:retroarch:status'),
  retroarchLocate: (): Promise<unknown> => ipcRenderer.invoke('kryvex:retroarch:locate'),
  retroarchForget: (): Promise<unknown> => ipcRenderer.invoke('kryvex:retroarch:forget'),
  retroarchStart: (input: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:retroarch:start', input),
  retroarchStop: (): Promise<unknown> => ipcRenderer.invoke('kryvex:retroarch:stop'),
  emulatorFolder: (kind: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:emulator:folder', kind),
  emulatorPickFolder: (kind: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:emulator:pick', kind),
  emulatorReadFile: (file: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:emulator:read', file),
  resourcesSample: (services: Array<{ id: string; url: string }>): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:resources:sample', services),
  mediaList: (): Promise<unknown> => ipcRenderer.invoke('kryvex:media:list'),
  mediaControl: (
    id: number,
    action: 'play' | 'pause' | 'next' | 'previous',
  ): Promise<boolean> => ipcRenderer.invoke('kryvex:media:control', id, action),
  mediaSetVolume: (volume: number): Promise<number> =>
    ipcRenderer.invoke('kryvex:media:volume', volume),
  mediaSetRepeat: (repeat: boolean): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:media:repeat', repeat),
  spotifyAdGuard: (enabled: boolean): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:spotify:guard', enabled),
  onMediaChanged: (listener: (event: unknown) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, payload: unknown) => listener(payload);
    ipcRenderer.on('kryvex:media:changed', wrapped);
    return () => ipcRenderer.removeListener('kryvex:media:changed', wrapped);
  },
  vpnStatus: (): Promise<unknown> => ipcRenderer.invoke('kryvex:vpn:status'),
  vpnConfigure: (settings: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:vpn:configure', settings),
  vpnChooseBinary: (): Promise<unknown> => ipcRenderer.invoke('kryvex:vpn:choose-binary'),
  vpnChooseConfig: (): Promise<unknown> => ipcRenderer.invoke('kryvex:vpn:choose-config'),
  vpnConnect: (): Promise<unknown> => ipcRenderer.invoke('kryvex:vpn:connect'),
  vpnDisconnect: (): Promise<unknown> => ipcRenderer.invoke('kryvex:vpn:disconnect'),
  assistantProbe: (baseUrl: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:assistant:probe', baseUrl),
  assistantChat: (request: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:assistant:chat', request),
  assistantCancel: (requestId: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:assistant:cancel', requestId),
  onAssistantDelta: (listener: (event: unknown) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, payload: unknown) => listener(payload);
    ipcRenderer.on('kryvex:assistant:delta', wrapped);
    return () => ipcRenderer.removeListener('kryvex:assistant:delta', wrapped);
  },
  modelStatus: (): Promise<unknown> => ipcRenderer.invoke('kryvex:model:status'),
  modelChoose: (): Promise<unknown> => ipcRenderer.invoke('kryvex:model:choose'),
  modelChooseBinary: (): Promise<unknown> => ipcRenderer.invoke('kryvex:model:choose-binary'),
  modelStart: (): Promise<unknown> => ipcRenderer.invoke('kryvex:model:start'),
  modelStop: (): Promise<unknown> => ipcRenderer.invoke('kryvex:model:stop'),
  modelConfigure: (patch: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:model:configure', patch),
  modelsCatalogue: (): Promise<unknown> => ipcRenderer.invoke('kryvex:models:catalogue'),
  modelsInstalled: (): Promise<unknown> => ipcRenderer.invoke('kryvex:models:installed'),
  modelsDownload: (id: string): Promise<unknown> => ipcRenderer.invoke('kryvex:models:download', id),
  modelsCancel: (id: string): Promise<boolean> => ipcRenderer.invoke('kryvex:models:cancel', id),
  modelsDelete: (id: string): Promise<unknown> => ipcRenderer.invoke('kryvex:models:delete', id),
  diskHealth: (): Promise<unknown> => ipcRenderer.invoke('kryvex:disk:health'),
  diskScan: (): Promise<unknown> => ipcRenderer.invoke('kryvex:disk:scan'),
  diskClean: (ids: string[]): Promise<unknown> => ipcRenderer.invoke('kryvex:disk:clean', ids),
  diskCancel: (): Promise<boolean> => ipcRenderer.invoke('kryvex:disk:cancel'),
  onModelProgress: (listener: (event: unknown) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, payload: unknown) => listener(payload);
    ipcRenderer.on('kryvex:models:progress', wrapped);
    return () => ipcRenderer.removeListener('kryvex:models:progress', wrapped);
  },
  wallpaperLoad: (): Promise<unknown> => ipcRenderer.invoke('kryvex:wallpaper:load'),
  wallpaperSave: (dataUrl: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:wallpaper:save', dataUrl),
  wallpaperClear: (): Promise<boolean> => ipcRenderer.invoke('kryvex:wallpaper:clear'),
  // Kryvex Link. A token is minted in the main process against the pairing code
  // the desktop shows; the shell only ever reads status or asks for an action.
  linkStatus: (): Promise<LinkStatus | null> => ipcRenderer.invoke('kryvex:link:status'),
  linkConfigure: (patch: { enabled?: boolean }): Promise<LinkStatus | null> =>
    ipcRenderer.invoke('kryvex:link:configure', patch),
  linkNewCode: (): Promise<LinkStatus | null> => ipcRenderer.invoke('kryvex:link:code'),
  linkRevoke: (token: string): Promise<boolean> => ipcRenderer.invoke('kryvex:link:revoke', token),
  linkRevokeAll: (): Promise<boolean> => ipcRenderer.invoke('kryvex:link:revoke-all'),
  linkOffer: (): Promise<LinkStatus | null> => ipcRenderer.invoke('kryvex:link:offer'),
  linkRemove: (id: string, deleteFile: boolean): Promise<LinkStatus | null> =>
    ipcRenderer.invoke('kryvex:link:remove', id, deleteFile),
  linkClear: (deleteFiles: boolean): Promise<LinkStatus | null> =>
    ipcRenderer.invoke('kryvex:link:clear', deleteFiles),
  linkReveal: (id: string): Promise<boolean> => ipcRenderer.invoke('kryvex:link:reveal', id),
  linkOpen: (id: string): Promise<boolean> => ipcRenderer.invoke('kryvex:link:open', id),
  linkNotify: (title: string, body: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:link:notify', title, body),
  linkDiagnose: (): Promise<import('./types').LinkDiagnosis> =>
    ipcRenderer.invoke('kryvex:link:diagnose'),
  linkAllowFirewall: (networks?: string[]): Promise<import('./types').LinkDiagnosis> =>
    ipcRenderer.invoke('kryvex:link:allow-firewall', networks),
  linkOpenPhoneLink: (): Promise<boolean> => ipcRenderer.invoke('kryvex:link:open-phone-link'),
  onLinkNotice: (listener: (notice: LinkNotice) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, notice: LinkNotice) => listener(notice);
    ipcRenderer.on('kryvex:link:notice', wrapped);
    return () => ipcRenderer.removeListener('kryvex:link:notice', wrapped);
  },
  onLinkCommand: (listener: (event: LinkCommandEvent) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, command: LinkCommandEvent) => listener(command);
    ipcRenderer.on('kryvex:link:command', wrapped);
    return () => ipcRenderer.removeListener('kryvex:link:command', wrapped);
  },
  attention: (active: boolean): void => ipcRenderer.send('kryvex:attention', active),
  onOpenUrl: (listener: (url: string) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, url: string) => listener(url);
    ipcRenderer.on('kryvex:browser:open-url', wrapped);
    return () => ipcRenderer.removeListener('kryvex:browser:open-url', wrapped);
  },
  updateStatus: (): Promise<UpdateStatus | null> => ipcRenderer.invoke('kryvex:update:status'),
  updateCheck: (): Promise<UpdateStatus | null> => ipcRenderer.invoke('kryvex:update:check'),
  updateDownload: (): Promise<UpdateStatus | null> => ipcRenderer.invoke('kryvex:update:download'),
  updateInstall: (): Promise<boolean> => ipcRenderer.invoke('kryvex:update:install'),
  updateReveal: (): Promise<boolean> => ipcRenderer.invoke('kryvex:update:reveal'),
  updateOpenRelease: (): Promise<boolean> => ipcRenderer.invoke('kryvex:update:release-page'),
  onUpdateChanged: (listener: (status: UpdateStatus) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, status: UpdateStatus) => listener(status);
    ipcRenderer.on('kryvex:update:changed', wrapped);
    return () => ipcRenderer.removeListener('kryvex:update:changed', wrapped);
  },
  partySources: (): Promise<unknown> => ipcRenderer.invoke('kryvex:party:sources'),
  // Virtual LAN: which tunnel addresses this machine already has. The answer is
  // read from the adapters the user's own engine created; nothing here starts a
  // network or changes a route.
  vlanStatus: (): Promise<VlanStatus> => ipcRenderer.invoke('kryvex:vlan:status'),
  partySelectSource: (id: string, audio: boolean): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:party:select', id, audio),
  // Rooms file transfer: a save dialog chooses the destination, then each chunk
  // is appended to the one file this process opened for it.
  transferBegin: (request: { name: string; size: number }): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:transfer:begin', request),
  transferWrite: (request: { token: string; bytes: Uint8Array }): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:transfer:write', request),
  transferFinish: (token: string): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:transfer:finish', token),
  transferAbort: (token: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:transfer:abort', token),
  transferReveal: (filePath: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:transfer:reveal', filePath),
  // Screen capture: the pixels stay in the renderer, the file write and the
  // save dialog happen here. No path is taken from the page.
  captureSave: (request: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:capture:save', request),
  captureCopy: (data: string): Promise<boolean> => ipcRenderer.invoke('kryvex:capture:copy', data),
  pageSave: (request: unknown): Promise<unknown> => ipcRenderer.invoke('kryvex:page:save', request),
  imageSave: (request: unknown): Promise<unknown> => ipcRenderer.invoke('kryvex:image:save', request),
  // Kryvex's file boundary: a pick, a written copy, a batch rename. Every path
  // crosses a native dialog first and every payload is sniffed in the main
  // process before it is written.
  filesPick: (request: unknown): Promise<unknown> => ipcRenderer.invoke('kryvex:files:pick', request),
  filesSave: (request: unknown): Promise<unknown> => ipcRenderer.invoke('kryvex:files:save', request),
  filesRename: (request: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:files:rename', request),
  filesReveal: (filePath: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:files:reveal', filePath),
  filesCopyText: (text: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:files:copy-text', text),
  captureReveal: (filePath: string): Promise<boolean> =>
    ipcRenderer.invoke('kryvex:capture:reveal', filePath),
  /** Show a fresh capture in its own preview window, snipping-tool style. */
  capturePreview: (request: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:capture:preview', request),
  /** The preview window's "New capture" asks the board for another one. */
  onCaptureAsk: (listener: () => void): (() => void) => {
    const wrapped = () => listener();
    ipcRenderer.on('kryvex:capture:ask', wrapped);
    return () => ipcRenderer.removeListener('kryvex:capture:ask', wrapped);
  },
  /** A save taken in the preview window belongs in the board's recent list. */
  onCaptureSaved: (listener: (entry: unknown) => void): (() => void) => {
    const wrapped = (_event: IpcRendererEvent, entry: unknown) => listener(entry);
    ipcRenderer.on('kryvex:capture:saved', wrapped);
    return () => ipcRenderer.removeListener('kryvex:capture:saved', wrapped);
  },
  chromiumInfo: (): Promise<unknown> => ipcRenderer.invoke('kryvex:chromium:info'),
  chromiumSet: (settings: unknown): Promise<unknown> =>
    ipcRenderer.invoke('kryvex:chromium:set', settings),
  appInfo: (): Promise<{
    version: string;
    platform: string;
    electron: string;
    chrome: string;
    node: string;
    packaged: boolean;
  }> => ipcRenderer.invoke('kryvex:app:info'),
};

contextBridge.exposeInMainWorld('kryvex', api);

export type KryvexBridge = typeof api;
